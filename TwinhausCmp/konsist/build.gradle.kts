// Konsist runs on the JVM, so the architecture rules live in their own JVM-only module.
// Add `include(":konsist")` to settings.gradle.kts. Replace the versions below with the
// latest from Maven Central (or move them into your version catalog).
//
// The three system properties are this project's settings for the rules:
//   appNamespace     the namespace root (AppConfig in build-logic), e.g. com.example.app
//   featurePluginId  the id of the feature convention plugin (rule MOD-05)
//   projectRoot      where the build files are read from (build-file rules MOD-01..05)
import org.gradle.api.tasks.testing.logging.TestExceptionFormat

plugins {
    kotlin("jvm")
}

dependencies {
    testImplementation("com.lemonappdev:konsist:0.18.1")
    testImplementation(kotlin("test"))
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.4")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform()
    systemProperty("appNamespace", "com.twinhaus")
    systemProperty("featurePluginId", "kmp.feature")
    systemProperty("projectRoot", rootDir.absolutePath)
    // Konsist reads the project's sources, not this module's classes: rerun on every change.
    outputs.upToDateWhen { false }
    // Print each violated rule with its message, also under --quiet (scripts/verify.sh uses -q).
    testLogging {
        events("failed")
        exceptionFormat = TestExceptionFormat.FULL
        showStackTraces = false
        quiet {
            events("failed")
            exceptionFormat = TestExceptionFormat.FULL
            showStackTraces = false
        }
    }
}
