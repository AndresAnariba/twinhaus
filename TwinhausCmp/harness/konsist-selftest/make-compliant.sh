#!/usr/bin/env bash
# Usage: make-compliant.sh <output dir> <dir with a Gradle wrapper> [kotlin version]
# Builds a small Clean Architecture sample project that must pass every Konsist rule.
# The Gradle wrapper (gradlew + gradle/wrapper) is copied from the second argument,
# for example the app project the harness is installed in.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
F="$1"; WRAPPER="$(cd "$2" && pwd)"; KOTLIN="${3:-2.3.21}"
rm -rf "$F"; mkdir -p "$F/gradle"; cd "$F"
cp "$WRAPPER/gradlew" . ; [ -f "$WRAPPER/gradlew.bat" ] && cp "$WRAPPER/gradlew.bat" .
cp -r "$WRAPPER/gradle/wrapper" gradle/
cp -r "$HERE/../../konsist" .
rm -rf konsist/build
cat > settings.gradle.kts <<'EOF'
pluginManagement { repositories { gradlePluginPortal(); mavenCentral() } }
dependencyResolutionManagement { repositories { mavenCentral() } }
rootProject.name = "fixture"
include(":konsist")
EOF
cat > build.gradle.kts <<'EOF'
plugins { kotlin("jvm") version "KOTLIN_VERSION" apply false }
EOF
w() { mkdir -p "$(dirname "$1")"; cat > "$1"; }
N=com/example/app
w androidApp/build.gradle.kts <<'EOF'
plugins { id("com.android.application") }
dependencies { implementation(projects.shared) }
EOF
w shared/build.gradle.kts <<'EOF'
dependencies {
    implementation(projects.feature.orders)
    implementation(projects.core.data)
    implementation(projects.core.common)
}
EOF
w core/common/build.gradle.kts <<'EOF'
plugins { id("kmp.library") }
EOF
w core/domain/build.gradle.kts <<'EOF'
plugins { id("kmp.library") }
dependencies { implementation(projects.core.common) }
EOF
w core/database/build.gradle.kts <<'EOF'
plugins { id("kmp.library") }
dependencies { implementation(project(":core:common")) }
EOF
w core/data/build.gradle.kts <<'EOF'
plugins { id("kmp.library") }
dependencies { implementation(projects.core.domain); implementation(projects.core.database) }
EOF
w feature/orders/build.gradle.kts <<'EOF'
plugins { id("kmp.feature") }
dependencies { implementation(projects.core.domain); implementation(projects.core.database) }
EOF
w core/common/src/commonMain/kotlin/$N/core/common/AppResult.kt <<'EOF'
package com.example.app.core.common

sealed interface AppResult<out T> {
    data class Success<T>(val data: T) : AppResult<T>
    data class Failure(val error: AppError) : AppResult<Nothing>
}

sealed interface AppError {
    enum class Network : AppError { NO_INTERNET, UNKNOWN }
}
EOF
w core/database/src/commonMain/kotlin/$N/core/database/OrderEntity.kt <<'EOF'
package com.example.app.core.database

data class OrderEntity(val id: String, val title: String)

interface OrderDao {
    suspend fun all(): List<OrderEntity>
}
EOF
w core/database/src/androidHostTest/kotlin/$N/core/database/OrderDaoTest.kt <<'EOF'
package com.example.app.core.database

class OrderDaoTest
EOF
P=feature/orders/src/commonMain/kotlin/$N/feature/orders
w $P/domain/model/Order.kt <<'EOF'
package com.example.app.feature.orders.domain.model

data class Order(val id: String, val title: String)
EOF
w $P/domain/repository/OrderRepository.kt <<'EOF'
package com.example.app.feature.orders.domain.repository

import com.example.app.core.common.AppResult
import com.example.app.feature.orders.domain.model.Order
import kotlinx.coroutines.flow.Flow

interface OrderRepository {
    suspend fun getOrders(): AppResult<List<Order>>
    fun observeOrders(): Flow<List<Order>>
}
EOF
w $P/domain/usecase/GetOrdersUseCase.kt <<'EOF'
package com.example.app.feature.orders.domain.usecase

