# Core building blocks (created once, in the foundation)

Everything here is used by every feature, so its shape is fixed by the approved
`_foundation` plan. These skeletons show the minimum the other layers rely on.

## `core:common`: `AppResult` and `AppError`

```kotlin
sealed interface AppResult<out T> {
    data class Success<T>(val data: T) : AppResult<T>
    data class Failure(val error: AppError) : AppResult<Nothing>
}

sealed interface AppError {
    enum class Network : AppError { NO_INTERNET, TIMEOUT, UNAUTHORIZED, NOT_FOUND, SERVER, SERIALIZATION, UNKNOWN }
    enum class Local : AppError { NOT_FOUND, DISK_FULL, UNKNOWN }
}

inline fun <T, R> AppResult<T>.map(transform: (T) -> R): AppResult<R> = when (this) {
    is AppResult.Success -> AppResult.Success(transform(data))
    is AppResult.Failure -> this
}

inline fun <T> AppResult<T>.onSuccess(action: (T) -> Unit): AppResult<T> {
    if (this is AppResult.Success) action(data)
    return this
}

inline fun <T> AppResult<T>.onFailure(action: (AppError) -> Unit): AppResult<T> {
    if (this is AppResult.Failure) action(error)
    return this
}

fun <T> AppResult<T>.asEmptyResult(): AppResult<Unit> = map { }
```

Also in `core:common`: a `DispatcherProvider` interface (`main`, `io`, `default`) with a
default implementation bound in Koin, so tests can pass a test dispatcher.

## `core:network`: `HttpClient` and `safeCall`

```kotlin
import kotlin.coroutines.cancellation.CancellationException

suspend inline fun <T> safeCall(block: () -> T): AppResult<T> =
    try {
        AppResult.Success(block())
    } catch (e: CancellationException) {
        throw e                                    // never swallow cancellation
    } catch (e: ClientRequestException) {
        AppResult.Failure(e.response.status.toNetworkError())
    } catch (e: ServerResponseException) {
        AppResult.Failure(AppError.Network.SERVER)
    } catch (e: SerializationException) {
        AppResult.Failure(AppError.Network.SERIALIZATION)
    } catch (e: Exception) {
        AppResult.Failure(e.toNetworkError())     // no connection, timeout, unknown
    }
```

`HttpClientFactory.create(engine)` configures `ContentNegotiation` (JSON with
`ignoreUnknownKeys = true`), `HttpTimeout`, default request (base URL), auth and logging.
The engine is platform-specific (OkHttp on Android, Darwin on iOS) and bound in a platform module.

`core:database` has the matching `safeDbCall`. These helpers are the only places that
catch exceptions; they are internal or top-level helpers, not public repository
functions, so ERR-01 holds.

## `core:ui`: `UiText` and `ObserveAsEvents`

```kotlin
sealed interface UiText {
    data class Dynamic(val value: String) : UiText
    class Resource(val id: StringResource, val args: Array<Any> = emptyArray()) : UiText

    @Composable
    fun asString(): String = when (this) {
        is Dynamic -> value
        is Resource -> stringResource(id, *args)
    }
}

fun AppError.toUiText(): UiText = when (this) {
    AppError.Network.NO_INTERNET -> UiText.Resource(Res.string.error_no_internet)
    // one line per case, generic texts from core resources
    else -> UiText.Resource(Res.string.error_unknown)
}
```

```kotlin
@Composable
fun <T> ObserveAsEvents(events: Flow<T>, key1: Any? = null, onEvent: (T) -> Unit) {
    val lifecycleOwner = LocalLifecycleOwner.current
    LaunchedEffect(lifecycleOwner.lifecycle, key1) {
        lifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
            withContext(Dispatchers.Main.immediate) {
                events.collect(onEvent)
            }
        }
    }
}
```

## `core:designsystem`

`AppTheme` (color schemes light and dark, typography, shapes, spacing tokens from the
design system mapping) and the generic `App*` components (`AppButton`, `AppTopBar`,
`AppCard`, skeletons). A component that knows a feature's domain stays in that feature.
