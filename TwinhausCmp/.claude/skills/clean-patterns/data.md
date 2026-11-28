# Data layer (`feature/<name>/.../data/`, or `core:data` when shared)

Everything in a feature's `data/` package is `internal` (VIS-02). DTOs never leave it.
Rules: LAY-04, MDL-01, MDL-02, MDL-06, REP-02, ERR-01, VIS-01, VIS-02, DI-02, TST-01.

## DTO (`data/remote/dto/OrderDto.kt`)

```kotlin
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
internal data class OrderDto(
    @SerialName("orderId") val orderId: String,
    @SerialName("title") val title: String? = null,
    @SerialName("totalCents") val totalCents: Long? = null,
    @SerialName("status") val status: String? = null,
)
```

Mirrors the backend 1:1, nullable where the backend may omit a field.

## Remote data source (`data/remote/OrderRemoteDataSource.kt`)

```kotlin
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.delete
import io.ktor.client.request.get
import io.ktor.client.request.parameter

internal class OrderRemoteDataSource(private val httpClient: HttpClient) {
    suspend fun getOrders(page: Int): AppResult<List<OrderDto>> =
        safeCall { httpClient.get("orders") { parameter("page", page) }.body() }

    suspend fun deleteOrder(id: String): AppResult<Unit> =
        safeCall { httpClient.delete("orders/$id") }
}
```

The `HttpClient` comes from `core:network` (configured once: base URL, JSON, auth,
timeouts). `safeCall` turns exceptions into `AppResult.Failure` (see `core.md`).

## Local data (`core:database` + optional `data/local/`)

The entity and DAO live in `core:database`, because the database declares them all:

```kotlin
// core/database/.../entity/OrderEntity.kt
@Entity(tableName = "orders")
data class OrderEntity(@PrimaryKey val id: String, val title: String, val totalCents: Long, val status: String)

// core/database/.../dao/OrderDao.kt
@Dao
interface OrderDao {
    @Query("SELECT * FROM orders") fun observeAll(): Flow<List<OrderEntity>>
    @Upsert suspend fun upsertAll(orders: List<OrderEntity>)
    @Query("DELETE FROM orders WHERE id = :id") suspend fun delete(id: String)
}
```

With SQLDelight the `.sq` files live in `core/database/src/commonMain/sqldelight/` and
the generated `*Queries` take the DAO's place. Never add the other library.

## Mappers (`data/mapper/OrderMapper.kt`)

```kotlin
internal fun OrderDto.toDomain(): Order = Order(
    id = orderId,
    title = title.orEmpty(),
    total = Money(cents = totalCents ?: 0),
    status = status.toOrderStatus(),
)
internal fun OrderEntity.toDomain(): Order = Order(id = id, title = title, total = Money(totalCents), status = status.toOrderStatus())
internal fun Order.toEntity(): OrderEntity = OrderEntity(id = id, title = title, totalCents = total.cents, status = status.name)

private fun String?.toOrderStatus(): OrderStatus =
    OrderStatus.entries.firstOrNull { it.name.equals(this, ignoreCase = true) } ?: OrderStatus.OPEN
```

All mapping lives in `*Mapper.kt` files (MDL-06); never inline in the repository body.

## Repository implementation (`data/repository/OrderRepositoryImpl.kt`)

```kotlin
internal class OrderRepositoryImpl(
    private val remote: OrderRemoteDataSource,
    private val orderDao: OrderDao,
) : OrderRepository {

    override suspend fun getOrders(page: Int): AppResult<List<Order>> =
        remote.getOrders(page).map { dtos -> dtos.map { it.toDomain() } }

    override suspend fun deleteOrder(id: String): AppResult<Unit> =
        remote.deleteOrder(id).onSuccess { safeDbCall { orderDao.delete(id) } }

    override fun observeOrders(): Flow<List<Order>> =
        orderDao.observeAll().map { rows -> rows.map { it.toDomain() } }
}
```

Fixed points:
- `internal`, in `data/repository/`, implements the interface of the same name (REP-02)
- returns domain models; maps with the mapper functions
- no `throw` in a public function (ERR-01); `safeCall` / `safeDbCall` do the catching
- offline-first (when the plan says so): write network results into the DAO and expose
  the DAO's `Flow` mapped to domain models
