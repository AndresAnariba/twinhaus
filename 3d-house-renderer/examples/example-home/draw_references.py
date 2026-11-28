#!/usr/bin/env python3
"""Draw the reference pictures of the example home: a floor plan and a style sheet.

The example home is invented. Nobody lives in it and nothing in it comes from a real home.
These two pictures are everything the pipeline gets to build it: they stand in for the floor
plan, photos and style image a real user would bring. The home is then built from the
pictures alone (see README.md in this folder), not from the numbers in this script.

Writes:
    docs/images/test-house-floor-plan.png
    docs/images/test-house-style.png

Examples:
    python examples/example-home/draw_references.py
    python examples/example-home/draw_references.py --out /tmp/example-references
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_OUT = REPO_ROOT / "docs" / "images"

SCALE = 90  # pixels per meter
WIDTH_M, DEPTH_M = 11.0, 8.0
LEFT, TOP = 170, 235  # where the plan starts on the sheet
LEGEND_X = LEFT + int(WIDTH_M * SCALE) + 150
SHEET = (LEGEND_X + 520, TOP + int(DEPTH_M * SCALE) + 190)
OUTER, INNER = 0.30, 0.12  # wall thickness in meters

INK = (40, 40, 44)
WALL = (58, 58, 62)
PAPER = (252, 251, 248)
SOFT = (150, 150, 155)
FURNITURE = (120, 105, 90)
LAMP, RADIATOR, SPEAKER, VACUUM = (214, 150, 20), (196, 62, 44), (40, 100, 190), (20, 140, 120)

# Walls as centerlines: (x0, y0, x1, y1, thickness). x runs east, y runs north, in meters.
WALLS = [
    (0, 0, 11, 0, OUTER), (11, 0, 11, 8, OUTER), (11, 8, 0, 8, OUTER), (0, 8, 0, 0, OUTER),
    (5.6, 0, 5.6, 8, INNER),  # between the living room and the east part
    (7.2, 0, 7.2, 5.2, INNER),  # east side of the hall
    (5.6, 5.2, 11, 5.2, INNER),  # south side of the bedroom
    (7.2, 3.0, 11, 3.0, INNER),  # between office and bathroom
]

# Openings: (kind, x, y, width, runs along "x" or "y", note). The point is the middle of the opening on the wall line.
OPENINGS = [
    ("door", 6.4, 0, 1.0, "x", "front door 1.00"),
    ("passage", 5.6, 2.7, 1.4, "y", "open 1.40"),
    ("door", 7.2, 1.3, 0.85, "y", "0.85"),
    ("door", 7.2, 4.0, 0.8, "y", "0.80"),
    ("door", 6.6, 5.2, 0.85, "x", "0.85"),
    ("glass_door", 3.6, 0, 1.6, "x", "glass door 1.60"),
    ("window", 0, 1.8, 1.8, "y", "1.80"),
    ("window", 0, 5.4, 1.6, "y", "1.60"),
    ("window", 2.4, 8, 1.4, "x", "1.40 (sill 1.10)"),
    ("window", 8.0, 8, 1.8, "x", "1.80"),
    ("window", 11, 1.5, 1.4, "y", "1.40"),
    ("window", 9.6, 0, 1.2, "x", "1.20"),
    ("window", 11, 4.1, 0.8, "y", "0.80 (sill 1.30)"),
]

ROOMS = [
    ("Living room + kitchen", 2.4, 3.95, "44.8 m2"),
    ("Hall", 6.35, 3.7, "8.3 m2"),
    ("Office", 8.1, 2.7, "11.4 m2"),
    ("Bathroom", 8.35, 4.3, "8.4 m2"),
    ("Bedroom", 6.95, 6.35, "15.1 m2"),
]

# Furniture footprints: (label, center x, center y, size along x, size along y).
# A label that starts with "^" is written under the piece, with "<" to its left and with "@"
# into its upper left corner: for pieces too small for their name, or with a device in the middle.
FURNITURE_ITEMS = [
    ("Kitchen counter 4.20 x 0.62 (hob, sink, wall units)", 2.35, 7.54, 4.2, 0.62),
    ("Tall unit", 4.95, 7.54, 0.6, 0.62),
    ("^Dining table 1.80 x 0.90", 2.7, 5.4, 1.8, 0.9),
    ("Sofa", 2.3, 1.45, 0.95, 2.4),
    ("@rug", 3.4, 1.4, 2.4, 2.2),
    ("Table", 3.65, 1.45, 0.6, 1.1),
    ("<TV on sideboard 1.60", 5.3, 1.1, 0.45, 1.6),
    ("Armchair", 3.6, 3.1, 0.8, 0.8),
    ("Plant", 0.7, 3.5, 0.6, 0.6),
    ("Plant", 4.95, 3.85, 0.5, 0.5),
    ("<Shoe cabinet", 6.96, 2.65, 0.35, 1.0),
    ("@runner", 6.4, 1.6, 0.8, 1.8),
    ("Desk 1.50 x 0.70", 10.45, 1.5, 0.7, 1.5),
    ("Shelf 1.40", 8.1, 0.35, 1.4, 0.36),
    ("@rug", 9.0, 1.65, 1.6, 1.2),
    ("Bathtub 1.70 x 0.75", 9.95, 4.72, 1.7, 0.75),
    ("Washstand", 8.9, 3.32, 0.9, 0.48),
    ("WC", 10.3, 3.38, 0.38, 0.6),
    ("Bed 1.80 x 2.10", 9.78, 6.55, 2.1, 1.8),
    ("", 10.62, 5.46, 0.4, 0.36),
    ("", 10.62, 7.64, 0.4, 0.36),
    ("Wardrobe 1.90 x 0.60", 5.98, 6.87, 0.6, 1.9),
    ("Dresser", 7.9, 5.5, 1.2, 0.45),
    ("@rug", 8.0, 6.6, 1.4, 1.6),
]

# Smart devices: (id, x, y, what it is).
DEVICES = [
    ("L1", 0.6, 0.6, "Floor lamp, smoked glass shade"),
    ("L2", 2.7, 5.4, "Pendant with a glass disc, over the dining table"),
    ("L3", 5.25, 4.2, "Small cone uplight on the floor, behind the plant"),
    ("L4", 2.35, 6.8, "Ceiling spot bar with five spots, over the kitchen"),
    ("L5", 8.0, 6.6, "Pendant, woven jute shade"),
    ("L6", 9.0, 1.65, "Pendant, bamboo shade in two tiers"),
    ("L7", 7.2, 7.55, "Floor lamp, fabric shade"),
    ("R1", 0.3, 1.8, "Long ribbed radiator with a stone shelf, under the window"),
    ("R2", 8.0, 7.7, "Panel radiator 1.00 m, under the window"),
    ("R3", 9.6, 0.3, "Wide panel radiator 1.40 m, under the window"),
    ("R4", 7.75, 3.2, "Compact panel radiator 0.60 m"),
    ("S1", 5.25, 0.7, "Soundbar on the sideboard, in front of the TV"),
    ("S2", 7.52, 0.35, "Cylinder speaker on the open shelf, about 1 m high"),
    ("S3", 0.55, 7.55, "Compact speaker on the kitchen counter"),
    ("V1", 5.82, 4.4, "Robot vacuum on its dock, at the wall"),
]

NOTES = [
    "All measures in meters, between wall centers.",
    "Outer walls 0.30, inner walls 0.12 thick.",
    "Ceiling height 2.50. Doors 2.05 high.",
    "Windows 1.30 high, sill at 0.90 unless noted.",
    "Pendants and the spot bar hang from the ceiling.",
    "Furniture has standard heights.",
]

SWATCHES = [
    ("Floor, all rooms but the bathroom", "Oak boards, warm and light", "#c9a274"),
    ("Floor, bathroom", "Large light stone tiles", "#dad6cd"),
    ("Walls", "Warm white, matt", "#f1ece3"),
    ("Accent wall, bedroom, behind the bed", "Sage green", "#a9b59c"),
    ("Accent wall, living room, behind the TV", "Vertical oak panelling", "#c08f5c"),
    ("Kitchen fronts", "Matt white, oak worktop", "#f4f2ee"),
    ("Sofa", "Sand-colored fabric, two blue-grey cushions", "#cdbfa6"),
    ("Armchair", "Dark blue fabric on a wooden base", "#34495e"),
    ("Cabinets, sideboard, tables, bed frame", "Oak; wardrobe and shoe cabinet white", "#c39a6b"),
    ("Bed linen", "Off-white with a rust-colored blanket", "#b5653c"),
    ("Rugs", "Wool, natural beige with a light border", "#d9cdb8"),
    ("Metal: shelf, lamp stands, handles", "Black, a little brass", "#2e2d2c"),
    ("Plants", "Several, in terracotta pots", "#4f7a4a"),
]

MOOD = [
    "Bright and calm. Warm woods, white walls, a few muted colors.",
    "Soft daylight from the south-west, soft shadows.",
    "Tidy: the furniture that makes each room recognizable, no decoration.",
    "In the evening the lamps give warm white light.",
]


def font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.load_default(size=size)


def px(x: float, y: float) -> tuple[float, float]:
    """Plan meters to sheet pixels. North is up."""
    return LEFT + x * SCALE, TOP + (DEPTH_M - y) * SCALE


def box(x0: float, y0: float, x1: float, y1: float) -> list[float]:
    (ax, ay), (bx, by) = px(x0, y0), px(x1, y1)
    return [min(ax, bx), min(ay, by), max(ax, bx), max(ay, by)]


def centered(draw: ImageDraw.ImageDraw, x: float, y: float, text: str, size: int, fill=INK) -> None:
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font(size))
    draw.text((x - (right - left) / 2, y - (bottom - top) / 2 - top), text, font=font(size), fill=fill)


def draw_walls(draw: ImageDraw.ImageDraw) -> None:
    for x0, y0, x1, y1, thick in WALLS:
        half = thick / 2
        if x0 == x1:
            draw.rectangle(box(x0 - half, min(y0, y1) - half, x0 + half, max(y0, y1) + half), fill=WALL)
        else:
            draw.rectangle(box(min(x0, x1) - half, y0 - half, max(x0, x1) + half, y0 + half), fill=WALL)


def wall_thickness(x: float, y: float, along: str) -> float:
    on_outer = (along == "x" and y in (0, DEPTH_M)) or (along == "y" and x in (0, WIDTH_M))
    return OUTER if on_outer else INNER


def draw_openings(draw: ImageDraw.ImageDraw) -> None:
    for kind, x, y, width, along, note in OPENINGS:
        half_w, half_t = width / 2, wall_thickness(x, y, along) / 2 + 0.01
        gap = box(x - half_w, y - half_t, x + half_w, y + half_t) if along == "x" else box(x - half_t, y - half_w, x + half_t, y + half_w)
        draw.rectangle(gap, fill=PAPER)
        if kind in ("window", "glass_door"):
            draw.rectangle(gap, outline=INK, width=2)
            if along == "x":
                draw.line([gap[0], (gap[1] + gap[3]) / 2, gap[2], (gap[1] + gap[3]) / 2], fill=INK, width=2 if kind == "window" else 1)
            else:
                draw.line([(gap[0] + gap[2]) / 2, gap[1], (gap[0] + gap[2]) / 2, gap[3]], fill=INK, width=2 if kind == "window" else 1)
        elif kind == "door":  # the leaf and the arc it swings through
            radius = width * SCALE
            if along == "x":
                hinge = px(x - half_w, y)
                inward = 1 if y > 0 else -1  # doors on the south wall swing in (up), others swing to the south
                draw.line([hinge, (hinge[0], hinge[1] + inward * radius)], fill=INK, width=2)
                start, end = (0, 90) if inward > 0 else (270, 360)
            else:
                hinge = px(x, y - half_w)
                draw.line([hinge, (hinge[0] + radius, hinge[1])], fill=INK, width=2)
                start, end = 270, 360
            draw.arc([hinge[0] - radius, hinge[1] - radius, hinge[0] + radius, hinge[1] + radius], start, end, fill=SOFT, width=1)
        else:  # passage: an open gap, its edges dashed
            for step in range(0, int(width * SCALE), 14):
                if along == "y":
                    draw.line([gap[0], gap[1] + step, gap[0], gap[1] + step + 7], fill=SOFT, width=1)
                    draw.line([gap[2], gap[1] + step, gap[2], gap[1] + step + 7], fill=SOFT, width=1)
        # the size of the opening, written outside the outer walls and beside the inner ones
        cx, cy = px(x, y)
        if along == "x":
            offset = 30 if y == 0 else -30 if y == DEPTH_M else -24
            centered(draw, cx, cy + offset, note, 13, SOFT)
        else:
            offset = -30 if x == 0 else 30 if x == WIDTH_M else 20
            label = Image.new("RGBA", (190, 20), (0, 0, 0, 0))
            centered(ImageDraw.Draw(label), 95, 10, note, 13, SOFT)
            turned = label.rotate(90, expand=True)
            draw._image.paste(turned, (int(cx + offset - 10), int(cy - 95)), turned)


def dimension_chain(draw: ImageDraw.ImageDraw, marks: list[float], along: str, at: float) -> None:
    """A line of measures between `marks` (meters along the axis), drawn at sheet coordinate `at`."""
    points = [px(m, 0)[0] if along == "x" else px(0, m)[1] for m in marks]
    line = [points[0], at, points[-1], at] if along == "x" else [at, points[0], at, points[-1]]
    draw.line(line, fill=INK, width=1)
    for point in points:
        tick = [point - 5, at + 5, point + 5, at - 5] if along == "x" else [at - 5, point + 5, at + 5, point - 5]
        draw.line(tick, fill=INK, width=2)
    for first, second, a, b in zip(marks, marks[1:], points, points[1:]):
        text = f"{abs(second - first):.2f}"
        if along == "x":
            centered(draw, (a + b) / 2, at - 13, text, 16)
        else:
            label = Image.new("RGBA", (80, 22), (0, 0, 0, 0))
            centered(ImageDraw.Draw(label), 40, 11, text, 16)
            turned = label.rotate(90, expand=True)
            draw._image.paste(turned, (int(at - 26), int((a + b) / 2 - 40)), turned)


def draw_plan(out: Path) -> Path:
    sheet = Image.new("RGB", SHEET, PAPER)
    draw = ImageDraw.Draw(sheet)
    draw.text((60, 28), "Example home: floor plan", font=font(30), fill=INK)
    draw.text((60, 68), "An invented flat of 88 m2. Not a real home.", font=font(17), fill=SOFT)

    for gx in range(int(WIDTH_M) + 1):  # a faint 1 m grid helps reading positions
        for gy in range(int(DEPTH_M) + 1):
            cx, cy = px(gx, gy)
            draw.line([cx - 3, cy, cx + 3, cy], fill=(205, 205, 208))
            draw.line([cx, cy - 3, cx, cy + 3], fill=(205, 205, 208))

    for label, x, y, w, d in FURNITURE_ITEMS:
        draw.rectangle(box(x - w / 2, y - d / 2, x + w / 2, y + d / 2), outline=FURNITURE, width=1)
        if label:
            cx, cy = px(x, y)
            anchor, label = (label[0], label[1:]) if label[0] in "^<@" else ("", label)
            if anchor == "@":
                draw.text((cx - w / 2 * SCALE + 5, cy - d / 2 * SCALE + 3), label, font=font(12), fill=FURNITURE)
                continue
            if anchor == "<":
                draw.text((cx - w / 2 * SCALE - 6 - draw.textlength(label, font=font(12)), cy - 7), label, font=font(12), fill=FURNITURE)
                continue
            if anchor == "^":
                centered(draw, cx, cy + d / 2 * SCALE + 11, label, 12, FURNITURE)
                continue
            words, lines, line = label.split(" "), [], ""
            for word in words:  # wrap the label to the width of the piece
                trial = (line + " " + word).strip()
                if draw.textlength(trial, font=font(12)) > max(60, w * SCALE - 6) and line:
                    lines.append(line)
                    line = word
                else:
                    line = trial
            lines.append(line)
            for index, text in enumerate(lines):
                centered(draw, cx, cy + (index - (len(lines) - 1) / 2) * 14, text, 12, FURNITURE)

    draw_walls(draw)
    draw_openings(draw)

    for name, x, y, area in ROOMS:
        cx, cy = px(x, y)
        half = draw.textlength(name, font=font(20)) / 2 + 6
        draw.rectangle([cx - half, cy - 14, cx + half, cy + 36], fill=PAPER)
        centered(draw, cx, cy, name, 20)
        centered(draw, cx, cy + 24, area, 15, SOFT)

    for device_id, x, y, _ in DEVICES:
        color = {"L": LAMP, "R": RADIATOR, "S": SPEAKER, "V": VACUUM}[device_id[0]]
        cx, cy = px(x, y)
        draw.ellipse([cx - 13, cy - 13, cx + 13, cy + 13], fill=color, outline=PAPER, width=2)
        centered(draw, cx, cy, device_id, 13, (255, 255, 255))

    dimension_chain(draw, [0, 5.6, 7.2, 11], "x", TOP - 50)
    dimension_chain(draw, [0, 11], "x", TOP - 95)
    dimension_chain(draw, [0, 3.0, 5.2, 8], "y", LEFT + WIDTH_M * SCALE + 70)
    dimension_chain(draw, [0, 8], "y", LEFT - 70)

    # north arrow and scale bar
    ax, ay = LEFT - 110, TOP + 40
    draw.polygon([(ax, ay - 34), (ax - 11, ay + 8), (ax + 11, ay + 8)], fill=INK)
    centered(draw, ax, ay + 24, "N", 18)
    bar_y = TOP + DEPTH_M * SCALE + 95
    for meter in range(5):
        draw.rectangle([LEFT + meter * SCALE, bar_y, LEFT + (meter + 1) * SCALE, bar_y + 8], fill=INK if meter % 2 == 0 else PAPER, outline=INK)
        centered(draw, LEFT + meter * SCALE, bar_y + 24, str(meter), 14)
    centered(draw, LEFT + 5 * SCALE, bar_y + 24, "5 m", 14)

    # legend
    y = TOP - 100
    draw.text((LEGEND_X, y), "Smart devices", font=font(20), fill=INK)
    y += 38
    for device_id, _, _, what in DEVICES:
        color = {"L": LAMP, "R": RADIATOR, "S": SPEAKER, "V": VACUUM}[device_id[0]]
        draw.ellipse([LEGEND_X, y, LEGEND_X + 24, y + 24], fill=color)
        centered(draw, LEGEND_X + 12, y + 12, device_id, 12, (255, 255, 255))
        line, top = "", y + 3
        for word in what.split(" "):  # wrap the description
            trial = (line + " " + word).strip()
            if draw.textlength(trial, font=font(15)) > 460 and line:
                draw.text((LEGEND_X + 36, top), line, font=font(15), fill=INK)
                line, top = word, top + 19
            else:
                line = trial
        draw.text((LEGEND_X + 36, top), line, font=font(15), fill=INK)
        y = top + 27
    y += 6
    for label, color in (("L  lamp", LAMP), ("R  radiator", RADIATOR), ("S  speaker", SPEAKER), ("V  robot vacuum", VACUUM)):
        draw.rectangle([LEGEND_X, y + 3, LEGEND_X + 14, y + 17], fill=color)
        draw.text((LEGEND_X + 24, y), label, font=font(15), fill=INK)
        y += 22
    y += 18
    draw.text((LEGEND_X, y), "Notes", font=font(20), fill=INK)
    y += 34
    for note in NOTES:
        draw.text((LEGEND_X, y), "- " + note, font=font(15), fill=INK)
        y += 22
    path = out / "test-house-floor-plan.png"
    sheet.save(path, optimize=True)
    return path


def draw_style(out: Path) -> Path:
    sheet = Image.new("RGB", (1300, 150 + 62 * len(SWATCHES) + 60 + 30 * len(MOOD) + 50), PAPER)
    draw = ImageDraw.Draw(sheet)
    draw.text((60, 30), "Example home: style sheet", font=font(30), fill=INK)
    draw.text((60, 70), "Materials and colors of the invented example home. Not a real home.", font=font(17), fill=SOFT)
    y = 130
    for where, what, color in SWATCHES:
        draw.rounded_rectangle([60, y, 200, y + 46], radius=6, fill=color, outline=(200, 198, 192))
        draw.text((226, y + 2), where, font=font(18), fill=INK)
        draw.text((226, y + 26), what + "   " + color, font=font(15), fill=SOFT)
        y += 62
    y += 16
    draw.text((60, y), "Mood", font=font(22), fill=INK)
    y += 40
    for line in MOOD:
        draw.text((60, y), "- " + line, font=font(17), fill=INK)
        y += 30
    path = out / "test-house-style.png"
    sheet.save(path, optimize=True)
    return path


def main() -> int:
    parser = argparse.ArgumentParser(description="Draw the reference pictures of the invented example home: a floor plan and a style sheet.")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="folder for the two pictures (default: docs/images/ in the repo)")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    for path in (draw_plan(args.out), draw_style(args.out)):
        print(f"[references] wrote {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
