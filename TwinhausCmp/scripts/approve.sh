#!/usr/bin/env bash
# Usage: scripts/approve.sh <path/to/unit_Draft.md> [--no-openspec]
#        scripts/approve.sh --reopen <path/to/unit_Approved.md>
# Approves an artifact by renaming _Draft -> _Approved. Run it only when the human
# said "approve". The human can also rename the file by hand.
# If the artifact contains a line "OpenSpec-Change: <name>", the OpenSpec change is
# validated and archived first (its delta is merged into the main specs).
set -euo pipefail

ROOT="${OPENSPEC_ROOT:-delivery/Phase_1_Spec}"

move() { # <from> <to>
  if git rev-parse --is-inside-work-tree >/dev/null 2>&1 && git ls-files --error-unmatch "$1" >/dev/null 2>&1; then
    git mv "$1" "$2"
  else
    mv "$1" "$2"
  fi
}

if [ "${1:-}" = "--reopen" ]; then
  f="${2:?usage: scripts/approve.sh --reopen <path/to/unit_Approved.md>}"
  case "$f" in *_Approved.md) ;; *) echo "not an _Approved.md file: $f" >&2; exit 2 ;; esac
  [ -f "$f" ] || { echo "file not found: $f" >&2; exit 1; }
  move "$f" "${f%_Approved.md}_Draft.md"
  echo "REOPENED ${f%_Approved.md}_Draft.md (an archived OpenSpec change is not un-archived; use a change request for spec changes)"
  exit 0
fi

f="${1:?usage: scripts/approve.sh <path/to/unit_Draft.md> [--no-openspec]}"
USE_OPENSPEC=1
[ "${2:-}" = "--no-openspec" ] && USE_OPENSPEC=0

case "$f" in *_Draft.md) ;; *) echo "not a _Draft.md file: $f" >&2; exit 2 ;; esac
[ -f "$f" ] || { echo "file not found: $f" >&2; exit 1; }

if grep -qE '\[blocking\]' "$f"; then
  echo "REFUSED: $f still has open questions marked [blocking]:" >&2
  grep -nE '\[blocking\]' "$f" >&2
  echo "Resolve them (change the tag to [resolved]) and approve again." >&2
  exit 1
fi

change=$(grep -m1 -E '^OpenSpec-Change:' "$f" | sed -E 's/^OpenSpec-Change:[[:space:]]*//' | tr -d '\r' || true)
if [ -n "$change" ] && [ "$USE_OPENSPEC" -eq 1 ] && [ -d "$ROOT/openspec/changes/$change" ]; then
  command -v openspec >/dev/null 2>&1 || { echo "REFUSED: openspec CLI not found (install it, or pass --no-openspec)" >&2; exit 1; }
  ( cd "$ROOT" && openspec validate "$change" --strict ) || { echo "REFUSED: openspec validate failed for $change" >&2; exit 1; }
  ( cd "$ROOT" && openspec archive "$change" --yes ) || { echo "REFUSED: openspec archive failed for $change" >&2; exit 1; }
  echo "ARCHIVED OpenSpec change $change"
fi

move "$f" "${f%_Draft.md}_Approved.md"
echo "APPROVED ${f%_Draft.md}_Approved.md"
