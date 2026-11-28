#!/usr/bin/env python3
"""Compare rendered screenshots with the design reference images (scripts/design-export.sh).

Usage: scripts/visual-diff.py delivery/Phase_2_Design/<feature>.visual.json
Needs: pip install pillow numpy

Prints one line per screen and writes a diff image (differing pixels in red) for
every failing screen to build/visual/diff/<name>.png. Exit code 1 if any screen fails.
Screens with "check": "look" are not diffed: they are listed as LOOK with both paths,
for the polish step to compare by eye (boards with generated data, charts, images).
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def load(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


def main(cfg_path):
    cfg = json.loads(Path(cfg_path).read_text())
    out = Path("build/visual/diff")
    out.mkdir(parents=True, exist_ok=True)
    failed = False

    for s in cfg["screens"]:
        name = s["name"]
        for key in ("ref", "actual"):
            if not Path(s[key]).is_file():
                print(f"FAIL {name}: missing {key} image {s[key]}")
                failed = True
                break
        else:
            if s.get("check", "pixel") == "look":
                print(f"LOOK {name}: compare {s['ref']} with {s['actual']}")
                continue
            ref, act = load(s["ref"]), load(s["actual"])
            if ref.shape != act.shape:
                print(
                    f"FAIL {name}: size {act.shape[1]}x{act.shape[0]} "
                    f"!= reference {ref.shape[1]}x{ref.shape[0]}"
                )
                failed = True
                continue

            diff = np.abs(ref - act).max(axis=2) > s.get("tolerance", 8)
            for x, y, w, h in s.get("masks", []):
                diff[y : y + h, x : x + w] = False

            pct = 100.0 * diff.mean()
            if pct <= s.get("max_diff_pct", 0.5):
                print(f"PASS {name}: {pct:.2f}% differing")
                continue

            failed = True
            ys, xs = np.nonzero(diff)
            bbox = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            vis = act.astype(np.uint8).copy()
            vis[diff] = [255, 0, 0]
            Image.fromarray(vis).save(out / f"{name}.png")
            print(f"FAIL {name}: {pct:.2f}% differing, bbox {bbox}, diff {out / name}.png")

    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("usage: scripts/visual-diff.py delivery/Phase_2_Design/<feature>.visual.json", file=sys.stderr)
        sys.exit(2)
    main(sys.argv[1])
