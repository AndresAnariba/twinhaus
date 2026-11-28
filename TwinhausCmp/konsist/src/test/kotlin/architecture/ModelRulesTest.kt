package architecture

import org.junit.jupiter.api.Test

/** One model per layer and explicit mappers: MDL-01 .. MDL-06. */
class ModelRulesTest {

    private val scope get() = Arch.production

    private val declarations by lazy { scope.classesAndInterfacesAndObjects(includeNested = false) }

    private fun declaredNamesEndingIn(suffix: String): Set<String> =
        declarations.map { it.name }.filter { it.endsWith(suffix) && it != suffix }.toSet()

    @Test
    fun `MDL-01 Dto classes live in the data layer`() {
        val violations = declarations.filter { it.name.endsWith("Dto") }
            .filterNot { it.containingFile.layer == Arch.DATA || it.containingFile.coreModule in setOf("data", "network") }
            .map { "${it.name} in ${it.containingFile.unixPath}" }
        assertNoViolations("MDL-01", violations)
    }

    @Test
    fun `MDL-02 Entity classes live in core database`() {
        val violations = declarations.filter { it.name.endsWith("Entity") }
            .filterNot { it.containingFile.coreModule == "database" }
            .map { "${it.name} in ${it.containingFile.unixPath}" }
        assertNoViolations("MDL-02", violations)
    }

    @Test
    fun `MDL-03 no Dto or Entity type is used in domain or presentation code`() {
        val dataTypes = wordsRegex(declaredNamesEndingIn("Dto") + declaredNamesEndingIn("Entity"))
        val violations = scope.files
            .filter { it.layer == Arch.DOMAIN || it.layer == Arch.PRESENTATION }
            .mapNotNull { file -> dataTypes.find(file.code)?.let { "${file.unixPath} uses ${it.value}" } }
        assertNoViolations("MDL-03", violations)
    }

    @Test
    fun `MDL-04 domain models are plain, without data or UI suffixes and without Serializable`() {
        val suffixes = listOf("Dto", "Entity", "Ui", "UiState", "Response", "Request")
        val violations = declarations
            .filter { it.containingFile.layer == Arch.DOMAIN && "model" in it.containingFile.relativePackage }
            .mapNotNull { d ->
                when {
                    suffixes.any { d.name.endsWith(it) } -> "${d.name} in ${d.containingFile.unixPath} has a data or UI suffix"
                    d.hasAnnotationWithName("Serializable") -> "${d.name} in ${d.containingFile.unixPath} is @Serializable"
                    else -> null
                }
            }
        assertNoViolations("MDL-04", violations)
    }

    @Test
    fun `MDL-05 UI models and UI states live in the presentation layer`() {
        val violations = declarations.filter { it.name.endsWith("Ui") || it.name.endsWith("UiState") }
            .filterNot { it.containingFile.layer == Arch.PRESENTATION || it.containingFile.coreModule == "ui" }
            .map { "${it.name} in ${it.containingFile.unixPath}" }
        assertNoViolations("MDL-05", violations)
    }

    @Test
    fun `MDL-06 mapping functions live in Mapper files of their layer`() {
        val dataMappers = setOf("toDomain", "toEntity", "toDto")
        val violations = scope.functions(includeNested = true, includeLocal = false)
            .filter { it.name in dataMappers || it.name == "toUi" }
            .mapNotNull { f ->
                val file = f.containingFile
                val rightLayer = if (f.name == "toUi") {
                    file.layer == Arch.PRESENTATION || file.coreModule == "ui"
                } else {
                    file.layer == Arch.DATA
                }
                when {
                    !file.name.endsWith("Mapper") -> "${f.name}() in ${file.unixPath}: not in a *Mapper.kt file"
                    !rightLayer -> "${f.name}() in ${file.unixPath}: wrong layer (" +
                        (if (f.name == "toUi") "presentation" else "data") + " expected)"
                    else -> null
                }
            }
        assertNoViolations("MDL-06", violations)
    }
}
