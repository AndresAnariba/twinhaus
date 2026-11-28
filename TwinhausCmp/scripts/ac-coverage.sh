#!/usr/bin/env bash
# Usage: scripts/ac-coverage.sh <feature>
# Checks that every scenario id (R-<n>.<m>) of the approved OpenSpec spec of a feature is
# mentioned in at least one *Test.kt file that belongs to that spec.
# Test files may write the id as R-3.1, R_3_1 or "R 3 1", in a test name or a comment.
# A scenario heading containing "(manual)" is skipped.
#
# Which test files belong to a spec:
# - Default: those of the feature module, feature/<feature>/src/...
# - A project where several specs share a module (or a spec has no module of its own) lists
#   them in harness/spec-tests.conf, one line per spec:
#       <spec> = <pattern> [<pattern> ...]
#   Each pattern is matched against the path of a *Test.kt file from the project root, with
#   `*` matching any characters including `/` (find -path); a pattern starts with a folder
#   path without `*` (the search starts there), for example
#       order-history = feature/orders/src/*/orderhistory/* feature/orders/src/*/domain/usecase/*OrderHistory*
#   Scenario ids are only unique within a spec, so two specs must not claim the same file.
#   A spec with a line there uses only its patterns; lines starting with # are comments.
set -uo pipefail

FEATURE="${1:?usage: scripts/ac-coverage.sh <feature>}"
ROOT="${OPENSPEC_ROOT:-delivery/Phase_1_Spec}"
SPEC="$ROOT/openspec/specs/$FEATURE/spec.md"
[ -f "$SPEC" ] || { echo "FAIL ac-coverage: $SPEC not found (is the spec approved and archived?)"; exit 1; }

ids=$(grep -E '^#### Scenario:' "$SPEC" | grep -v '(manual)' | grep -oE 'R-[0-9]+\.[0-9]+' | sort -u)
if [ -z "$ids" ]; then
  echo "FAIL ac-coverage: no scenario ids (R-<n>.<m>) in $SPEC"; exit 1
fi

MAP="${SPEC_TESTS_CONF:-harness/spec-tests.conf}"

# Prints the patterns of one spec ($2 = "==") or of all other specs ($2 = "!=").
map_patterns() {
  [ -f "$MAP" ] || return 0
  grep -vE '^[[:space:]]*(#|$)' "$MAP" | tr -d '
'     | awk -F'=' -v f="$1" -v op="$2" '{ k=$1; gsub(/^[ 	]+|[ 	]+$/, "", k);
        if ((op == "==" && k == f) || (op == "!=" && k != f)) { sub(/^[^=]*=/, ""); print } }'
}

# Prints the *Test.kt files that match one pattern. The search starts at the folder the
# pattern names before its first `*`, so a pattern does not walk the whole project.
find_tests() {
  local p="$1" root
  root="${p%%\**}"; root="${root%/*}"
  [ -n "$root" ] && [ -d "$root" ] || return 0
  find "$root" -type d -name build -prune -o -type f -name '*Test.kt' -path "$p" -print 2>/dev/null
}

patterns=$(map_patterns "$FEATURE" "==")

tests=""
if [ -n "$patterns" ]; then
  set -f   # the patterns are for find, not for the shell
  for p in $patterns; do
    found_files=$(find_tests "$p")
    if [ -z "$found_files" ]; then echo "WARN ac-coverage: pattern matches no test file: $p"; fi
    tests="$tests
$found_files"
  done
  tests=$(echo "$tests" | grep -v '^$' | sort -u)
  # Scenario ids are only unique within a spec: a file claimed by two specs would count for both.
  for p in $(map_patterns "$FEATURE" "!="); do
    clash=$(find_tests "$p" | sort -u | comm -12 - <(echo "$tests"))
    if [ -n "$clash" ]; then
      echo "FAIL ac-coverage: test file claimed by $FEATURE and by another spec ($p):"; echo "$clash"; exit 1
    fi
  done
  set +f
elif [ -d "feature/$FEATURE/src" ]; then
  tests=$(find "feature/$FEATURE/src" -type f -name '*Test.kt' ! -path '*/build/*' 2>/dev/null)
fi

missing=0
for id in $ids; do
  n="${id#R-}"; a="${n%.*}"; b="${n#*.}"
  pattern="R[-_ ]${a}[._ ]${b}([^0-9]|\$)"
  found=""
  if [ -n "$tests" ]; then
    found=$(echo "$tests" | tr '\n' '\0' | xargs -0 grep -lE "$pattern" 2>/dev/null | head -n 1)
  fi
  if [ -z "$found" ]; then echo "NO TEST: $id"; missing=1; fi
done

if [ "$missing" -eq 0 ]; then echo "PASS ac-coverage"; else exit 1; fi
