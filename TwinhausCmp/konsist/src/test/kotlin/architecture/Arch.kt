package architecture

import com.lemonappdev.konsist.api.Konsist
import com.lemonappdev.konsist.api.container.KoScope
import com.lemonappdev.konsist.api.declaration.KoFileDeclaration
import java.io.File
import kotlin.test.fail

/**
 * Shared knowledge of the project layout for the rules in docs/architecture.md, section 12.
 *
 * Layout: shared/ (package <ns>.app), androidApp/, core/<name>/ (= :core:<name>, package
 * <ns>.core.<name>), feature/<name>/ (= :feature:<name>, package <ns>.feature.<name>) with the
 * layer packages domain/, data/, presentation/, navigation/, di/.
 *
 * Settings come from system properties set in konsist/build.gradle.kts.
 */
object Arch {
    val ns: String = System.getProperty("appNamespace") ?: "com.example.app"
    val featurePluginId: String = System.getProperty("featurePluginId") ?: "kmp.feature"
    val root: File = File(System.getProperty("projectRoot") ?: "..").canonicalFile

    /** Core modules and the core modules each may depend on (architecture section 03). */
    val coreAllowedDeps: Map<String, Set<String>> = mapOf(
        "common" to emptySet(),
        "domain" to setOf("common"),
        "data" to setOf("common", "domain", "network", "database", "datastore"),
        "network" to setOf("common"),
        "database" to setOf("common"),
        "datastore" to setOf("common"),
        "designsystem" to emptySet(),
        "ui" to setOf("designsystem", "common"),
        // twinhaus: the 3D house view (docs/architecture.md, section 14)
        "houseviewer" to setOf("common"),
    )

    /** Core modules a feature may depend on (never core:data). */
    val featureAllowedCore: Set<String> =
        setOf("common", "domain", "ui", "designsystem", "network", "database", "datastore", "houseviewer")

    /** Constructor parameter types a use case may take besides repositories and use cases (UC-03). */
    val useCaseHelpers: Set<String> = setOf("DispatcherProvider", "AppDispatchers", "Clock", "TimeZone")

    /** Layers of a feature module (its package directly below <ns>.feature.<name>). */
    const val DOMAIN = "domain"
    const val DATA = "data"
    const val PRESENTATION = "presentation"
    const val NAVIGATION = "navigation"
    const val DI = "di"

    private fun excluded(file: KoFileDeclaration): Boolean {
        val p = file.unixPath
        // harness/konsist-selftest holds sample projects for testing these rules; they are not app code.
        return "/build/" in p || "/build-logic/" in p || "/konsist/src/" in p || "/harness/konsist-selftest/" in p
    }

    val production: KoScope by lazy { Konsist.scopeFromProduction().slice { !excluded(it) } }
    val tests: KoScope by lazy { Konsist.scopeFromTest().slice { !excluded(it) } }
}

private val FEATURE_PATH = Regex("""(^|/)feature/([^/]+)/src/""")
private val CORE_PATH = Regex("""(^|/)core/([^/]+)/src/""")

/** Path relative to the project root, with forward slashes: feature/orders/src/commonMain/... */
val KoFileDeclaration.unixPath: String get() = projectPath.replace('\\', '/').removePrefix("/")

/** Feature name of a file in feature/<name>/, else null. */
val KoFileDeclaration.feature: String? get() = FEATURE_PATH.find(unixPath)?.groupValues?.get(2)

/** Core module name of a file in core/<name>/, else null. */
val KoFileDeclaration.coreModule: String? get() = CORE_PATH.find(unixPath)?.groupValues?.get(2)

val KoFileDeclaration.isAppModule: Boolean get() = "/shared/src/" in unixPath || unixPath.startsWith("shared/src/")

val KoFileDeclaration.isAndroidApp: Boolean get() = "/androidApp/src/" in unixPath || unixPath.startsWith("androidApp/src/")

/** Package segments below the namespace root, e.g. [feature, orders, domain, model]. */
val KoFileDeclaration.relativePackage: List<String>
    get() {
        val pkg = packagee?.name.orEmpty()
        val rel = if (pkg.startsWith(Arch.ns + ".")) pkg.removePrefix(Arch.ns + ".") else pkg
        return rel.split('.').filter { it.isNotEmpty() }
    }

/**
 * The Clean Architecture layer of a file: the layer package of a feature file, "domain" for
 * core:domain, "data" for core:data, "di" for any di package. Null for everything else.
 */
val KoFileDeclaration.layer: String?
    get() {
        val segments = relativePackage
        if (Arch.DI in segments) return Arch.DI
        if (feature != null) return segments.getOrNull(2)
        return when (coreModule) {
            "domain" -> Arch.DOMAIN
            "data" -> Arch.DATA
            else -> null
        }
    }

/** Where an import of the app points: a feature (and its layer) or a core module. */
data class ImportTarget(val feature: String?, val layer: String?, val core: String?)

fun importTarget(importName: String): ImportTarget? {
    if (!importName.startsWith(Arch.ns + ".")) return null
    val segments = importName.removePrefix(Arch.ns + ".").split('.')
    return when (segments.firstOrNull()) {
        "feature" -> ImportTarget(segments.getOrNull(1), segments.getOrNull(2), null)
        "core" -> ImportTarget(null, null, segments.getOrNull(1))
        else -> null
    }
}

val KoFileDeclaration.importTargets: List<ImportTarget>
    get() = imports.mapNotNull { importTarget(it.name) }

// A comment that names a type is not a use of it.
private val blockComment = Regex("""/\*.*?\*/""", RegexOption.DOT_MATCHES_ALL)
private val lineComment = Regex("""(?m)//.*$""")
private val stringLiteral = Regex("\"(?:[^\"\\\\\\n]|\\\\.)*\"")

/** File text without comments and string literals. */
val KoFileDeclaration.code: String
    get() = text.replace(blockComment, "").replace(stringLiteral, "\"\"").replace(lineComment, "")

/** Matches any of the given names as whole words; matches nothing for an empty set. */
fun wordsRegex(names: Collection<String>): Regex =
    if (names.isEmpty()) Regex("(?!)") else Regex("""\b(${names.joinToString("|") { Regex.escape(it) }})\b""")

/** Fails with the rule ID and one line per violation. */
fun assertNoViolations(rule: String, violations: List<String>) {
    if (violations.isNotEmpty()) {
        fail("$rule violated (docs/architecture.md, section 12):\n" + violations.joinToString("\n") { "  - $it" })
    }
}

/** Simple type name without nullability, generics or package, e.g. "kotlin.String?" -> "String". */
fun simpleTypeName(typeText: String): String =
    typeText.substringBefore('<').removeSuffix("?").trim().substringAfterLast('.')
