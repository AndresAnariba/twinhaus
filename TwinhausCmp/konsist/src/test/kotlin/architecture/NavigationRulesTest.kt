package architecture

import org.junit.jupiter.api.Test

/** Type-safe routes and centralised routing: NAV-01 .. NAV-04. */
class NavigationRulesTest {

    private val scope get() = Arch.production

    private val routes by lazy {
        scope.classesAndObjects(includeNested = false).filter { it.name.endsWith("Route") }
    }

    @Test
    fun `NAV-01 routes are Serializable and live in a navigation package`() {
        val violations = routes.mapNotNull { route ->
            val problems = buildList {
                if (!route.hasAnnotationWithName("Serializable")) add("not @Serializable")
                if ("navigation" !in route.containingFile.relativePackage) add("not in a navigation package")
            }
            if (problems.isEmpty()) null else "${route.name} (${route.containingFile.unixPath}): ${problems.joinToString()}"
        }
        assertNoViolations("NAV-01", violations)
    }

    @Test
    fun `NAV-02 route arguments are primitives, String or enums`() {
        val allowed = setOf("String", "Int", "Long", "Boolean", "Double", "Float", "Short", "Byte", "Char") +
            scope.classes(includeNested = true).filter { it.hasEnumModifier }.map { it.name }
        val violations = scope.classes(includeNested = false).filter { it.name.endsWith("Route") }.flatMap { route ->
            route.primaryConstructor?.parameters.orEmpty()
                .filterNot { simpleTypeName(it.type.text) in allowed }
                .map { "${route.name}.${it.name}: ${it.type.text} (pass an id instead)" }
        }
        assertNoViolations("NAV-02", violations)
    }

    @Test
    fun `NAV-03 every feature graph function is called in shared`() {
        val appCode = scope.files.filter { it.isAppModule }.joinToString("\n") { it.code }
        val violations = scope.functions(includeNested = false, includeLocal = false)
            .filter { it.containingFile.feature != null && it.containingFile.layer == Arch.NAVIGATION }
            .filter { it.receiverType?.name == "NavGraphBuilder" && it.hasPublicOrDefaultModifier }
            .filterNot { Regex("""\b${Regex.escape(it.name)}\s*\(""").containsMatchIn(appCode) }
            .map { "${it.name} (${it.containingFile.unixPath}) is not called in shared" }
        assertNoViolations("NAV-03", violations)
    }

    @Test
    fun `NAV-04 only navigation packages and shared use the NavController`() {
        val controllers = setOf("androidx.navigation.NavController", "androidx.navigation.NavHostController")
        val violations = scope.files
            .filterNot { it.isAppModule || it.layer == Arch.NAVIGATION }
            .flatMap { file -> file.imports.filter { it.name in controllers }.map { "${file.unixPath} imports ${it.name}" } }
        assertNoViolations("NAV-04", violations)
    }
}
