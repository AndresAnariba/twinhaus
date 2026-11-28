#!/usr/bin/env bash
# Usage: scripts/new-screen.sh <feature name> <ScreenName> <namespace> [screen package]
# Example: scripts/new-screen.sh orders OrderList com.example.app
#          scripts/new-screen.sh orders OrderDetail com.example.app orderdetail
# The feature module lives in feature/<feature name>/ (Gradle path :feature:<feature name>).
# Scaffolds the presentation files of one screen following docs/architecture.md (sections
# 05 to 07) in <namespace>.feature.<feature>.presentation.<screen package>: UiState, Action,
# Event, ViewModel, Screen, the stateless Content with its preview, the ViewModel test and
# the shared test fixtures. Existing files are never overwritten. It does not edit the
# graph function, AppNavHost or Koin; it prints the checklist lines still to do.
set -euo pipefail

if [ "$#" -lt 3 ]; then
  echo "usage: scripts/new-screen.sh <feature name> <ScreenName> <namespace> [screen package]" >&2
  exit 2
fi
FEATURE="$1"; X="$2"; NS="$3"
SUB="${4:-$(printf '%s' "$X" | tr '[:upper:]' '[:lower:]')}"
MOD="feature/$FEATURE"
[ -d "$MOD" ] || { echo "feature module not found: $MOD" >&2; exit 1; }
case "$X" in [A-Z]*) ;; *) echo "ScreenName must start with an uppercase letter: $X" >&2; exit 2 ;; esac

FPKG="$NS.feature.$FEATURE"
PKG="$FPKG.presentation.$SUB"
DIR="$MOD/src/commonMain/kotlin/$(echo "$PKG" | tr '.' '/')"
TDIR="$MOD/src/commonTest/kotlin/$(echo "$PKG" | tr '.' '/')"
mkdir -p "$DIR/components" "$TDIR"
LOWER="$(printf '%s' "${X:0:1}" | tr '[:upper:]' '[:lower:]')${X:1}"

write() { # <path>: content on stdin, never overwrites
  if [ -e "$1" ]; then echo "exists  $1"; cat >/dev/null; else cat > "$1"; echo "created $1"; fi
}

write "$DIR/${X}UiState.kt" <<EOF
package $PKG

import $NS.core.ui.UiText

// The state shape is the plan's choice (architecture section 06): fields like these, or a
// sealed interface when the screen has truly exclusive states.
data class ${X}UiState(
    val isLoading: Boolean = true,
    val error: UiText? = null,
)
EOF

write "$DIR/${X}Action.kt" <<EOF
package $PKG

// Named after what the user did: OnRefresh, OnItemClick, OnDeleteConfirm.
sealed interface ${X}Action {
    data object OnRefresh : ${X}Action
}
EOF

write "$DIR/${X}Event.kt" <<EOF
package $PKG

import $NS.core.ui.UiText

// One-shot things the screen does once: navigate, show a message.
sealed interface ${X}Event {
    data class ShowMessage(val message: UiText) : ${X}Event
}
EOF

write "$DIR/${X}ViewModel.kt" <<EOF
package $PKG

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

// Takes use cases only (VM-04): add them to the constructor from the plan's contracts.
class ${X}ViewModel : ViewModel() {

    private val _state = MutableStateFlow(${X}UiState())
    val state: StateFlow<${X}UiState> = _state
        .onStart { load() }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), ${X}UiState())

    private val _events = Channel<${X}Event>(Channel.BUFFERED)
    val events: Flow<${X}Event> = _events.receiveAsFlow()

    fun onAction(action: ${X}Action) {
        when (action) {
            ${X}Action.OnRefresh -> load()
        }
    }

    private fun load() {
        viewModelScope.launch {
            _state.update { it.copy(isLoading = true, error = null) }
            // Call the use case, map the domain result with toUi(), update _state.
            _state.update { it.copy(isLoading = false) }
        }
    }
}
EOF

write "$DIR/${X}Content.kt" <<EOF
package $PKG

import androidx.compose.runtime.Composable

// Stateless: rendered by ${X}Screen, by ${X}ContentTest (UI test) and by ${X}ScreenshotTest
// with fixed states from ${X}Fixtures. Every element a test or the smoke check selects gets
// Modifier.testTag("${LOWER}_<element>"). Sub-composables go to the components/ package.
@Composable
fun ${X}Content(
    state: ${X}UiState,
    onAction: (${X}Action) -> Unit,
) {
    // Draw every state the design shows (loading, empty, error, content) from state.
}

// Add a private @Preview ${X}ContentPreview here with a small inline state
// (use the Preview annotation the project already uses).
EOF

write "$DIR/${X}Screen.kt" <<EOF
package $PKG

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import $NS.core.ui.ObserveAsEvents
import org.koin.compose.viewmodel.koinViewModel

// One lambda parameter per outcome that leaves the screen (onBack, onOpenX), passed in by
// the feature's graph function.
@Composable
fun ${X}Screen(
    viewModel: ${X}ViewModel = koinViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    ObserveAsEvents(viewModel.events) { event ->
        when (event) {
            is ${X}Event.ShowMessage -> Unit
        }
    }

    ${X}Content(state = state, onAction = viewModel::onAction)
}
EOF

write "$TDIR/${X}ViewModelTest.kt" <<EOF
package $PKG

class ${X}ViewModelTest {
    // One test per Action branch, building the ViewModel with real use cases over Mokkery
    // repository mocks. Name each test after the scenario it covers: fun R_1_1_...().
}
EOF

write "$TDIR/${X}Fixtures.kt" <<EOF
package $PKG

// Fixed test data shared by ${X}ViewModelTest, ${X}ContentTest and ${X}ScreenshotTest:
// one UiState per design state. Values match the design board where it has fixed data.
object ${X}Fixtures {
    val loading = ${X}UiState(isLoading = true)
}
EOF

cat <<EOF

New-screen checklist (docs/architecture.md, section 07) still to do:
  1. $MOD/.../navigation/   add the route:     @Serializable data object ${X}Route
  2. the same file             register it:       composable<${X}Route> { ${X}Screen(...) } in ${FEATURE}Graph(...)
  3. ${FEATURE}Graph(...)          add one lambda parameter per outcome of this screen
  4. shared AppNavHost     call ${FEATURE}Graph(...) with those lambdas implemented
  5. $MOD/.../di/           bind:              viewModelOf(::${X}ViewModel)
EOF
