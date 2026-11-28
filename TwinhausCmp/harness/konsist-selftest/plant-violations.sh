#!/usr/bin/env bash
# Usage: plant-violations.sh <compliant sample dir>
# Adds a feature "cart" (and a few other files) that break every rule at least once.
set -e
cd "$1"
w() { mkdir -p "$(dirname "$1")"; cat > "$1"; }
N=com/example/app
# MOD-01, MOD-02 (feature -> shared), MOD-04 (core:data), MOD-05 (no plugin)
w feature/cart/build.gradle.kts <<'EOF'
dependencies {
    implementation(projects.feature.orders)
    implementation(project(":shared"))
    implementation(projects.core.data)
}
EOF
# MOD-02: androidApp depends on more than shared
w androidApp/build.gradle.kts <<'EOF'
dependencies { implementation(projects.shared); implementation(projects.core.common) }
EOF
# MOD-03: core:domain depends on core:data; unknown core module
w core/domain/build.gradle.kts <<'EOF'
dependencies { implementation(projects.core.common); implementation(projects.core.data) }
EOF
w core/foo/build.gradle.kts <<'EOF'
plugins { id("kmp.library") }
EOF
P=feature/cart/src/commonMain/kotlin/$N/feature/cart
# MOD-01 (import), LAY-01 (domain imports data), LAY-02 (domain imports Compose), DI-03 (domain imports Koin)
# MDL-04 (@Serializable domain model), MDL-01 (Dto in domain)
w $P/domain/model/Cart.kt <<'EOF'
package com.example.app.feature.cart.domain.model

import androidx.compose.runtime.Composable
import com.example.app.feature.cart.data.remote.dto.CartDto
import com.example.app.feature.orders.domain.model.Order
import kotlinx.serialization.Serializable
import org.koin.core.component.KoinComponent

@Serializable
data class Cart(val id: String, val orders: List<Order>)

data class CartLineDto(val id: String)
EOF
# MDL-05: Ui model in domain
w $P/domain/model/CartUi.kt <<'EOF'
package com.example.app.feature.cart.domain.model

data class CartSummaryUi(val label: String)
EOF
# REP-01: repository interface outside domain.repository; ERR-02: no AppResult
w $P/data/CartRepository.kt <<'EOF'
package com.example.app.feature.cart.data

import com.example.app.feature.cart.domain.model.Cart

internal interface CartRepository {
    suspend fun getCart(): List<Cart>
}
EOF
# REP-02 (public, not implementing), VIS-01, VIS-02, ERR-01 (throw), MDL-06 (toDomain outside Mapper), LAY-04, MDL-02
w $P/data/repository/CartRepositoryImpl.kt <<'EOF'
package com.example.app.feature.cart.data.repository

import com.example.app.feature.cart.data.remote.dto.CartDto
import com.example.app.feature.cart.domain.model.Cart
import com.example.app.feature.cart.presentation.cart.CartUiState

class CartRepositoryImpl {
    fun load(): Cart = throw IllegalStateException("boom")
}

internal fun CartDto.toDomain(): Cart = Cart(id = id, orders = emptyList())

internal data class CartEntity(val id: String)
EOF
w $P/data/remote/dto/CartDto.kt <<'EOF'
package com.example.app.feature.cart.data.remote.dto

internal data class CartDto(val id: String)
EOF
# MDL-06: toUi in data
w $P/data/mapper/CartUiMapper.kt <<'EOF'
package com.example.app.feature.cart.data.mapper

import com.example.app.feature.cart.domain.model.Cart

internal fun Cart.toUi(): String = id
EOF
# UC-01 (wrong package), UC-02 (extra public fun), UC-03 (takes Impl), ERR-01 (throw)
w $P/domain/CheckoutUseCase.kt <<'EOF'
package com.example.app.feature.cart.domain

import com.example.app.core.common.AppResult
import com.example.app.feature.cart.data.repository.CartRepositoryImpl

class CheckoutUseCase(private val impl: CartRepositoryImpl) {
    operator fun invoke(): AppResult<Unit> = throw IllegalStateException()
    fun helper(): Int = 1
}
EOF
# VM-01..05, LAY-03, MDL-03, NAV-04
w $P/presentation/cart/CartViewModel.kt <<'EOF'
package com.example.app.feature.cart.presentation.cart

import androidx.navigation.NavController
import com.example.app.feature.cart.data.remote.dto.CartDto
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import org.koin.core.component.KoinComponent

class CartViewModel(private val repository: CartRepository) {
    val _state = MutableStateFlow(0)
    private val _events = MutableSharedFlow<Int>()
    fun load() = Unit
    fun onAction(action: CartAction) = Unit
    private var last: CartDto? = null
}
EOF
# UI-01: Screen without UiState sibling
w $P/presentation/cart/CartScreen.kt <<'EOF'
package com.example.app.feature.cart.presentation.cart

fun CartScreen() = Unit
EOF
# UI-02: Action as sealed class
w $P/presentation/cart/CartAction.kt <<'EOF'
package com.example.app.feature.cart.presentation.cart

sealed class CartAction {
    data object OnPay : CartAction()
}
EOF
# UI-03: Content takes a ViewModel; GEN-01 wildcard; GEN-02 suppress; GEN-03 GlobalScope
w $P/presentation/cart/CartContent.kt <<'EOF'
@file:Suppress("konsist.VM-02")
package com.example.app.feature.cart.presentation.cart

import androidx.compose.runtime.*
import kotlinx.coroutines.GlobalScope

@Composable
fun CartContent(viewModel: CartViewModel) {
    GlobalScope
}
EOF
# NAV-01 (not serializable, wrong package), NAV-02 (Ui payload)
w $P/presentation/cart/CartRoute.kt <<'EOF'
package com.example.app.feature.cart.presentation.cart

data class CartRoute(val summary: CartSummaryUi)
EOF
# NAV-03: graph not called
w $P/navigation/CartNavigation.kt <<'EOF'
package com.example.app.feature.cart.navigation

import androidx.navigation.NavGraphBuilder

fun NavGraphBuilder.cartGraph() = Unit
EOF
# DI-01 (not in initKoin), DI-02 (repository bound with factoryOf)
w $P/di/CartModule.kt <<'EOF'
package com.example.app.feature.cart.di

import com.example.app.feature.cart.data.repository.CartRepositoryImpl
import org.koin.core.module.dsl.factoryOf
import org.koin.dsl.module

val cartModule = module {
    factoryOf(::CartRepositoryImpl)
}
EOF
# TST-02: fake repository in tests
w feature/cart/src/commonTest/kotlin/$N/feature/cart/FakeCartRepository.kt <<'EOF'
package com.example.app.feature.cart

class FakeCartRepository : CartRepository
EOF
# TST-03: DAO without test
w core/database/src/commonMain/kotlin/$N/core/database/CartDao.kt <<'EOF'
package com.example.app.core.database

interface CartDao
EOF
echo planted
