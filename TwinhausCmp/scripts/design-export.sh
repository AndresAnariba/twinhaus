#!/usr/bin/env bash
# Usage: scripts/design-export.sh <feature>
# Renders the reference images of a feature's visual check from its design boards:
# every screen in delivery/Phase_2_Design/<feature>.visual.json becomes
# delivery/Phase_2_Design/ref/<feature>/<name>.png. No model is involved.
# The render command comes from DESIGN_RENDER in harness/verify.conf, with {board},
# {out}, {theme} and {scale} filled in (claude-design: preview/shot.py).
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
. "$SCRIPT_DIR/lib.sh"

[ "$#" -eq 1 ] || { echo "usage: scripts/design-export.sh <feature>" >&2; exit 2; }
FEATURE="$1"
CFG="delivery/Phase_2_Design/$FEATURE.visual.json"
[ -f "$CFG" ] || { echo "FAIL design-export: $CFG not found" >&2; exit 1; }
RENDER="$(conf DESIGN_RENDER "")"
[ -n "$RENDER" ] || { echo "FAIL design-export: DESIGN_RENDER is not set in harness/verify.conf" >&2; exit 1; }
PY="$(harness_python)" || { echo "FAIL design-export: no working Python (scripts/doctor.sh)" >&2; exit 1; }

LIST="$(mktemp)"
trap 'rm -f "$LIST"' EXIT
"$PY" -c '
import json, sys
cfg = json.load(open(sys.argv[1]))
for s in cfg["screens"]:
    print("\t".join([s["name"], s["board"], s.get("theme", "light"), str(cfg.get("scale", 2))]))
' "$CFG" > "$LIST" || { echo "FAIL design-export: cannot read $CFG" >&2; exit 1; }
[ -s "$LIST" ] || { echo "FAIL design-export: $CFG lists no screens" >&2; exit 1; }

OUT="delivery/Phase_2_Design/ref/$FEATURE"
mkdir -p "$OUT"
n=0
while IFS=$'\t' read -r name board theme scale; do
  name="${name%$'\r'}"; board="${board%$'\r'}"; theme="${theme%$'\r'}"; scale="${scale%$'\r'}"
  cmd="${RENDER//\{board\}/$board}"
  cmd="${cmd//\{out\}/$OUT/$name.png}"
  cmd="${cmd//\{theme\}/$theme}"
  cmd="${cmd//\{scale\}/$scale}"
  if ! sh -c "$cmd" >/dev/null; then
    echo "FAIL design-export: $name ($board) did not render: $cmd" >&2
    exit 1
  fi
  [ -s "$OUT/$name.png" ] || { echo "FAIL design-export: $name ($board) produced no image" >&2; exit 1; }
  n=$((n + 1))
done < "$LIST"
echo "rendered $n reference image(s) to $OUT"
