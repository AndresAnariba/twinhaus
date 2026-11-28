package architecture

import com.lemonappdev.konsist.api.declaration.KoFunctionDeclaration
import org.junit.jupiter.api.Test

/** Use cases, repositories and error handling: UC-01 .. UC-03, REP-01, REP-02, ERR-01, ERR-02. */
class DomainRulesTest {

    private val scope get() = Arch.production

    private val useCases by lazy { scope.classes(includeNested = false).filter { it.name.endsWith("UseCase") } }
    private val repositoryInterfaces by lazy { scope.interfaces(includeNested = false).filter { it.name.endsWith("Repository") } }
    private val repositoryImpls by lazy { scope.classes(includeNested = false).filter { it.name.endsWith("RepositoryImpl") } }

    private fun KoFunctionDeclaration.returnsResultOrFlow(): Boolean {
        val type = returnType?.text?.trim().orEmpty()
        return type.startsWith("AppResult<") || type.startsWith("Flow<")
    }

    @Test
    fun `UC-01 use cases live in a domain usecase package`() {
        val violations = useCases.filterNot { it.resideInPackage("..domain.usecase..") }
            .map { "${it.name} in package ${it.packagee?.name}" }
        assertNoViolations("UC-01", violations)
    }

    @Test
    fun `UC-02 a use case has exactly one public function, operator fun invoke`() {
        val violations = useCases.mapNotNull { useCase ->
            val public = useCase.functions().filter { it.hasPublicOrDefaultModifier }
            val ok = public.size == 1 && public.single().name == "invoke" && public.single().hasOperatorModifier
            if (ok) null else "${useCase.name}: public functions ${public.map { it.name }} (expected only operator fun invoke)"
        }
        assertNoViolations("UC-02", violations)
    }

    @Test
    fun `UC-03 a use case depends only on repositories, use cases and allowed helpers`() {
        val violations = useCases.flatMap { useCase ->
            useCase.primaryConstructor?.parameters.orEmpty()
                .map { simpleTypeName(it.type.text) }
                .filterNot { it.endsWith("Repository") || it.endsWith("UseCase") || it in Arch.useCaseHelpers }
                .map { "${useCase.name} takes $it" }
        }
        assertNoViolations("UC-03", violations)
    }

    @Test
    fun `REP-01 repository interfaces live in a domain repository package`() {
        val violations = repositoryInterfaces.filterNot { it.resideInPackage("..domain.repository..") }
            .map { "${it.name} in package ${it.packagee?.name}" }
        assertNoViolations("REP-01", violations)
    }

    @Test
    fun `REP-02 repository implementations are internal, in data repository, and implement their interface`() {
        val violations = repositoryImpls.mapNotNull { impl ->
            val problems = buildList {
                if (!impl.resideInPackage("..data.repository..")) add("not in a data.repository package")
                if (!impl.hasInternalModifier) add("not internal")
                if (!impl.hasParentWithName(impl.name.removeSuffix("Impl"))) add("does not implement ${impl.name.removeSuffix("Impl")}")
            }
            if (problems.isEmpty()) null else "${impl.name} (${impl.containingFile.unixPath}): ${problems.joinToString()}"
        }
        assertNoViolations("REP-02", violations)
    }

    @Test
    fun `ERR-01 no throw in public functions of repository implementations and use cases`() {
        val throwRegex = Regex("""\bthrow\b""")
        val violations = (repositoryImpls + useCases).flatMap { cls ->
            cls.functions().filter { it.hasPublicOrDefaultModifier }
                .filter { throwRegex.containsMatchIn(it.text.replace(Regex("""(?m)//.*$"""), "")) }
                .map { "${cls.name}.${it.name} throws (return AppResult.Failure instead)" }
        }
        assertNoViolations("ERR-01", violations)
    }

    @Test
    fun `ERR-02 repository functions and use cases return AppResult or Flow with an explicit type`() {
        val violations = buildList {
            repositoryInterfaces.forEach { repo ->
                repo.functions().filterNot { it.returnsResultOrFlow() }
                    .forEach { add("${repo.name}.${it.name} returns ${it.returnType?.text ?: "no explicit type"}") }
            }
            useCases.forEach { useCase ->
                useCase.functions().filter { it.name == "invoke" }.filterNot { it.returnsResultOrFlow() }
                    .forEach { add("${useCase.name}.invoke returns ${it.returnType?.text ?: "no explicit type"}") }
            }
        }
        assertNoViolations("ERR-02", violations)
    }
}
