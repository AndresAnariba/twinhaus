#!/usr/bin/env python3
"""Check the twinhaus design folder against its mechanical rules. Exit 1 on any finding.

Usage:
  python claude-design/preview/check.py
  python claude-design/preview/check.py --contrast     also print every contrast ratio

Rules (phase-2 skill, "Rules for the design folder"):
  images      no image file in the folder (renders in preview/out/ are git-ignored)
  hosts       nothing is loaded from another host (src, href, url(), @import, fetch)
  literals    no colour or size literal in a board file, except the values a spec lists
              in a "Raw values" table for that file
  ids         every board id is unique, follows <prefix>-<screen>-<state>[-dark][-night][-tablet]
              (plus -a, -b while the owner chooses between variants)
              and uses the prefix the README gives its section
  registered  every .jsx file in design/ is loaded by index.html and named in the README
  size        no board file over 600 lines; README at most 90 lines
  versions    no file or board named like a second version (-regen, -v2, -old, -copy, -new)
  heads       every .jsx starts with a comment; every numbered spec starts with a summary
  vendor      every vendored library has its version in the file name and a licence file
  contrast    the text and state colours of tokens.css pass on their real backgrounds
"""

import argparse
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
DESIGN = ROOT / "design"
VENDOR = ROOT / "vendor"

IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".bmp", ".ico", ".avif", ".tif", ".tiff"}
MAX_BOARD_LINES = 600
MAX_README_LINES = 90
SECOND_VERSION = re.compile(r"-(regen|v\d+|old|copy|new)(?![a-z])")
BOARD_ID = re.compile(r"^([a-z]{2,3})-[a-z0-9]+-[a-z0-9]+(-dark)?(-night)?(-tablet)?(-[a-h])?$")
BOARD_CALL = re.compile(r"TH\.board\(\s*'([a-z0-9-]+)'\s*,\s*'([a-z0-9-]+)'")
SCRIPT_SRC = re.compile(r'<script[^>]*src="([^"]+)"')
REMOTE_LOAD = re.compile(
    r"""(?:src|href)\s*=\s*["'](?:https?:)?//|url\(\s*["']?(?:https?:)?//|@import\s+["'](?:https?:)?//|"""
    r"""fetch\(\s*["'](?:https?:)?//|from\s+["']https?://""",
    re.IGNORECASE,
)
HEX = re.compile(r"#[0-9a-fA-F]{3,8}\b")
COLOR_FN = re.compile(r"\b(?:rgba?|hsla?|oklch|oklab)\(")
LENGTH = re.compile(r"(?<![\w.-])\d*\.?\d+(?:px|rem|em|pt|vh|vw)\b")
SIZE_KEYS = (
    "width|height|minWidth|minHeight|maxWidth|maxHeight|padding\\w*|margin\\w*|gap|rowGap|columnGap|top|left|right|"
    "bottom|fontSize|lineHeight|letterSpacing|borderRadius|borderWidth|strokeWidth|outlineWidth"
)
NUMERIC_STYLE = re.compile(r"\b(" + SIZE_KEYS + r")\s*:\s*(-?\d*\.?\d+)\s*[,}]")
RAW_ROW = re.compile(r"^\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|")

# (foreground, background, smallest ratio). Text needs 4.5, marks and control edges 3.
THEME_PAIRS = [
    ("text", "page", 4.5), ("text", "surface", 4.5),
    ("text-secondary", "page", 4.5), ("text-secondary", "surface", 4.5),
    ("text-tertiary", "page", 3.0), ("text-tertiary", "surface", 3.0),
    ("outline", "page", 3.0), ("outline", "surface", 3.0),
    ("text-on-inverse", "inverse", 4.5), ("text-on-inverse", "danger", 4.5),
    ("heat", "page", 4.5), ("heat", "surface", 4.5),
    ("sound", "page", 4.5), ("sound", "surface", 4.5),
    ("clean", "page", 4.5), ("clean", "surface", 4.5),
    ("danger", "page", 4.5), ("danger", "surface", 4.5),
    ("caution", "page", 4.5), ("caution", "surface", 4.5),
]
HOUSE_PAIRS = [("on-canvas", "canvas", 4.5), ("on-canvas-secondary", "canvas", 4.5), ("canvas", "on-canvas", 4.5)]
# Theme surfaces also stand on the ground of the other time of day (dark theme by day, light at night).
CROSS_PAIRS = [("text", "surface", 4.5)]


def read(path: pathlib.Path) -> str:
    return path.read_text(encoding="utf-8")


def strip_comments(text: str) -> str:
    """Remove /* */ blocks and whole-line // comments, keeping the line count."""
    text = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), text, flags=re.DOTALL)
    return "\n".join("" if line.lstrip().startswith("//") else line for line in text.split("\n"))


