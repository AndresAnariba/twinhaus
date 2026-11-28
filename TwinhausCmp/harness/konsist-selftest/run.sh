#!/usr/bin/env bash
# Usage: harness/konsist-selftest/run.sh <dir with a Gradle wrapper> [kotlin version]
# Self-test of the Konsist rules, run after changing anything in konsist/:
#  1. builds a compliant sample project (one feature, shared, core modules) and expects
#     every rule to pass, so no rule reports a false positive on correct code;
#  2. plants at least one violation of every rule and expects every rule to fail.
# Needs network on the first run (Kotlin Gradle plugin, Konsist, JUnit) and a working Python.
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
WRAPPER="${1:?usage: run.sh <dir with a Gradle wrapper> [kotlin version]}"
KOTLIN="${2:-2.3.21}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
PY="$(. "$HERE/../../scripts/lib.sh" && harness_python)" || { echo "FAIL no working Python"; exit 1; }

# results <sample dir>: prints "<RULE-ID> PASS|FAIL" per test case
results() {
  "$PY" - "$1/konsist/build/test-results/test" <<'EOF'
import glob, sys, xml.etree.ElementTree as ET
for f in sorted(glob.glob(sys.argv[1] + "/*.xml")):
    for tc in ET.parse(f).getroot().iter("testcase"):
        print(tc.get("name").split()[0], "FAIL" if tc.find("failure") is not None else "PASS")
EOF
}

run_rules() { (cd "$1" && ./gradlew :konsist:test --console=plain -q >"$1/gradle.log" 2>&1) || true; }

status=0
bash "$HERE/make-compliant.sh" "$WORK/good" "$WRAPPER" "$KOTLIN" >/dev/null || { echo "FAIL could not build the sample"; exit 1; }
cp -r "$WORK/good" "$WORK/bad"
bash "$HERE/plant-violations.sh" "$WORK/bad" >/dev/null

run_rules "$WORK/good"
good="$(results "$WORK/good")"
if [ -z "$good" ]; then echo "FAIL no test results; see the Gradle output:"; tail -n 30 "$WORK/good/gradle.log"; exit 1; fi
false_positives="$(printf '%s\n' "$good" | awk '$2 == "FAIL" { print $1 }' | sort -u | tr '\n' ' ')"
if [ -n "$false_positives" ]; then echo "FAIL false positives on the compliant sample: $false_positives"; status=1
else echo "PASS compliant sample: $(printf '%s\n' "$good" | wc -l | tr -d ' ') rules pass"; fi

run_rules "$WORK/bad"
bad="$(results "$WORK/bad")"
missed="$(printf '%s\n' "$bad" | awk '$2 == "PASS" { print $1 }' | sort -u | tr '\n' ' ')"
if [ -n "$missed" ]; then echo "FAIL planted violations not caught by: $missed"; status=1
else echo "PASS planted violations: every rule fails"; fi

exit $status