import com.example.app.core.common.AppResult
import com.example.app.feature.orders.domain.model.Order
import com.example.app.feature.orders.domain.repository.OrderRepository

class GetOrdersUseCase(private val repository: OrderRepository) {
    suspend operator fun invoke(): AppResult<List<Order>> = repository.getOrders()
}
EOF
w $P/data/remote/dto/OrderDto.kt <<'EOF'
package com.example.app.feature.orders.data.remote.dto

import kotlinx.serialization.Serializable

@Serializable
internal data class OrderDto(val orderId: String, val title: String? = null)
EOF
w $P/data/remote/OrderRemoteDataSource.kt <<'EOF'
package com.example.app.feature.orders.data.remote

import com.example.app.feature.orders.data.remote.dto.OrderDto

internal class OrderRemoteDataSource {
    suspend fun fetch(): List<OrderDto> = emptyList() // a real one calls the HttpClient, "https://x//y"
}
EOF
w $P/data/mapper/OrderMapper.kt <<'EOF'
package com.example.app.feature.orders.data.mapper

import com.example.app.core.database.OrderEntity
import com.example.app.feature.orders.data.remote.dto.OrderDto
import com.example.app.feature.orders.domain.model.Order

internal fun OrderDto.toDomain(): Order = Order(id = orderId, title = title.orEmpty())
internal fun OrderEntity.toDomain(): Order = Order(id = id, title = title)
internal fun Order.toEntity(): OrderEntity = OrderEntity(id = id, title = title)
EOF
w $P/data/repository/OrderRepositoryImpl.kt <<'EOF'
package com.example.app.feature.orders.data.repository

import com.example.app.core.common.AppResult
import com.example.app.core.database.OrderDao
import com.example.app.feature.orders.data.mapper.toDomain
import com.example.app.feature.orders.data.remote.OrderRemoteDataSource
import com.example.app.feature.orders.domain.model.Order
import com.example.app.feature.orders.domain.repository.OrderRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.emptyFlow

internal class OrderRepositoryImpl(
    private val remote: OrderRemoteDataSource,
    private val dao: OrderDao,
) : OrderRepository {
    override suspend fun getOrders(): AppResult<List<Order>> = AppResult.Success(remote.fetch().map { it.toDomain() })
    override fun observeOrders(): Flow<List<Order>> = emptyFlow()
}
EOF
w $P/presentation/model/OrderUi.kt <<'EOF'
package com.example.app.feature.orders.presentation.model

data class OrderUi(val id: String, val label: String)
EOF
w $P/presentation/model/OrderUiMapper.kt <<'EOF'
package com.example.app.feature.orders.presentation.model

import com.example.app.feature.orders.domain.model.Order

fun Order.toUi(): OrderUi = OrderUi(id = id, label = title.uppercase())
EOF
w $P/presentation/orders/OrdersUiState.kt <<'EOF'
package com.example.app.feature.orders.presentation.orders

import com.example.app.feature.orders.presentation.model.OrderUi

data class OrdersUiState(val isLoading: Boolean = false, val orders: List<OrderUi> = emptyList())
EOF
w $P/presentation/orders/OrdersAction.kt <<'EOF'
package com.example.app.feature.orders.presentation.orders

sealed interface OrdersAction {
    data object OnRefresh : OrdersAction
    data class OnOrderClick(val id: String) : OrdersAction
}
EOF
w $P/presentation/orders/OrdersEvent.kt <<'EOF'
package com.example.app.feature.orders.presentation.orders

sealed interface OrdersEvent {
    data class OpenOrder(val id: String) : OrdersEvent
}
EOF
w $P/presentation/orders/OrdersViewModel.kt <<'EOF'
package com.example.app.feature.orders.presentation.orders

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import com.example.app.feature.orders.domain.usecase.GetOrdersUseCase
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.receiveAsFlow

