#!/usr/bin/env bash
# Shared helpers for the harness scripts. Source it: . "$(dirname "$0")/lib.sh"

HARNESS_CONF="harness/verify.conf"
HARNESS_CONF_DEFAULT="harness/verify.conf.example"

# conf KEY DEFAULT: reads KEY="value" from harness/verify.conf (or the example file).
# The file is parsed, never executed.
conf() {
  local key="$1" default="${2:-}" file value
  for file in "$HARNESS_CONF" "$HARNESS_CONF_DEFAULT"; do
    [ -f "$file" ] || continue
    value=$(grep -E "^${key}=" "$file" | tail -n 1 | sed -E "s/^${key}=//; s/^\"(.*)\"$/\1/")
    if [ -n "$value" ]; then echo "$value"; return 0; fi
  done
  echo "$default"
}

# The first Python that actually runs. On Windows `python3` is often the Microsoft Store
# stub, which exists on PATH but cannot execute; `command -v` alone would pick it.
harness_python() {
  local c
  for c in python3 python py; do
    command -v "$c" >/dev/null 2>&1 && "$c" -c 'import sys' >/dev/null 2>&1 && { echo "$c"; return 0; }
  done
  return 1
}

# hook_field <python expression on the parsed JSON `d`>: reads a Claude Code hook payload
# from stdin. Prints the value, or nothing; exit 3 when no working Python exists.
hook_field() {
  local py
  py="$(harness_python)" || return 3
  "$py" -c 'import json,sys
try:
    d = json.load(sys.stdin)
    v = eval(sys.argv[1], {}, {"d": d})
    print("" if v is None else v)
except Exception:
    print("")' "$1" 2>/dev/null
}

# The unit currently being built; written by scripts/progress.sh.
active_unit() {
  local f="${DELIVERY_DIR:-delivery}/Phase_4_Build/.active_unit"
  [ -f "$f" ] && head -n 1 "$f"
}

# evidence LINE...: appends to the active unit's evidence.log (no-op without an active unit).
evidence() {
  local unit dir sha
  unit=$(active_unit)
  [ -n "$unit" ] || return 0
  dir="${DELIVERY_DIR:-delivery}/Phase_4_Build/$unit"
  mkdir -p "$dir"
  sha=$(git rev-parse --short HEAD 2>/dev/null || echo "no-git")
  if [ -n "$(git status --porcelain 2>/dev/null | grep -E '\.(kt|kts)$')" ]; then sha="$sha+dirty"; fi
  printf '%s %s %s\n' "$(date '+%Y-%m-%dT%H:%M:%S')" "$sha" "$*" >> "$dir/evidence.log"
}

# Feature names: folders feature/<name>/ with a build file (Gradle path :feature:<name>).
feature_names() {
  local b
  for b in feature/*/build.gradle.kts; do
    [ -f "$b" ] || continue
    b="${b#feature/}"; echo "${b%%/*}"
  done
}

# Module folders that hold app code: every feature and core module.
lib_dirs() {
  local f b
  for f in $(feature_names); do echo "feature/$f"; done
  for b in core/*/build.gradle.kts; do [ -f "$b" ] && dirname "$b"; done
}

# Gradle path for a feature name, core/<name>, or a top-level module name.
gradle_path() {
  case "$1" in
    core/*|core:*) echo ":core:${1#core?}" ;;
    *) if [ -f "feature/$1/build.gradle.kts" ]; then echo ":feature:$1"; else echo ":$1"; fi ;;
  esac
}
