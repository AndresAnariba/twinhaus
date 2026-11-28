# Domain layer (`feature/<name>/.../domain/`, or `core:domain` when shared)

Pure Kotlin: no Android, Compose, Ktor, Room, Koin or serialization imports (LAY-02).
Rules: LAY-01, LAY-02, MDL-04, UC-01..03, REP-01, ERR-01, ERR-02, TST-01.

## Model (`domain/model/Order.kt`)

```kotlin
data class Order(
    val id: String,
    val title: String,
    val total: Money,
    val status: OrderStatus,
)

enum class OrderStatus { OPEN, PAID, CANCELLED }
```

No suffix, no annotations. A feature-specific failure is a domain type too:

```kotlin
sealed interface OrderError : AppError {
    data object AlreadyPaid : OrderError
}
```

## Repository interface (`domain/repository/OrderRepository.kt`)

```kotlin
import com.example.app.core.common.AppResult
import kotlinx.coroutines.flow.Flow

interface OrderRepository {
    suspend fun getOrders(page: Int): AppResult<List<Order>>
    suspend fun deleteOrder(id: String): AppResult<Unit>
    fun observeOrders(): Flow<List<Order>>            // only when the database is the source of truth
}
```

Every function returns `AppResult<...>` (suspend) or `Flow<...>`, with an explicit
return type (ERR-02). Domain models only; never a DTO or entity.

## Use case (`domain/usecase/GetOrdersUseCase.kt`)

```kotlin
class GetOrdersUseCase(
    private val orderRepository: OrderRepository,
) {
    suspend operator fun invoke(page: Int = 0): AppResult<List<Order>> =
        orderRepository.getOrders(page)
}
```

Fixed points:
- one class per use case, named `<Verb><Noun>UseCase`; one public function,
  `operator fun invoke` (UC-02)
- the constructor takes repository interfaces, other use cases or the helpers named in
  UC-03 (dispatcher provider, clock), nothing else
- business rules live here, not in the ViewModel and not in the repository
- returns `AppResult` or `Flow`, never throws (ERR-01)

A use case that only forwards one repository call is still written: the ViewModel never
talks to a repository.

## Combining calls

Independent calls run in parallel and stop at the first failure:

```kotlin
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope

class GetDashboardUseCase(
    private val orderRepository: OrderRepository,
    private val userRepository: UserRepository,
) {
    suspend operator fun invoke(): AppResult<Dashboard> = coroutineScope {
        val orders = async { orderRepository.getOrders(page = 0) }
        val user = async { userRepository.getUser() }
        val ordersResult = orders.await()
        if (ordersResult is AppResult.Failure) return@coroutineScope ordersResult
        val userResult = user.await()
        if (userResult is AppResult.Failure) return@coroutineScope userResult
        AppResult.Success(
            Dashboard(
                user = (userResult as AppResult.Success).data,
                openOrders = (ordersResult as AppResult.Success).data.filter { it.status == OrderStatus.OPEN },
            ),
        )
    }
}
```

A use case with a business rule validates before calling the repository and returns a
typed failure: `if (order.status == OrderStatus.PAID) return AppResult.Failure(OrderError.AlreadyPaid)`.
