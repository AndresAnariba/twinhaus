# Tests

Test tiers (architecture section 10). Rules: TST-01..03.

| Tier | What | Where | File |
|---|---|---|---|
| 1 | Use case: rules, combining calls, every failure path | feature `commonTest` | `<X>UseCaseTest` |
| 2 | Repository: DTO/entity mapping, error wrapping | feature `commonTest` | `<Y>RepositoryTest` |
| 3 | DAO / queries on an in-memory database | core:database `androidHostTest` | `<Y>DaoTest` / `<Y>QueriesTest` |
| 4 | ViewModel: state and events per Action | feature `commonTest` | `<X>ViewModelTest` |
| 5 | UI: user action -> Action or visible change | feature `androidHostTest` | `<X>ContentTest` |
| 6 | Screenshot against the design board, + font scale 1.5 | feature `androidHostTest` | `<X>ScreenshotTest` |
| 7 | Navigation: graph lambdas reach their routes | `shared` `androidHostTest` | `<F>NavigationTest` |

`androidHostTest` is the host test source set of a module on the KMP Android library
plugin (`com.android.kotlin.multiplatform.library`, enabled with
`androidLibrary { withHostTest { isIncludeAndroidResources = true } }`); a module on
`com.android.library` calls it `androidUnitTest`. Everything below applies to both.

Fixtures: `<X>Fixtures` in the feature's `commonTest` holds one `UiState` per design state
(content, loading, empty, error) and the domain objects behind them; tiers 4 to 6 share it.

Naming: every test starts with the scenario id it covers, written `R_<n>_<m>_`
(`fun R_3_1_delete_shows_confirmation()`). A test that covers no scenario (pure mapping)
gets a plain descriptive name. `scripts/ac-coverage.sh` greps for the ids.

Mocks are Mokkery mocks of interfaces (repositories, DAOs). Never write a fake class that
implements a repository or data source (TST-02). Use cases are real classes: a ViewModel
test builds them over mocked repositories.

```kotlin
import dev.mokkery.answering.returns
import dev.mokkery.answering.throws
import dev.mokkery.everySuspend
import dev.mokkery.every
import dev.mokkery.matcher.any
import dev.mokkery.mock
import dev.mokkery.verifySuspend
```

## Tier 1: use case

```kotlin
class GetDashboardUseCaseTest {
    private val orderRepository = mock<OrderRepository>()
    private val userRepository = mock<UserRepository>()
    private val useCase = GetDashboardUseCase(orderRepository, userRepository)

    @Test
    fun R_2_1_dashboard_shows_only_open_orders() = runTest {
        everySuspend { orderRepository.getOrders(any()) } returns AppResult.Success(listOf(openOrder, paidOrder))
        everySuspend { userRepository.getUser() } returns AppResult.Success(user)

        val result = useCase()

        assertEquals(AppResult.Success(Dashboard(user, listOf(openOrder))), result)
    }

    @Test
    fun R_2_3_user_failure_is_returned() = runTest {
        everySuspend { orderRepository.getOrders(any()) } returns AppResult.Success(emptyList())
        everySuspend { userRepository.getUser() } returns AppResult.Failure(AppError.Network.NO_INTERNET)

        assertEquals(AppResult.Failure(AppError.Network.NO_INTERNET), useCase())
    }
}
```

## Tier 2: repository (Ktor `MockEngine`)

```kotlin
import io.ktor.client.HttpClient
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf

class OrderRepositoryTest {
    private val orderDao = mock<OrderDao>()

    private fun repository(engine: MockEngine) =
        OrderRepositoryImpl(OrderRemoteDataSource(HttpClientFactory.create(engine)), orderDao)

    @Test
    fun maps_dto_to_domain_with_defaults() = runTest {
        val engine = MockEngine {
            respond("""[{"orderId":"1"}]""", HttpStatusCode.OK, headersOf(HttpHeaders.ContentType, "application/json"))
        }
        val result = repository(engine).getOrders(page = 0)
        assertEquals(AppResult.Success(listOf(Order("1", "", Money(0), OrderStatus.OPEN))), result)
    }

    @Test
    fun server_error_becomes_failure() = runTest {
        val engine = MockEngine { respond("", HttpStatusCode.InternalServerError) }
        assertEquals(AppResult.Failure(AppError.Network.SERVER), repository(engine).getOrders(page = 0))
    }
}
```

Repository tests live in the feature's `commonTest`, so they can see its `internal` classes.

## Tier 3: DAO (`core/database/src/androidHostTest`, Robolectric)

