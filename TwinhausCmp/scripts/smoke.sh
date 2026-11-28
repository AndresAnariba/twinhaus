#!/usr/bin/env bash
# End-to-end smoke test helpers (Android CLI, and Xcode on macOS).
# Usage: scripts/smoke.sh start              build the smoke APK, start the emulator if
#                                            no device is connected, install and launch
#        scripts/smoke.sh capture <step>     save screenshot + layout tree as evidence
#        scripts/smoke.sh ios                macOS only: build, install, launch, screenshot
# The steps in between (tap, type, scroll) are done by the agent with `android input`,
# using selectors from the plan's End-to-end check table.
# Evidence goes to delivery/Phase_4_Build/<active unit>/smoke/.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
. "$SCRIPT_DIR/lib.sh"

UNIT="$(active_unit)"
DIR="${DELIVERY_DIR:-delivery}/Phase_4_Build/${UNIT:-no-unit}/smoke"
mkdir -p "$DIR"

need() { command -v "$1" >/dev/null 2>&1 || { echo "FAIL smoke: '$1' not found (run scripts/doctor.sh)"; exit 1; }; }

case "${1:-}" in
  start)
    need android
    APK_TASK="$(conf SMOKE_APK_TASK ":androidApp:assembleDebug")"
    APK="$(conf SMOKE_APK_PATH "androidApp/build/outputs/apk/debug/androidApp-debug.apk")"
    AVD="$(conf SMOKE_AVD "")"
    if ! ./gradlew "$APK_TASK" --console=plain -q >/dev/null 2>&1; then
      echo "FAIL smoke build: ./gradlew $APK_TASK"; evidence "FAIL smoke build: ./gradlew $APK_TASK"; exit 1
    fi
    [ -f "$APK" ] || { echo "FAIL smoke: APK not found at $APK (check SMOKE_APK_PATH)"; exit 1; }
    if ! adb devices 2>/dev/null | grep -qE '\sdevice$'; then
      [ -n "$AVD" ] || { echo "FAIL smoke: no device connected and SMOKE_AVD not set"; exit 1; }
      android emulator start "$AVD" >/dev/null 2>&1 || { echo "FAIL smoke: could not start emulator $AVD"; exit 1; }
    fi
    if android run --apks="$APK" >"$DIR/run.log" 2>&1; then
      echo "PASS smoke start: $APK"; evidence "PASS smoke start: android run --apks=$APK"
    else
      echo "FAIL smoke start: android run failed (see $DIR/run.log)"; evidence "FAIL smoke start: android run --apks=$APK"; exit 1
    fi
    ;;
  capture)
    need android
    STEP="${2:?usage: scripts/smoke.sh capture <step>}"
    if android screen capture --output="$DIR/$STEP.png" >/dev/null 2>&1 \
       && android layout --pretty --output="$DIR/$STEP.layout.json" >/dev/null 2>&1; then
      echo "PASS capture $STEP: $DIR/$STEP.png, $DIR/$STEP.layout.json"
      evidence "CAPTURE smoke $STEP: $DIR/$STEP.png $DIR/$STEP.layout.json"
    else
      echo "FAIL capture $STEP"; evidence "FAIL capture smoke $STEP"; exit 1
    fi
    ;;
  ios)
    if [ "$(uname)" != "Darwin" ]; then echo "SKIP ios smoke (macOS only)"; exit 0; fi
    need xcodebuild; need xcrun
    PROJECT="$(conf IOS_PROJECT iosApp/iosApp.xcodeproj)"
    SCHEME="$(conf IOS_SCHEME iosApp)"
    SIM="$(conf IOS_SIMULATOR "iPhone 16")"
    BUNDLE="$(conf IOS_BUNDLE_ID "")"
    DERIVED="build/ios-smoke"
    if ! xcodebuild -project "$PROJECT" -scheme "$SCHEME" -sdk iphonesimulator \
         -destination "platform=iOS Simulator,name=$SIM" -derivedDataPath "$DERIVED" build >"$DIR/ios-build.log" 2>&1; then
      echo "FAIL ios build (see $DIR/ios-build.log)"; evidence "FAIL ios smoke build"; exit 1
    fi
    APP=$(find "$DERIVED/Build/Products" -maxdepth 2 -name '*.app' -path '*iphonesimulator*' | head -n 1)
    [ -n "$APP" ] || { echo "FAIL ios: no .app built"; exit 1; }
    xcrun simctl boot "$SIM" >/dev/null 2>&1 || true
    xcrun simctl install booted "$APP" && xcrun simctl launch booted "$BUNDLE" >/dev/null \
      || { echo "FAIL ios install or launch"; evidence "FAIL ios smoke launch"; exit 1; }
    sleep 5
    xcrun simctl io booted screenshot "$DIR/ios-launch.png" >/dev/null 2>&1
    echo "PASS ios smoke: $DIR/ios-launch.png"; evidence "PASS ios smoke: $DIR/ios-launch.png"
    ;;
  *)
    echo "usage: scripts/smoke.sh start | capture <step> | ios"; exit 2
    ;;
esac