def design_files() -> list:
    skip = {"out", "__pycache__"}
    return [p for p in ROOT.rglob("*") if p.is_file() and not (set(p.relative_to(ROOT).parts[:-1]) & skip)]


def raw_values() -> set:
    """(value, file name) pairs that a numbered spec lists in a 'Raw values' table."""
    allowed = set()
    for spec in DESIGN.glob("[0-9][0-9]-*-spec.md"):
        in_table = False
        for line in read(spec).split("\n"):
            if line.startswith("#"):
                in_table = "raw values" in line.lower()
            elif in_table:
                row = RAW_ROW.match(line)
                if row:
                    allowed.add((row.group(1).strip().lower(), row.group(2).strip()))
    return allowed


def check_images(findings: list) -> None:
    for path in design_files():
        if path.suffix.lower() in IMAGE_EXT:
            findings.append("images: %s is an image file" % path.relative_to(ROOT).as_posix())


def check_hosts(findings: list) -> None:
    for path in design_files():
        if VENDOR in path.parents or path.suffix.lower() not in {".html", ".css", ".js", ".jsx"}:
            continue
        for number, line in enumerate(read(path).split("\n"), 1):
            if REMOTE_LOAD.search(line):
                findings.append("hosts: %s:%d loads from another host" % (path.relative_to(ROOT).as_posix(), number))


def check_literals(findings: list) -> None:
    allowed = raw_values()
    for path in sorted(DESIGN.glob("*.jsx")):
        for number, line in enumerate(strip_comments(read(path)).split("\n"), 1):
            found = HEX.findall(line) + LENGTH.findall(line)
            found += [m.group(0).rstrip("(") + "()" for m in COLOR_FN.finditer(line)]
            found += [m.group(1) + ": " + m.group(2) for m in NUMERIC_STYLE.finditer(line) if float(m.group(2)) not in (0.0, 1.0)]
            for value in found:
                if (value.lower(), path.name) not in allowed:
                    findings.append("literals: %s:%d has the literal %s (use a token, or list it as raw in the spec)" % (path.name, number, value))


def readme_prefixes(readme: str) -> dict:
    """section -> prefix, from the README's table of gallery sections."""
    prefixes = {}
    for line in readme.split("\n"):
        cells = [cell.strip().strip("`") for cell in line.strip().strip("|").split("|")]
        if len(cells) >= 3 and re.fullmatch(r"[a-z]{2,3}", cells[1]) and re.fullmatch(r"[a-z0-9-]+", cells[0]):
            prefixes[cells[0]] = cells[1]
    return prefixes


def check_boards(findings: list) -> None:
    index = read(DESIGN / "index.html")
    readme_path = ROOT / "README.md"
    readme = read(readme_path) if readme_path.is_file() else ""
    if not readme:
        findings.append("registered: README.md is missing")
    loaded = [src for src in SCRIPT_SRC.findall(index)]
    prefixes = readme_prefixes(readme)
    seen = {}
    for path in sorted(DESIGN.glob("*.jsx")):
        text = read(path)
        if path.name not in loaded:
            findings.append("registered: %s is not loaded by index.html" % path.name)
        if path.name not in readme:
            findings.append("registered: %s is not named in README.md" % path.name)
        if not text.lstrip().startswith("/*"):
            findings.append("heads: %s does not start with a comment that lists its boards" % path.name)
        lines = text.count("\n") + 1
        if lines > MAX_BOARD_LINES:
            findings.append("size: %s has %d lines (limit %d)" % (path.name, lines, MAX_BOARD_LINES))
        for section, board_id in BOARD_CALL.findall(text):
            match = BOARD_ID.match(board_id)
            if not match:
                findings.append("ids: %s in %s does not follow <prefix>-<screen>-<state>[-dark][-night][-tablet]" % (board_id, path.name))
            elif section not in prefixes:
                findings.append("ids: section '%s' (%s) is not in the README table" % (section, path.name))
            elif prefixes[section] != match.group(1):
                findings.append("ids: %s should start with '%s-' (section %s)" % (board_id, prefixes[section], section))
            if board_id in seen:
                findings.append("ids: %s is used twice (%s and %s)" % (board_id, seen[board_id], path.name))
            seen[board_id] = path.name
            if SECOND_VERSION.search(board_id):
                findings.append("versions: board %s is named like a second version" % board_id)
            if board_id not in text.split("*/", 1)[0]:
                findings.append("heads: %s is not listed in the head of %s" % (board_id, path.name))
    for src in loaded:
        if "/preview/out/" in src:
            continue  # fetched by preview/fetch_vendor.py, git-ignored
        if not (DESIGN / src).resolve().is_file():
            findings.append("registered: index.html loads %s, which does not exist" % src)
    if readme and readme.count("\n") + 1 > MAX_README_LINES:
        findings.append("size: README.md has %d lines (limit %d)" % (readme.count("\n") + 1, MAX_README_LINES))