Room: `Room.inMemoryDatabaseBuilder<AppDatabase>(context).setDriver(BundledSQLiteDriver()).build()`;
SQLDelight: `JdbcSqliteDriver(JdbcSqliteDriver.IN_MEMORY)` plus `Schema.create(driver)`.
Assert each query the repositories use: insert, read back, update, delete, and the `Flow`
emitting after a write (Turbine). One test class per DAO or `.sq` file (TST-03).

## Tier 4: ViewModel

```kotlin
import app.cash.turbine.test
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain

class OrdersViewModelTest {
    private val dispatcher = StandardTestDispatcher()
    private val orderRepository = mock<OrderRepository>()
    private fun viewModel() = OrdersViewModel(GetOrdersUseCase(orderRepository), DeleteOrderUseCase(orderRepository))

    @BeforeTest fun setUp() = Dispatchers.setMain(dispatcher)
    @AfterTest fun tearDown() = Dispatchers.resetMain()

    @Test
    fun R_1_1_orders_are_shown_after_loading() = runTest(dispatcher) {
        everySuspend { orderRepository.getOrders(any()) } returns AppResult.Success(listOf(OrdersFixtures.order))
        val vm = viewModel()

        vm.state.test {
            assertEquals(true, awaitItem().isLoading)              // subscribing starts load()
            assertEquals(listOf(OrdersFixtures.orderUi), awaitItem().orders)
        }
    }

    @Test
    fun R_1_4_tapping_an_order_opens_it() = runTest(dispatcher) {
        everySuspend { orderRepository.getOrders(any()) } returns AppResult.Success(emptyList())
        val vm = viewModel()

        vm.events.test {
            vm.onAction(OrdersAction.OnOrderClick(OrdersFixtures.orderUi))
            assertEquals(OrdersEvent.OpenOrder(OrdersFixtures.orderUi.id), awaitItem())
        }
    }
}
```

`state` only loads while it has a subscriber, so every state test collects it. Wait for
every intermediate state: two actions that cancel out (open a dialog, dismiss it) can
leave the state equal to where it started, and `StateFlow` never emits an unchanged
value. Send one, await its state, then send the next.

## Tier 5: UI test (`*ContentTest.kt`)

Renders the stateless `Content` with a fixture state, performs what the user does, and
asserts the sent Action or the visible result. Required for every screen with actions
besides `OnRefresh`.

```kotlin
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class OrdersContentTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun R_3_1_tapping_delete_asks_for_confirmation() {
        val actions = mutableListOf<OrdersAction>()
        compose.setContent { AppTheme { OrdersContent(state = OrdersFixtures.content, onAction = { actions += it }) } }
        compose.onNodeWithTag("orders_delete_0").performClick()
        assertEquals(OrdersAction.OnDeleteClick(OrdersFixtures.orderUi), actions.single())
    }

    @Test
    fun R_1_3_empty_list_shows_empty_text() {
        compose.setContent { AppTheme { OrdersContent(state = OrdersFixtures.empty, onAction = {}) } }
        compose.onNodeWithText("No orders yet").assertIsDisplayed()
    }
}
```

## Tier 6: screenshot test (`*ScreenshotTest.kt`)

One test per entry in `delivery/Phase_2_Design/<feature>.visual.json`, rendering the
stateless `Content` with a fixture state. The test name and output file equal the
entry's `name`; frame size and density come from the design file (a 390x844 dp frame
exported at scale 2 is `w390dp-h844dp-xhdpi`). A screen that shows anything relative to
now ("2 d ago") is drawn against a fixed clock.

```kotlin
import com.github.takahirom.roborazzi.captureRoboImage
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w390dp-h844dp-xhdpi")
class OrdersScreenshotTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun orders_content() {
        compose.setContent { AppTheme { OrdersContent(state = OrdersFixtures.content, onAction = {}) } }
        compose.onRoot().captureRoboImage("build/visual/actual/orders-content.png")
    }
}
```

Add one more test per screen with `@Config(qualifiers = "w390dp-h844dp-xhdpi", fontScale = 1.5f)`
and output `<name>-font150.png`, checked by eye for clipped or overlapping text. A dialog
renders in its own window: capture it with `captureScreenRoboImage(path)`.

## Tier 7: navigation (`shared/src/androidHostTest`, `*NavigationTest.kt`)

Starts `AppNavHost` with a `TestNavHostController` and a test Koin module whose
repositories are Mokkery mocks, triggers each lambda of the feature's graph function
(by clicking the element that leads to it), and asserts
`navController.currentBackStackEntry?.destination?.hasRoute<XRoute>()` and the visible
destination. One test per lambda of the routing contract.
