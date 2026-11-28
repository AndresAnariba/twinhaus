#!/usr/bin/env bash
# Usage: scripts/verify.sh quick
#        scripts/verify.sh task <feature name | core/<name> | shared> [test filter]
#        scripts/verify.sh full
#        scripts/verify.sh visual <feature name>
# Prints filtered output only. Task names come from harness/verify.conf.
# Every result is also appended to the active unit's evidence.log (see scripts/progress.sh).
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
. "$SCRIPT_DIR/lib.sh"

MODE="${1:-quick}"
ARG="${2:-}"
FILTER="${3:-}"

COMPILE_ANDROID="$(conf COMPILE_ANDROID compileDebugKotlinAndroid)"
COMPILE_IOS="$(conf COMPILE_IOS compileKotlinIosSimulatorArm64)"
UNIT_TESTS="$(conf UNIT_TESTS testDebugUnitTest)"
MODULE_TESTS="$(conf MODULE_TESTS testDebugUnitTest)"
IOS_TESTS="$(conf IOS_TESTS iosSimulatorArm64Test)"
FORMAT="$(conf FORMAT ktlintFormat)"
LINT="$(conf LINT "ktlintCheck detekt")"
COVERAGE="$(conf COVERAGE koverXmlReport)"
SCREENSHOT_RECORD="$(conf SCREENSHOT_RECORD recordRoborazziDebug)"
SCREENSHOT_VERIFY="$(conf SCREENSHOT_VERIFY verifyRoborazziDebug)"
KONSIST=":konsist:test"

LOG="$(mktemp)"
trap 'rm -f "$LOG"' EXIT

filter() {
  # Keep only compiler errors, failed tests and rule violations; deduplicate; cap the output
  grep -E "^e: |FAILED|AssertionError|Konsist|violat|Rule|error:|[A-Z]{2,3}-[0-9]{2}" "$LOG" \
    | sed -E 's#file://##' | awk '!seen[$0]++' | head -n 40
}

run() {
  local name="$1"; shift
  if ./gradlew "$@" --console=plain -q >"$LOG" 2>&1; then
    echo "PASS $name"
    evidence "PASS $name: ./gradlew $*"
  else
    echo "FAIL $name"; filter
    evidence "FAIL $name: ./gradlew $*"
    filter | sed 's/^/    /' | while IFS= read -r l; do evidence "$l"; done
    exit 1
  fi
}

konsist() {
  # Every architecture rule (docs/architecture.md, section 12) is a Konsist test, build-file
  # rules included. The rules pass on an empty project, so this runs from the first commit.
  if ./gradlew "$KONSIST" --console=plain -q >"$LOG" 2>&1; then
    echo "PASS konsist"; evidence "PASS konsist: ./gradlew $KONSIST"
  else
    echo "FAIL konsist"
    # The assertion message starts with "<RULE-ID> violated" and lists one "  - " line per violation.
    grep -E "violated \(docs/architecture|^\s+- |^e: |FAILED" "$LOG" | sed -E 's#file://##' | awk '!seen[$0]++' | head -n 40
    evidence "FAIL konsist: ./gradlew $KONSIST"
    grep -E "violated \(docs/architecture|^\s+- " "$LOG" | head -n 40 | while IFS= read -r l; do evidence "    $l"; done
    exit 1
  fi
}

format() {
  # Formatting is applied, not reported, so agents never spend tokens on style issues
  ./gradlew $FORMAT --console=plain -q >/dev/null 2>&1 || true
}

coverage() {
  # Coverage is reported, never a gate
  if ./gradlew $COVERAGE --console=plain -q >"$LOG" 2>&1; then
    echo "INFO coverage report written ($COVERAGE)"; evidence "INFO coverage: ./gradlew $COVERAGE"
  else
    echo "INFO coverage not available ($COVERAGE failed)"; evidence "INFO coverage failed: ./gradlew $COVERAGE"
  fi
}

case "$MODE" in
  quick)
    run compile $COMPILE_ANDROID
    konsist
    ;;
  task)
    if [ -z "$ARG" ]; then echo "usage: scripts/verify.sh task <feature name | module> [test filter]"; exit 2; fi
    format
    run compile $COMPILE_ANDROID
    konsist
    path="$(gradle_path "$ARG")"
    # MODULE_TESTS may list several tasks (e.g. "jvmTest testAndroidHostTest"): prefix each.
    tasks=""
    for t in $MODULE_TESTS; do tasks="$tasks $path:$t"; done
    # shellcheck disable=SC2086
    if [ -n "$FILTER" ]; then run "tests $path" $tasks --tests "$FILTER"; else run "tests $path" $tasks; fi
    ;;
  full)
    format
    run compile $COMPILE_ANDROID
    if [ "$(uname)" = "Darwin" ]; then run compile-ios "$COMPILE_IOS"; fi
    konsist
    run lint $LINT
    run tests $UNIT_TESTS
    if [ "$(uname)" = "Darwin" ]; then run ios-tests $IOS_TESTS; fi
    run screenshots $SCREENSHOT_VERIFY
    coverage
    ;;
  visual)
    if [ -z "$ARG" ]; then echo "usage: scripts/verify.sh visual <feature name>"; exit 2; fi
    CFG="delivery/Phase_2_Design/$ARG.visual.json"
    if [ ! -f "$CFG" ]; then echo "FAIL visual: missing $CFG"; exit 1; fi
    mkdir -p build/visual/actual
    run record $SCREENSHOT_RECORD
    PY="$(harness_python)" || { echo "FAIL visual: no working Python (scripts/doctor.sh)"; exit 1; }
    if "$PY" "$SCRIPT_DIR/visual-diff.py" "$CFG" >"$LOG" 2>&1; then status=0; else status=1; fi
    cat "$LOG"
    while IFS= read -r l; do evidence "visual $l"; done < "$LOG"
    exit $status
    ;;
  *)
    echo "unknown mode: $MODE (use quick|task|full|visual)"; exit 2
    ;;
esac
