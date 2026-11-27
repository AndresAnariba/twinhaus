#!/usr/bin/env python3
"""Check from screenshots that the rooms of the dollhouse are right-angled.

The viewer uses an orthographic camera. For any rotation around the vertical axis, the two
horizontal wall directions of a right-angled house appear on screen as two families of
parallel lines whose slopes multiply to -sin^2(elevation). This script finds the dominant
edge directions in each screenshot and tests that relation, so it works on any screenshot of
the viewer (desktop or phone) without knowing the rotation.

Examples:
    python tools/check_square.py artifacts/previews/viewer_home.png
    python tools/check_square.py shot1.png shot2.png --elevation 35
    python tools/check_square.py top.png --elevation 90        # top view: walls must be horizontal and vertical

Needs Pillow and numpy (python -m pip install pillow numpy). Exit code 0 = all images pass.
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import numpy
from PIL import Image

BIN = 0.2  # degrees per histogram bin
TOLERANCE_DEG = 1.0  # allowed deviation of the angle between the two wall directions
BLUR_SIGMA = 3.0  # pixels; without smoothing, pixel staircases report 26.6 or 33.7 degrees for an edge at 30


def blur(image: numpy.ndarray, sigma: float) -> numpy.ndarray:
    """Gaussian blur (separable), so the gradient follows the edge and not its pixel steps."""
    radius = int(sigma * 3)
    kernel = numpy.exp(-0.5 * (numpy.arange(-radius, radius + 1) / sigma) ** 2)
    kernel /= kernel.sum()
    image = numpy.apply_along_axis(lambda row: numpy.convolve(row, kernel, mode="same"), 1, image)
    return numpy.apply_along_axis(lambda column: numpy.convolve(column, kernel, mode="same"), 0, image)


def edge_directions(path: Path, crop: tuple[float, float]) -> list[tuple[float, float]]:
    """Dominant line directions in an image as (angle in degrees, 0..180, y up; weight), strongest first."""
    image = numpy.asarray(Image.open(path).convert("L"), dtype=numpy.float64)
    rows = image.shape[0]
    image = blur(image[int(rows * crop[0]):int(rows * crop[1])], BLUR_SIGMA)
    margin = int(BLUR_SIGMA * 3) + 2  # the blur darkens the image border, which would count as an edge
    image = image[margin:-margin, margin:-margin]
    gx = image[1:-1, 2:] - image[1:-1, :-2]
    gy = image[2:, 1:-1] - image[:-2, 1:-1]
    magnitude = numpy.hypot(gx, gy)
    strong = magnitude > max(2.0, numpy.percentile(magnitude, 96))
    # The edge runs perpendicular to the gradient. Image y points down, so flip to y-up angles.
    line = (numpy.degrees(numpy.arctan2(gy[strong], gx[strong])) + 90.0) % 180.0
    line = (180.0 - line) % 180.0
    bins = int(180 / BIN)
    histogram, _ = numpy.histogram(line, bins=bins, range=(0.0, 180.0), weights=magnitude[strong])
    kernel = numpy.exp(-0.5 * (numpy.arange(-10, 11) * BIN / 0.5) ** 2)
    smooth = numpy.convolve(numpy.concatenate([histogram[-10:], histogram, histogram[:10]]), kernel / kernel.sum(), mode="valid")

    peaks: list[tuple[float, float]] = []
    work = smooth.copy()
    for _ in range(4):
        index = int(numpy.argmax(work))
        if work[index] <= 0:
            break
        window = [(index + k) % bins for k in range(-6, 7)]
        weights = histogram[window]
        offsets = numpy.arange(-6, 7) * BIN
        angle = (index * BIN + BIN / 2 + float((weights * offsets).sum() / max(weights.sum(), 1e-9))) % 180.0
        peaks.append((angle, float(smooth[index])))
        for k in range(-30, 31):  # suppress this peak (plus and minus 6 degrees) before looking for the next
            work[(index + k) % bins] = 0
    return peaks


def analyse(path: Path, elevation: float, crop: tuple[float, float]) -> bool:
    peaks = edge_directions(path, crop)
    vertical = [p for p in peaks if abs(p[0] - 90.0) < 3.0]
    others = [p for p in peaks if abs(p[0] - 90.0) >= 3.0][:2]
    print(f"{path.name}")
    print("  dominant edge directions: " + ", ".join(f"{angle:6.2f} deg" for angle, _ in peaks[:3]))

    if elevation >= 89.5:  # top view: both wall directions are visible directly
        found = sorted(angle for angle, _ in peaks[:2])
        between = abs(found[1] - found[0]) if len(found) == 2 else float("nan")
        ok = len(found) == 2 and abs(between - 90.0) <= TOLERANCE_DEG
        print(f"  angle between the wall directions: {between:.2f} deg (expected 90)  ->  {'OK' if ok else 'NOT SQUARE'}")
        return ok

    if len(others) < 2:
        print("  could not find two wall directions (too few straight edges)")
        return False
    level = [angle for angle, _ in peaks[:3] if min(angle, 180.0 - angle) < 2.5]
    if level:
        # One wall direction is level on screen, so the other one points straight up or down and
        # cannot be told apart from the upright wall edges. Right-angled rooms then show exactly
        # this: one level direction and one at 90 degrees.
        upright = [angle for angle, _ in peaks[:3] if abs(angle - 90.0) < 2.5]
        ok = bool(upright)
        print(f"  one wall direction is level on screen ({level[0]:.2f} deg), the other coincides with the upright edges"
              f" ({upright[0]:.2f} deg)" if ok else "  one wall direction is level, but no direction near 90 degrees was found")
        print(f"  ->  {'OK (consistent with right angles; this rotation cannot measure it more precisely)' if ok else 'NOT SQUARE'}")
        return ok
    slopes = [math.tan(math.radians(angle)) for angle, _ in others]
    product = slopes[0] * slopes[1]
    expected = -math.sin(math.radians(elevation)) ** 2
    # Undo the projection: stretch the vertical screen axis by 1 / sin(elevation) and measure the true angle.
    stretch = 1.0 / math.sin(math.radians(elevation))
    true = [math.degrees(math.atan2(math.sin(math.radians(a)) * stretch, math.cos(math.radians(a)))) % 180.0 for a, _ in others]
    between = abs(true[0] - true[1])
    between = min(between, 180.0 - between) if between > 90.0 + 45.0 else between
    ok = abs(between - 90.0) <= TOLERANCE_DEG
    upright = f"{vertical[0][0]:.2f} deg" if vertical else "not found"
    print(f"  slope product: {product:.4f} (a right-angled house gives {expected:.4f})")
    print(f"  angle between the wall directions, projection undone: {between:.2f} deg (expected 90)  ->  {'OK' if ok else 'NOT SQUARE'}")
    print(f"  vertical edges (walls standing upright): {upright} (expected 90)")
    return ok


def main() -> int:
    parser = argparse.ArgumentParser(description="Check from viewer screenshots that the rooms are right-angled.")
    parser.add_argument("images", nargs="+", type=Path, help="screenshots of the viewer")
    parser.add_argument("--elevation", type=float, default=35.0, help="camera elevation in degrees (default 35; 90 = top view)")
    parser.add_argument("--crop", type=float, nargs=2, default=(0.0, 1.0), metavar=("TOP", "BOTTOM"), help="share of the image height to analyse, e.g. 0.1 0.85 to skip a status bar and a button")
    args = parser.parse_args()
    results = [analyse(path, args.elevation, tuple(args.crop)) for path in args.images]
    print(f"\n{sum(results)} of {len(results)} image(s) consistent with right-angled rooms")
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main())
