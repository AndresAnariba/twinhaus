package architecture

import java.io.File
import org.junit.jupiter.api.Test

/**
 * Build-file rules (MOD-01 .. MOD-05): which Gradle module may depend on which.
 * Reads every build.gradle.kts of androidApp, shared, core/<name> and feature/<name>.
 * Every dependency counts, test-only ones included; only commented-out lines are ignored.
 */
class ModuleRulesTest {

    private data class Module(val path: String, val buildFile: File) {
        val text: String by lazy {
            buildFile.readLines().filterNot { it.trimStart().startsWith("//") || it.trimStart().startsWith("*") }
                .joinToString("\n")
        }
        val deps: Set<String> by lazy { projectDependencies(text) - path }
        val rel: String get() = buildFile.relativeTo(Arch.root).path.replace('\\', '/')
    }

    private val modules: List<Module> by lazy {
        buildList {
            for (name in listOf("androidApp", "shared")) {
                val f = File(Arch.root, "$name/build.gradle.kts")
                if (f.isFile) add(Module(":$name", f))
            }
            for (group in listOf("core", "feature")) {
                File(Arch.root, group).listFiles()?.sortedBy { it.name }?.forEach { dir ->
                    val f = File(dir, "build.gradle.kts")
                    if (f.isFile) add(Module(":$group:${dir.name}", f))
                }
            }
        }
    }

    private val features get() = modules.filter { it.path.startsWith(":feature:") }
    private val cores get() = modules.filter { it.path.startsWith(":core:") }

    @Test
    fun `MOD-01 a feature module does not depend on another feature module`() {
        val violations = features.flatMap { m ->
            m.deps.filter { it.startsWith(":feature:") }.map { "${m.path} depends on $it (${m.rel})" }
        }
        assertNoViolations("MOD-01", violations)
    }

    @Test
    fun `MOD-02 only androidApp depends on shared, and androidApp only on shared`() {
        val violations = buildList {
            modules.filter { it.path != ":androidApp" && ":shared" in it.deps }
                .forEach { add("${it.path} depends on :shared") }
            modules.firstOrNull { it.path == ":androidApp" }?.let { app ->
                (app.deps - ":shared").forEach { add(":androidApp also depends on $it") }
            }
        }
        assertNoViolations("MOD-02", violations)
    }

    @Test
    fun `MOD-03 core modules depend only on the core modules section 03 allows`() {
        val violations = cores.flatMap { m ->
            val name = m.path.removePrefix(":core:")
            val allowed = Arch.coreAllowedDeps[name]
                ?: return@flatMap listOf("${m.path} is not a core module of architecture section 03 (a new core module needs an ADR and a rule update)")
            m.deps.filterNot { dep -> dep.startsWith(":core:") && dep.removePrefix(":core:") in allowed }
                .map { "${m.path} depends on $it; allowed: ${allowed.joinToString { ":core:$it" }.ifEmpty { "no app module" }}" }
        }
        assertNoViolations("MOD-03", violations)
    }

    @Test
    fun `MOD-04 a feature depends only on the allowed core modules`() {
        val violations = features.flatMap { m ->
            m.deps.filterNot { it.startsWith(":feature:") } // reported by MOD-01
                .filterNot { it.startsWith(":core:") && it.removePrefix(":core:") in Arch.featureAllowedCore }
                .map { "${m.path} depends on $it" + if (it == ":core:data") " (use the interface from :core:domain)" else "" }
        }
        assertNoViolations("MOD-04", violations)
    }

    @Test
    fun `MOD-05 every feature applies the feature convention plugin`() {
        val violations = features.filterNot { Arch.featurePluginId in it.text }
            .map { "${it.rel} does not apply ${Arch.featurePluginId}" }
        assertNoViolations("MOD-05", violations)
    }

    private companion object {
        private val PROJECT_CALL = Regex("""project\(\s*(?:path\s*=\s*)?"(:[^"]+)"\s*\)""")
        private val ACCESSOR = Regex("""\bprojects((?:\.[a-zA-Z][a-zA-Z0-9]*)+)""")

        /** Project dependencies as Gradle paths: project(":a:b") and type-safe accessors projects.a.b. */
        fun projectDependencies(text: String): Set<String> =
            PROJECT_CALL.findAll(text).map { it.groupValues[1] }.toSet() +
                ACCESSOR.findAll(text).map { it.groupValues[1].replace('.', ':') }.toSet()
    }
}
