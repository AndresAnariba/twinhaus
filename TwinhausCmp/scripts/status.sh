#!/usr/bin/env bash
# Usage: scripts/status.sh
# Prints where the project stands, decoded from the delivery/ folder only.
# A file named <unit>_Draft.md waits for approval; <unit>_Approved.md is approved.
set -uo pipefail

A="${DELIVERY_DIR:-delivery}"
P1="$A/Phase_1_Spec"; P2="$A/Phase_2_Design"; P3="$A/Phase_3_Plan"; P4="$A/Phase_4_Build"; CH="$A/Changes"

state() { # <dir> <unit>
  if [ -f "$1/$2_Approved.md" ]; then echo "Approved"
  elif [ -f "$1/$2_Draft.md" ]; then echo "Draft"
  else echo "-"; fi
}

build_state() { # <unit>
  local d="$P4/$1"
  if [ -f "$d/review_Approved.md" ]; then echo "Approved"
  elif [ -f "$d/review_Draft.md" ]; then echo "Review draft"
  elif [ -f "$d/progress.md" ]; then
    local last
    last=$(grep '|' "$d/progress.md" | tail -n 1 | awk -F'|' '{gsub(/^ +| +$/,"",$2); gsub(/^ +| +$/,"",$3); print $2" "$3}')
    echo "In progress (${last:-started})"
  else echo "-"; fi
}

units_in() { # <dir>: unit names taken from *_Draft.md / *_Approved.md
  [ -d "$1" ] || return 0
  find "$1" -maxdepth 1 -type f \( -name '*_Draft.md' -o -name '*_Approved.md' \) 2>/dev/null \
    | sed -E 's#.*/##; s#_(Draft|Approved)\.md$##'
}

if [ ! -d "$A" ]; then echo "HARNESS STATUS: no $A/ folder yet. Nothing has started."; exit 0; fi

notes=0
if [ -d "$P1/notes" ]; then
  notes=$(find "$P1/notes" -maxdepth 1 -type f -name '*.md' ! -name 'index.md' ! -name '_FORMAT.md' | wc -l | tr -d ' ')
fi

features=$( { units_in "$P1"; units_in "$P2"; units_in "$P3"; \
  [ -d "$P4" ] && find "$P4" -mindepth 1 -maxdepth 1 -type d | sed 's#.*/##'; } \
  | grep -v '^_' | grep -v '^CR-' | grep -v '^FIX-' | grep -v '^ADR-' | sort -u )

echo "HARNESS STATUS (from $A/)"
echo "Notes files (what the human said): $notes"
echo
echo "unit | 1 spec | 2 design | 3 plan | 4 build"
echo "_app (feature map) | $(state "$P1" _app) | . | . | ."
echo "_system (design system) | . | $(state "$P2" _system) | . | ."
echo "_foundation (shared code) | . | . | $(state "$P3" _foundation) | $(build_state _foundation)"
echo "_overview (diagrams, consistency) | . | . | $(state "$P3" _overview) | ."
for f in $features; do
  echo "$f | $(state "$P1" "$f") | $(state "$P2" "$f") | $(state "$P3" "$f") | $(build_state "$f")"
done

echo
echo "Change requests and small fixes:"
crs=$(units_in "$CH" | sort -u)
if [ -z "$crs" ]; then echo "(none)"; else
  for c in $crs; do echo "$c | $(state "$CH" "$c") | build: $(build_state "$c")"; done
fi

echo
echo "Architecture decisions (ADRs):"
adrs=$(units_in "$P3" | grep '^ADR-' | sort -u)
if [ -z "$adrs" ]; then echo "(none)"; else
  for a in $adrs; do echo "$a | $(state "$P3" "$a")"; done
fi

echo
echo "Waiting for your approval (_Draft files):"
drafts=$(find "$A" -type f -name '*_Draft.md' ! -path '*/openspec/*' 2>/dev/null | sort)
if [ -z "$drafts" ]; then echo "(none)"; else echo "$drafts" | sed 's/^/- /'; fi
