package architecture

import org.junit.jupiter.api.Test

/** ViewModels and screens: VM-01 .. VM-05, UI-01 .. UI-03. */
class PresentationRulesTest {

    private val scope get() = Arch.production

    private val viewModels by lazy {
        scope.classes(includeNested = false).filter { it.name.endsWith("ViewModel") && it.name != "ViewModel" }
    }

    @Test
    fun `VM-01 ViewModels live in the presentation layer and extend ViewModel`() {
        val violations = viewModels.mapNotNull { vm ->
            val problems = buildList {
                if (vm.containingFile.layer != Arch.PRESENTATION) add("not in a presentation package")
                if (!vm.hasParentWithName("ViewModel")) add("does not extend ViewModel")
            }
            if (problems.isEmpty()) null else "${vm.name} (${vm.containingFile.unixPath}): ${problems.joinToString()}"
        }
        assertNoViolations("VM-01", violations)
    }

    @Test
    fun `VM-02 a ViewModel has no public function other than onAction`() {
        // Overrides count too: write `protected override fun onCleared()`.
        val violations = viewModels.flatMap { vm ->
            vm.functions().filter { it.hasPublicOrDefaultModifier && it.name != "onAction" }
                .map { "${vm.name}.${it.name} is public (send an Action instead)" }
        }
        assertNoViolations("VM-02", violations)
    }

    @Test
    fun `VM-03 mutable state and event channels are private, and there is no MutableSharedFlow`() {
        val mutable = Regex("""\b(MutableStateFlow|Channel)\b""")
        val violations = viewModels.flatMap { vm ->
            val props = vm.properties().filter { mutable.containsMatchIn(it.text) && !it.hasPrivateModifier }
                .map { "${vm.name}.${it.name} is not private" }
            val shared = if ("MutableSharedFlow" in vm.text) listOf("${vm.name} uses MutableSharedFlow (use a Channel)") else emptyList()
            props + shared
        }
        assertNoViolations("VM-03", violations)
    }

    @Test
    fun `VM-04 a ViewModel depends only on use cases and SavedStateHandle`() {
        val violations = viewModels.flatMap { vm ->
            vm.primaryConstructor?.parameters.orEmpty()
                .map { simpleTypeName(it.type.text) }
                .filterNot { it.endsWith("UseCase") || it == "SavedStateHandle" }
                .map { "${vm.name} takes $it" }
        }
        assertNoViolations("VM-04", violations)
    }

    @Test
    fun `VM-05 a ViewModel never references navigation controllers or Koin`() {
        val reference = Regex("""\b(NavController|NavHostController|KoinComponent)\b""")
        val violations = viewModels.mapNotNull { vm ->
            val file = vm.containingFile
            val koinImport = file.imports.firstOrNull { it.name.startsWith("org.koin.") }
            when {
                koinImport != null -> "${vm.name} imports ${koinImport.name}"
                else -> reference.find(file.code)?.let { "${vm.name} references ${it.value}" }
            }
        }
        assertNoViolations("VM-05", violations)
    }

    @Test
    fun `UI-01 every Screen has its ViewModel, UiState and Action siblings`() {
        val presentationFiles = scope.files.filter { it.layer == Arch.PRESENTATION }
        val byPackage = presentationFiles.groupBy { it.packagee?.name.orEmpty() }
        val violations = presentationFiles
            .filter { it.name.endsWith("Screen") && "components" !in it.relativePackage }
            .flatMap { screen ->
                val base = screen.name.removeSuffix("Screen")
                val siblings = byPackage[screen.packagee?.name.orEmpty()].orEmpty().associateBy { it.name }
                val vm = siblings["${base}ViewModel"]
                buildList {
                    if (vm == null) add("${screen.unixPath}: missing ${base}ViewModel.kt")
                    if ("${base}UiState" !in siblings) add("${screen.unixPath}: missing ${base}UiState.kt")
                    if (vm != null && "fun onAction" in vm.text && "${base}Action" !in siblings) {
                        add("${screen.unixPath}: missing ${base}Action.kt")
                    }
                }
            }
        assertNoViolations("UI-01", violations)
    }

    @Test
    fun `UI-02 UiState is a data class or sealed interface, Action and Event are sealed interfaces`() {
        val inPresentation = { file: com.lemonappdev.konsist.api.declaration.KoFileDeclaration -> file.layer == Arch.PRESENTATION }
        val violations = buildList {
            scope.classes(includeNested = false).filter { inPresentation(it.containingFile) }.forEach { c ->
                when {
                    c.name.endsWith("UiState") && !c.hasDataModifier -> add("${c.name} is a class but not a data class")
                    c.name.endsWith("Action") || c.name.endsWith("Event") -> add("${c.name} is a class (use a sealed interface)")
                }
            }
            scope.interfaces(includeNested = false).filter { inPresentation(it.containingFile) }.forEach { i ->
                val named = i.name.endsWith("UiState") || i.name.endsWith("Action") || i.name.endsWith("Event")
                if (named && !i.hasSealedModifier) add("${i.name} is an interface but not sealed")
            }
        }
        assertNoViolations("UI-02", violations)
    }

    @Test
    fun `UI-03 only Screen composables take or obtain a ViewModel`() {
        val obtains = Regex("""\b(koinViewModel|viewModel)\s*[<(]""")
        val violations = scope.functions(includeNested = true, includeLocal = false)
            .filter { it.hasAnnotationWithName("Composable") && !it.name.endsWith("Screen") }
            .filter { it.containingFile.feature != null || it.containingFile.coreModule in setOf("ui", "designsystem") }
            .mapNotNull { f ->
                val takes = f.parameters.any { simpleTypeName(it.type.text).endsWith("ViewModel") }
                if (takes || obtains.containsMatchIn(f.text)) "${f.name} in ${f.containingFile.unixPath}" else null
            }
        assertNoViolations("UI-03", violations)
    }
}
