#!/usr/bin/env bash
# Usage: scripts/doctor.sh
# Checks the tools and settings the harness needs. FAIL = a phase will not work,
# WARN = one step will be skipped or degraded. Exit 1 if anything FAILs.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
. "$SCRIPT_DIR/lib.sh"

fails=0
ok()   { echo "OK   $1"; }
warn() { echo "WARN $1"; }
bad()  { echo "FAIL $1"; fails=$((fails + 1)); }
has()  { command -v "$1" >/dev/null 2>&1; }

has git && ok "git" || bad "git not found"
has java && ok "java ($(java -version 2>&1 | head -n 1))" || bad "java not found (Gradle needs a JDK 17+)"
[ -x ./gradlew ] && ok "gradlew" || warn "no ./gradlew in this folder (run from the project root)"
if py="$(harness_python)"; then
  ok "python ($py)"
  "$py" -c 'import PIL, numpy' 2>/dev/null && ok "python: pillow, numpy" || warn "pip install pillow numpy (needed for the pixel check)"
else
  bad "no working Python 3 (the hooks, design export and visual diff need it; on Windows python3 may be the Store stub)"
fi
has openspec && ok "openspec $(openspec --version 2>/dev/null)" || bad "openspec CLI not found (phase 1)"
[ -d delivery/Phase_1_Spec/openspec ] && ok "openspec initialised" || warn "openspec not initialised in delivery/Phase_1_Spec (README setup step)"
if has android; then
  ok "android CLI $(android -V 2>/dev/null | tail -n 1)"
  if android studio check 2>/dev/null | grep -q 'READY'; then ok "Android Studio connected"; else warn "Android Studio not connected (previews and symbol lookups fall back to the CLI)"; fi
else
  warn "android CLI not found (smoke test, previews, docs lookups unavailable)"
fi
has adb && ok "adb" || warn "adb not found on PATH (smoke test needs a device or emulator)"
design_dir="$(conf DESIGN_DIR claude-design)"
[ -d "$design_dir/design" ] && ok "design folder $design_dir/" || warn "no $design_dir/design (phase 2 and the visual check need the claude-design folder; set DESIGN_DIR)"
[ -n "$(conf DESIGN_RENDER "")" ] && ok "DESIGN_RENDER set" || warn "DESIGN_RENDER not set in $HARNESS_CONF (reference images cannot be rendered)"
[ -f PROJECT.md ] && ok "PROJECT.md" || warn "PROJECT.md missing (agents start without project context; copy it from the harness)"
[ -f "$HARNESS_CONF" ] && ok "$HARNESS_CONF" || warn "$HARNESS_CONF missing (created by the foundation's first task; defaults used)"
if [ "$(uname)" = "Darwin" ]; then
  has xcodebuild && ok "xcodebuild" || warn "xcodebuild not found (iOS checks skipped)"
fi

if [ "$fails" -gt 0 ]; then echo "doctor: $fails problem(s)"; exit 1; fi
echo "doctor: ready"