class OrdersViewModel(
    private val getOrders: GetOrdersUseCase,
    private val savedStateHandle: SavedStateHandle,
) : ViewModel() {
    private val _state = MutableStateFlow(OrdersUiState())
    val state = _state
    private val _events = Channel<OrdersEvent>(Channel.BUFFERED)
    val events = _events.receiveAsFlow()

    fun onAction(action: OrdersAction) {
        when (action) {
            OrdersAction.OnRefresh -> load()
            is OrdersAction.OnOrderClick -> Unit
        }
    }

    private fun load() = Unit

    protected override fun onCleared() = Unit
}
EOF
w $P/presentation/orders/OrdersScreen.kt <<'EOF'
package com.example.app.feature.orders.presentation.orders

import androidx.compose.runtime.Composable
import org.koin.compose.viewmodel.koinViewModel

@Composable
fun OrdersScreen(onOpenOrder: (String) -> Unit, viewModel: OrdersViewModel = koinViewModel()) {
    OrdersContent(state = OrdersUiState(), onAction = viewModel::onAction)
}
EOF
w $P/presentation/orders/OrdersContent.kt <<'EOF'
package com.example.app.feature.orders.presentation.orders

import androidx.compose.runtime.Composable

@Composable
fun OrdersContent(state: OrdersUiState, onAction: (OrdersAction) -> Unit) = Unit
EOF
w $P/navigation/OrdersNavigation.kt <<'EOF'
package com.example.app.feature.orders.navigation

import androidx.navigation.NavGraphBuilder
import kotlinx.serialization.Serializable

@Serializable data object OrdersRoute

@Serializable data class OrderDetailRoute(val orderId: String, val status: OrderStatus)

enum class OrderStatus { OPEN, CLOSED }

fun NavGraphBuilder.ordersGraph(onOpenOrder: (String) -> Unit) = Unit
EOF
w $P/di/OrdersModule.kt <<'EOF'
package com.example.app.feature.orders.di

import com.example.app.feature.orders.data.remote.OrderRemoteDataSource
import com.example.app.feature.orders.data.repository.OrderRepositoryImpl
import com.example.app.feature.orders.domain.repository.OrderRepository
import com.example.app.feature.orders.domain.usecase.GetOrdersUseCase
import com.example.app.feature.orders.presentation.orders.OrdersViewModel
import org.koin.core.module.dsl.factoryOf
import org.koin.core.module.dsl.singleOf
import org.koin.core.module.dsl.viewModelOf
import org.koin.dsl.bind
import org.koin.dsl.module

val ordersModule = module {
    singleOf(::OrderRemoteDataSource)
    singleOf(::OrderRepositoryImpl) bind OrderRepository::class
    factoryOf(::GetOrdersUseCase)
    viewModelOf(::OrdersViewModel)
}
EOF
T=feature/orders/src/commonTest/kotlin/$N/feature/orders
w $T/GetOrdersUseCaseTest.kt <<'EOF'
package com.example.app.feature.orders

class GetOrdersUseCaseTest
EOF
w $T/OrderRepositoryTest.kt <<'EOF'
package com.example.app.feature.orders

class OrderRepositoryTest
EOF
w $T/OrdersViewModelTest.kt <<'EOF'
package com.example.app.feature.orders

class OrdersViewModelTest
EOF
w shared/src/commonMain/kotlin/$N/app/App.kt <<'EOF'
package com.example.app.app

import androidx.navigation.NavHostController
import com.example.app.feature.orders.navigation.ordersGraph

fun appNavHost(navController: NavHostController) {
    ordersGraph(onOpenOrder = { })
}
EOF
w shared/src/commonMain/kotlin/$N/app/di/KoinInit.kt <<'EOF'
package com.example.app.app.di

import com.example.app.feature.orders.di.ordersModule

fun initKoin() = listOf(ordersModule)
EOF
sed -i "s/KOTLIN_VERSION/$KOTLIN/" build.gradle.kts
# A screen scaffolded by scripts/new-screen.sh must pass the rules as generated.
bash "$HERE/../../scripts/new-screen.sh" orders OrderList com.example.app >/dev/null
echo "fixture ready: $(find . -name '*.kt' -path '*src/*' ! -path './konsist/*' | wc -l) source files"
