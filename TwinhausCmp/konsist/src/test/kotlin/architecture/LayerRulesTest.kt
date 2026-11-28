package architecture

import com.lemonappdev.konsist.api.declaration.KoFileDeclaration
import org.junit.jupiter.api.Test

/** Dependency direction between features and between the layers: MOD-01 (imports), LAY-01 .. LAY-04. */
class LayerRulesTest {

    private val files get() = Arch.production.files

    private fun KoFileDeclaration.violations(predicate: (ImportTarget) -> Boolean): List<String> =
        imports.filter { import -> importTarget(import.name)?.let(predicate) == true }
            .map { "$unixPath imports ${it.name}" }

    @Test
    fun `MOD-01 a feature does not import another feature`() {
        val violations = files.filter { it.feature != null }.flatMap { file ->
            file.violations { it.feature != null && it.feature != file.feature }
        }
        assertNoViolations("MOD-01", violations)
    }

    @Test
    fun `LAY-01 domain code imports no data, presentation, navigation or di code`() {
        val forbiddenLayers = setOf(Arch.DATA, Arch.PRESENTATION, Arch.NAVIGATION, Arch.DI)
        val forbiddenCore = setOf("data", "network", "database", "datastore", "ui", "designsystem")
        val violations = files.filter { it.layer == Arch.DOMAIN }.flatMap { file ->
            file.violations { it.layer in forbiddenLayers || it.core in forbiddenCore }
        }
        assertNoViolations("LAY-01", violations)
    }

    @Test
    fun `LAY-02 domain code and core common are pure Kotlin`() {
        val forbidden = listOf(
            "android.", "androidx.", "org.jetbrains.compose.", "io.ktor.", "org.koin.",
            "app.cash.sqldelight.", "kotlinx.serialization.",
        )
        val violations = files.filter { it.layer == Arch.DOMAIN || it.coreModule == "common" }.flatMap { file ->
            file.imports.filter { import -> forbidden.any { import.name.startsWith(it) } }
                .map { "${file.unixPath} imports ${it.name}" }
        }
        assertNoViolations("LAY-02", violations)
    }

    @Test
    fun `LAY-03 presentation code imports no data code`() {
        val forbiddenCore = setOf("data", "network", "database", "datastore")
        val violations = files.filter { it.layer == Arch.PRESENTATION }.flatMap { file ->
            file.violations { it.layer == Arch.DATA || it.core in forbiddenCore }
        }
        assertNoViolations("LAY-03", violations)
    }

    @Test
    fun `LAY-04 data code imports no presentation or navigation code`() {
        val forbiddenCore = setOf("ui", "designsystem")
        val violations = files.filter { it.layer == Arch.DATA }.flatMap { file ->
            file.violations { it.layer == Arch.PRESENTATION || it.layer == Arch.NAVIGATION || it.core in forbiddenCore }
        }
        assertNoViolations("LAY-04", violations)
    }
}
