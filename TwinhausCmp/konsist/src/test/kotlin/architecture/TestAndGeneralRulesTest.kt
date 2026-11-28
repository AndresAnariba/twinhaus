package architecture

import org.junit.jupiter.api.Test

/** Test presence and general hygiene: TST-01 .. TST-03, GEN-01 .. GEN-03. */
class TestAndGeneralRulesTest {

    private val production get() = Arch.production
    private val tests get() = Arch.tests

    private val testClassNames by lazy { tests.classes(includeNested = false).map { it.name }.toSet() }

    @Test
    fun `TST-01 ViewModels, use cases and repository implementations have tests`() {
        val violations = production.classes(includeNested = false)
            .filter { it.name.endsWith("ViewModel") || it.name.endsWith("UseCase") || it.name.endsWith("RepositoryImpl") }
            .filter { it.name != "ViewModel" }
            .mapNotNull { cls ->
                val expected = if (cls.name.endsWith("Impl")) {
                    listOf(cls.name.removeSuffix("Impl") + "Test", cls.name + "Test")
                } else {
                    listOf(cls.name + "Test")
                }
                if (expected.any { it in testClassNames }) null else "${cls.name}: no ${expected.joinToString(" or ")}"
            }
        assertNoViolations("TST-01", violations)
    }

    @Test
    fun `TST-02 tests mock repositories and data sources instead of faking them`() {
        val faked = Regex("""(Repository|DataSource)$""")
        val violations = tests.classesAndObjects(includeNested = true)
            .filter { decl -> decl.parents().any { faked.containsMatchIn(it.name) } }
            .map { "${it.name} (${it.containingFile.unixPath}) implements ${it.parents().first { p -> faked.containsMatchIn(p.name) }.name}; use a Mokkery mock" }
        assertNoViolations("TST-02", violations)
    }

    @Test
    fun `TST-03 every DAO has a DAO test`() {
        val violations = production.interfaces(includeNested = false)
            .filter { it.name.endsWith("Dao") }
            .filterNot { "${it.name}Test" in testClassNames }
            .map { "${it.name}: no ${it.name}Test" }
        assertNoViolations("TST-03", violations)
    }

    @Test
    fun `GEN-01 no wildcard imports`() {
        val violations = (production.files + tests.files).flatMap { file ->
            file.imports.filter { it.isWildcard || it.name.endsWith(".*") }.map { "${file.unixPath}: import ${it.name.removeSuffix(".*")}.*" }
        }
        assertNoViolations("GEN-01", violations)
    }

    @Test
    fun `GEN-02 Konsist rules are never suppressed`() {
        val suppress = Regex("""@(?:file:)?Suppress\([^)]*konsist""", RegexOption.IGNORE_CASE)
        val violations = production.files.filter { suppress.containsMatchIn(it.text) }.map { it.unixPath }
        assertNoViolations("GEN-02", violations)
    }

    @Test
    fun `GEN-03 no GlobalScope or runBlocking in common code`() {
        val forbidden = Regex("""\b(GlobalScope|runBlocking)\b""")
        val violations = production.files.filter { it.sourceSetName == "commonMain" }
            .mapNotNull { file -> forbidden.find(file.code)?.let { "${file.unixPath} uses ${it.value}" } }
        assertNoViolations("GEN-03", violations)
    }
}