def check_names(findings: list) -> None:
    for path in design_files():
        if VENDOR in path.parents:
            continue
        if SECOND_VERSION.search(path.stem):
            findings.append("versions: %s is named like a second version" % path.relative_to(ROOT).as_posix())
    for spec in DESIGN.glob("[0-9][0-9]-*-spec.md"):
        head = "\n".join(read(spec).split("\n")[:20])
        if not head.startswith("# ") or "Boards:" not in head or "Requirement ids:" not in head:
            findings.append("heads: %s needs a summary at the top (Boards:, Requirement ids:, New tokens:, New components:)" % spec.name)


def check_vendor(findings: list) -> None:
    if not VENDOR.is_dir():
        findings.append("vendor: claude-design/vendor/ is missing")
        return
    names = [p.name for p in VENDOR.iterdir() if p.is_file()]
    licences = [n for n in names if n.upper().startswith("LICENSE")]
    for name in names:
        if name in licences:
            continue
        version = re.search(r"\d+\.\d+\.\d+", name)
        if not version:
            findings.append("vendor: %s has no version in its name" % name)
            continue
        library = name.split("-" + version.group(0))[0].split("-variable")[0]
        if not any(library in licence for licence in licences):
            findings.append("vendor: no licence file for %s" % name)


def parse_tokens() -> dict:
    """selector -> {token: value}, for every rule block of tokens.css."""
    css = re.sub(r"/\*.*?\*/", "", read(DESIGN / "tokens.css"), flags=re.DOTALL)
    blocks = {}
    for selector, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        if "@font-face" in selector:
            continue
        declared = dict((name.strip(), value.strip()) for name, value in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", body))
        for part in selector.split(","):
            blocks.setdefault(part.strip(), {}).update(declared)
    return blocks


def resolve(name: str, scope: dict) -> str:
    value = scope.get("--" + name, "")
    for _ in range(8):
        ref = re.fullmatch(r"var\((--[\w-]+)\)", value)
        if not ref:
            break
        value = scope.get(ref.group(1), "")
    return value


def luminance(hex_color: str) -> float:
    digits = hex_color.lstrip("#")
    channels = [int(digits[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def ratio(first: str, second: str) -> float:
    high, low = sorted((luminance(first), luminance(second)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def check_contrast(findings: list, show: bool) -> None:
    blocks = parse_tokens()
    base = blocks.get(":root", {})
    scopes = []
    for theme in ("light", "dark"):
        scope = dict(base)
        scope.update(blocks.get('[data-theme="%s"]' % theme, {}))
        scopes.append(("theme " + theme, scope, THEME_PAIRS))
        for house in ("day", "night"):
            crossed = dict(scope)
            crossed.update(blocks.get('[data-house="%s"]' % house, {}))
            scopes.append(("theme %s, house %s" % (theme, house), crossed, CROSS_PAIRS))
    for house in ("day", "night"):
        scope = dict(base)
        scope.update(blocks.get('[data-house="%s"]' % house, {}))
        scopes.append(("house " + house, scope, HOUSE_PAIRS))
    for label, scope, pairs in scopes:
        for fg, bg, minimum in pairs:
            fg_value, bg_value = resolve(fg, scope), resolve(bg, scope)
            if not (re.fullmatch(r"#[0-9a-fA-F]{6}", fg_value) and re.fullmatch(r"#[0-9a-fA-F]{6}", bg_value)):
                findings.append("contrast: %s: %s on %s is not a plain colour in tokens.css" % (label, fg, bg))
                continue
            value = ratio(fg_value, bg_value)
            if show:
                print("  %-26s %-20s on %-10s %5.2f (needs %.1f)" % (label, fg, bg, value, minimum))
            if value < minimum:
                findings.append("contrast: %s: %s on %s is %.2f, needs %.1f" % (label, fg, bg, value, minimum))


def main() -> None:
    parser = argparse.ArgumentParser(description="Check the twinhaus design folder against its mechanical rules.")
    parser.add_argument("--contrast", action="store_true", help="also print every contrast ratio")
    args = parser.parse_args()

    findings = []
    check_images(findings)
    check_hosts(findings)
    check_literals(findings)
    check_boards(findings)
    check_names(findings)
    check_vendor(findings)
    check_contrast(findings, args.contrast)

    for finding in findings:
        print(finding)
    if findings:
        print("%d finding(s)" % len(findings))
        sys.exit(1)
    print("design folder: ok")


if __name__ == "__main__":
    main()
