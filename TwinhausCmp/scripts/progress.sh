#!/usr/bin/env bash
# Usage: scripts/progress.sh <unit> <step> <status> [note]
# Appends one line to delivery/Phase_4_Build/<unit>/progress.md, the record of what has
# been built. Steps: T0, T1, ... | verify | polish | review. Status: done | blocked | failed
# Example: scripts/progress.sh login T1 done a1b2c3d
set -euo pipefail

if [ "$#" -lt 3 ]; then
  echo "usage: scripts/progress.sh <unit> <step> <status> [note]" >&2
  exit 2
fi

d="${DELIVERY_DIR:-delivery}/Phase_4_Build/$1"
mkdir -p "$d"
# The scripts log evidence for this unit until another unit records progress.
echo "$1" > "${DELIVERY_DIR:-delivery}/Phase_4_Build/.active_unit"
[ -f "$d/progress.md" ] || printf '# Build progress: %s\n\ndate | step | status | note\n' "$1" > "$d/progress.md"
echo "$(date '+%Y-%m-%d %H:%M') | $2 | $3 | ${4:-}" >> "$d/progress.md"
