# Presentation layer (`feature/<name>/.../presentation/`)

Files per screen, all in `presentation/<screen>/`: `OrdersUiState.kt`, `OrdersAction.kt`,
`OrdersEvent.kt`, `OrdersViewModel.kt`, `OrdersScreen.kt`, `OrdersContent.kt`, and
sub-composables in `presentation/<screen>/components/`. UI models in `presentation/model/`.
Rules: LAY-03, MDL-03, MDL-05, MDL-06, VM-01..05, UI-01..03, NAV-04, DI-03.

## UI model (`presentation/model/OrderUi.kt` + `OrderUiMapper.kt`)

```kotlin
data class OrderUi(val id: String, val title: String, val totalLabel: String, val isPaid: Boolean)

// OrderUiMapper.kt
fun Order.toUi(): OrderUi = OrderUi(
    id = id,
    title = title,
    totalLabel = total.format(),
    isPaid = status == OrderStatus.PAID,
)
```

Display-ready: formatted, filtered, grouped. A UI model needed by two features moves to
`core:ui` only if the approved plan says so.

## UiState, Action, Event

```kotlin
data class OrdersUiState(
    val isLoading: Boolean = true,
    val orders: List<OrderUi> = emptyList(),
    val error: UiText? = null,               // load failure, shown with a retry
    val confirmDelete: OrderUi? = null,      // dialog open for this item
    val isDeleting: Boolean = false,
)

sealed interface OrdersAction {
    data object OnRefresh : OrdersAction
    data class OnOrderClick(val order: OrderUi) : OrdersAction
    data class OnDeleteClick(val order: OrderUi) : OrdersAction
    data object OnDeleteConfirm : OrdersAction
    data object OnDeleteDismiss : OrdersAction
}

sealed interface OrdersEvent {
    data class OpenOrder(val orderId: String) : OrdersEvent
    data class ShowMessage(val message: UiText) : OrdersEvent
}
```

Actions are named after what the user did (`On<What>`). No DTO or entity anywhere here.

## ViewModel

Use the ViewModel in `docs/architecture.md` section 06 as the template. Fixed points:
- constructor takes use cases (and `SavedStateHandle` for route arguments), nothing else (VM-04)
- `private val _state = MutableStateFlow(...)`; public `state` with
  `.onStart { load() }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), XUiState())`
  (or `SharingStarted.Lazily` when the plan says the screen must not reload)
- `private val _events = Channel<XEvent>(Channel.BUFFERED)`; public `events = _events.receiveAsFlow()`
- one public function, `fun onAction(action: XAction)` with an exhaustive `when` (VM-02);
  an `onCleared` override is written `protected override fun onCleared()`
- maps domain results with `toUi()` from the mapper file; no mapping code in the body
- never references a `NavController` or Koin (VM-05)

Route arguments:

```kotlin
import androidx.lifecycle.SavedStateHandle
import androidx.navigation.toRoute

class OrderDetailViewModel(
    savedStateHandle: SavedStateHandle,
    private val getOrder: GetOrderUseCase,
) : ViewModel() {
    private val orderId = savedStateHandle.toRoute<OrderDetailRoute>().orderId
    // ...
}
```

Imports that are easy to get wrong:
```kotlin
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.onStart
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
```

## Screen (stateful) and Content (stateless)

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import org.koin.compose.viewmodel.koinViewModel

@Composable
fun OrdersScreen(
    onOpenOrder: (orderId: String) -> Unit,
    viewModel: OrdersViewModel = koinViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = rememberSnackbarHostState()

    ObserveAsEvents(viewModel.events) { event ->
        when (event) {
            is OrdersEvent.OpenOrder -> onOpenOrder(event.orderId)
            is OrdersEvent.ShowMessage -> snackbar.showMessage(event.message)
        }
    }

    OrdersContent(state = state, onAction = viewModel::onAction, snackbarHostState = snackbar)
}
```

```kotlin
// presentation/orders/OrdersContent.kt
@Composable
fun OrdersContent(
    state: OrdersUiState,
    onAction: (OrdersAction) -> Unit,
    snackbarHostState: SnackbarHostState = remember { SnackbarHostState() },
) {
    // Layout from the approved design file: tokens and App* components from
    // core:designsystem, strings from this feature's composeResources. Every state the
    // design shows (loading, empty, error, content) is drawn here.
    // Elements that tests or the smoke check select carry a test tag:
    // Modifier.testTag("orders_item_$index"), Modifier.testTag("orders_delete")
    when {
        state.isLoading && state.orders.isEmpty() -> { /* loading state from the design */ }
        state.error != null -> { /* error state with a retry that sends OrdersAction.OnRefresh */ }
        state.orders.isEmpty() -> { /* empty state */ }
        else -> { /* the list */ }
    }
}

@Preview
@Composable
private fun OrdersContentPreview() {
    AppTheme { OrdersContent(state = OrdersUiState(isLoading = false, orders = previewOrders), onAction = {}) }
}
```

`Preview` comes from `org.jetbrains.compose.ui.tooling.preview.Preview` (or
`androidx.compose.ui.tooling.preview.Preview` in newer Compose Multiplatform versions; use
the one the project already uses). A preview cannot see `commonTest`, so build a small
state inline.

Design rules for `Content`: no hardcoded colors, dimensions or user-facing strings where
a token or resource exists; every state in the design is reachable from `UiState`;
interactive elements have content descriptions. Test tags are `<screen>_<element>` in
snake case and are listed in the plan. Only `XScreen` sees the ViewModel (UI-03).
