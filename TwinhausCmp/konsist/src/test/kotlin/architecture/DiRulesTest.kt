package architecture

import org.junit.jupiter.api.Test

/** Koin wiring and visibility: DI-01 .. DI-03, VIS-01, VIS-02. */
class DiRulesTest {

    private val scope get() = Arch.production

    private val diFiles get() = scope.files.filter { it.layer == Arch.DI }

    @Test
    fun `DI-01 every Koin module is listed in initKoin`() {
        val initKoin = scope.files.filter { it.isAppModule }.filter { Regex("""\bfun\s+initKoin\b""").containsMatchIn(it.code) }
        val initCode = initKoin.joinToString("\n") { it.code }
        val moduleDecl = Regex("""\bval\s+([A-Za-z0-9_]+)\s*(?::\s*Module\s*)?=\s*module\b""")
        val violations = diFiles.flatMap { file ->
            moduleDecl.findAll(file.code).map { it.groupValues[1] }
                .filterNot { name -> Regex("""\b${Regex.escape(name)}\b""").containsMatchIn(initCode) }
                .map { name ->
                    if (initKoin.isEmpty()) "$name (${file.unixPath}): no fun initKoin found in shared"
                    else "$name (${file.unixPath}) is not listed in initKoin"
                }
                .toList()
        }
        assertNoViolations("DI-01", violations)
    }

    @Test
    fun `DI-02 repositories are singletons, use cases factories, ViewModels viewModelOf`() {
        val bindings = listOf(
            Regex("""::\w+RepositoryImpl\b""") to "singleOf(",
            Regex("""::\w+UseCase\b""") to "factoryOf(",
            Regex("""::\w+ViewModel\b""") to "viewModelOf(",
        )
        val violations = diFiles.flatMap { file ->
            file.code.lines().withIndex().flatMap { (index, line) ->
                bindings.filter { (ref, builder) -> ref.containsMatchIn(line) && builder !in line }
                    .map { (ref, builder) -> "${file.unixPath}:${index + 1}: ${ref.find(line)?.value} must be bound with $builder::...)" }
            }
        }
        assertNoViolations("DI-02", violations)
    }

    @Test
    fun `DI-03 Koin is used only in di packages, shared, androidApp and Screen files`() {
        val violations = scope.files
            .filterNot { it.layer == Arch.DI || it.isAppModule || it.isAndroidApp || it.name.endsWith("Screen") }
            .flatMap { file ->
                file.imports.filter { it.name.startsWith("org.koin.") }.map { "${file.unixPath} imports ${it.name}" }
            }
        assertNoViolations("DI-03", violations)
    }

    @Test
    fun `VIS-01 every Impl class is internal`() {
        val violations = scope.classes().filter { it.name.endsWith("Impl") && !it.hasInternalModifier }
            .map { "${it.name} (${it.containingFile.unixPath})" }
        assertNoViolations("VIS-01", violations)
    }

    @Test
    fun `VIS-02 everything in a feature's data layer is internal`() {
        val dataFiles = scope.files.filter { it.feature != null && it.layer == Arch.DATA }
        val violations = dataFiles.flatMap { file ->
            val types = file.classesAndInterfacesAndObjects(includeNested = false)
                .filterNot { it.hasInternalModifier || it.hasPrivateModifier }
                .map { "${it.name} (${file.unixPath})" }
            val functions = file.functions(includeNested = false, includeLocal = false)
                .filterNot { it.hasInternalModifier || it.hasPrivateModifier }
                .map { "fun ${it.name} (${file.unixPath})" }
            types + functions
        }
        assertNoViolations("VIS-02", violations)
    }
}
