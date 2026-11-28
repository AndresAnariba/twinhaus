# Navigation and DI

Rules: NAV-01..04, VM-05, DI-01..03, MOD-01, MOD-02.
The new-screen checklist is in `docs/architecture.md`, section 07.

## Routes and the feature's graph function (`feature/<name>/.../navigation/OrdersNavigation.kt`)

```kotlin
import androidx.navigation.NavGraphBuilder
import androidx.navigation.compose.composable
import kotlinx.serialization.Serializable

@Serializable data object OrdersRoute
@Serializable data class OrderDetailRoute(val orderId: String)    // primitives, String or enums only

fun NavGraphBuilder.ordersGraph(
    onOpenOrder: (orderId: String) -> Unit,
    onOpenCheckout: (orderId: String) -> Unit,
    onBack: () -> Unit,
) {
    composable<OrdersRoute> { OrdersScreen(onOpenOrder = onOpenOrder) }
    composable<OrderDetailRoute> { OrderDetailScreen(onOpenCheckout = onOpenCheckout, onBack = onBack) }
}
```

One lambda per outcome a screen can produce. The feature decides *when* to call it (the
screen calls it when the ViewModel sends an Event); `shared` decides *where* it leads.
Even `OrdersRoute -> OrderDetailRoute` inside one feature goes through `onOpenOrder`.

## Wiring in `shared` (`shared/.../navigation/AppNavHost.kt`)

```kotlin
import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.rememberNavController

@Composable
fun AppNavHost(navController: NavHostController = rememberNavController()) {
    NavHost(navController = navController, startDestination = OrdersRoute) {
        ordersGraph(
            onOpenOrder = { id -> navController.navigate(OrderDetailRoute(id)) },
            onOpenCheckout = { id -> navController.navigate(CheckoutRoute(id)) },
            onBack = navController::navigateUp,
        )
        checkoutGraph(onDone = { navController.popBackStack(OrdersRoute, inclusive = false) })
    }
}
```

Only `shared` and `navigation/` packages import `NavController` (NAV-04). Bottom bars,
adaptive layouts (list-detail on tablets) and the login gate are `shared` concerns.

## Koin

```kotlin
// feature/<name>/.../di/OrdersModule.kt
import org.koin.core.module.dsl.factoryOf
import org.koin.core.module.dsl.singleOf
import org.koin.core.module.dsl.viewModelOf
import org.koin.dsl.bind
import org.koin.dsl.module

val ordersModule = module {
    singleOf(::OrderRemoteDataSource)
    singleOf(::OrderRepositoryImpl) bind OrderRepository::class
    factoryOf(::GetOrdersUseCase)
    factoryOf(::DeleteOrderUseCase)
    viewModelOf(::OrdersViewModel)
    viewModelOf(::OrderDetailViewModel)
}
```

```kotlin
// shared/.../di/KoinInit.kt: every module is listed here (DI-01)
fun initKoin(config: KoinAppDeclaration? = null) {
    startKoin {
        config?.invoke(this)
        modules(coreModules + featureModules + platformModule)
    }
}

private val coreModules = listOf(networkModule, databaseModule, coreDataModule)
private val featureModules = listOf(ordersModule, checkoutModule)
```

Android calls `initKoin { androidContext(this@App) }` in `Application.onCreate()`; iOS
calls `initKoin()` from `MainViewController()`. Platform implementations are bound
through a plain interface plus `expect val platformModule: Module`, never an `expect class`.

Verify the Navigation Compose and Koin import paths against the versions in
`gradle/libs.versions.toml`; both have moved packages between releases.
