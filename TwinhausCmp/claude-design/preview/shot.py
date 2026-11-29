#!/usr/bin/env python3
"""Render one twinhaus design board to a PNG, list the boards, or serve the gallery.

Usage:
  python claude-design/preview/shot.py --list
  python claude-design/preview/shot.py --board components/cp-buttons-states
  python claude-design/preview/shot.py --board overlays/ov-home-phone-night --theme dark --scale 2 --out x.png
  python claude-design/preview/shot.py --serve

A board ref is <section>/<board id>. Without --out the PNG goes to the git-ignored
claude-design/preview/out/<board id>-<theme>.png. Renders are reproducible: the fonts and
libraries are the pinned copies in claude-design/vendor/, boards hold fixed data. Babel is
not committed: when it is missing, this tool runs fetch_vendor.py, which downloads the
pinned version once and checks its SHA-256.

The tool serves two folders of the repository on 127.0.0.1 and nothing else:
claude-design/ (the boards) and docs/images/ (the committed renders of the example home).

Install once:
  pip install -r claude-design/preview/requirements.txt
  python -m playwright install chromium
"""

import argparse
import functools
import http.server
import pathlib
import re
import sys
import threading

import fetch_vendor

HERE = pathlib.Path(__file__).resolve().parent
DESIGN_ROOT = HERE.parent
DESIGN_DIR = DESIGN_ROOT / "design"
OUT_DIR = HERE / "out"
BOARD_CALL = re.compile(r"TH\.board\(\s*'([a-z0-9-]+)'\s*,\s*'([a-z0-9-]+)'")
SCRIPT_SRC = re.compile(r'<script[^>]*type="text/babel"[^>]*src="([^"]+\.jsx)"')
READY_TIMEOUT_MS = 30000


def repo_root() -> pathlib.Path:
    """The repository root: the first folder above this file that holds docs/images."""
    for folder in HERE.parents:
        if (folder / "docs" / "images").is_dir() and (folder / ".git").exists():
            return folder
    sys.exit("error: repository root not found (no folder above with .git and docs/images)")


def board_files() -> list:
    """The board files, in the order index.html loads them."""
    index = (DESIGN_DIR / "index.html").read_text(encoding="utf-8")
    return [DESIGN_DIR / name for name in SCRIPT_SRC.findall(index)]


def list_boards() -> list:
    """Every board ref (<section>/<board id>), read from the board files."""
    refs = []
    for path in board_files():
        if not path.is_file():
            sys.exit("error: index.html names a missing file: " + path.name)
        for section, board_id in BOARD_CALL.findall(path.read_text(encoding="utf-8")):
            refs.append(section + "/" + board_id)
    return refs


class Handler(http.server.SimpleHTTPRequestHandler):
    """Serves only the design folder and the example home's pictures."""

    allowed = ()

    def do_GET(self):  # noqa: N802 (name set by the base class)
        path = self.path.split("?", 1)[0]
        if ".." in path or not any(path.startswith(prefix) for prefix in self.allowed):
            self.send_error(404, "not served by the design render tool")
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        return


def start_server(root: pathlib.Path, port: int = 0):
    fetch_vendor.ensure(quiet=True)
    design_url = "/" + DESIGN_ROOT.relative_to(root).as_posix() + "/"
    Handler.allowed = (design_url, "/docs/images/test-house-")
    handler = functools.partial(Handler, directory=str(root))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d%sdesign/index.html" % (server.server_address[1], design_url)
    return server, base


def render(ref: str, out: pathlib.Path, theme: str, scale: float) -> None:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("error: playwright is missing. Run: pip install -r claude-design/preview/requirements.txt")

    refs = list_boards()
    if ref not in refs:
        sys.exit("error: unknown board '%s'. Run with --list to see the boards." % ref)

    server, base = start_server(repo_root())
    errors = []
    try:
        with sync_playwright() as play:
            browser = play.chromium.launch()
            page = browser.new_page(viewport={"width": 1400, "height": 1000}, device_scale_factor=scale)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
            page.on("requestfailed", lambda req: errors.append("request failed: " + req.url))
            page.emulate_media(reduced_motion="reduce")
            page.goto("%s?board=%s&theme=%s" % (base, ref, theme))
            try:
                page.wait_for_function("document.documentElement.dataset.ready", timeout=READY_TIMEOUT_MS)
            except Exception:
                sys.exit("error: the board did not finish loading. " + " | ".join(errors[:5]))
            if errors:
                sys.exit("error: the board has errors: " + " | ".join(errors[:5]))
            if page.evaluate("document.documentElement.dataset.ready") != "ok":
                sys.exit("error: the page does not know board '%s'" % ref)
            out.parent.mkdir(parents=True, exist_ok=True)
            page.locator("#shot").screenshot(path=str(out), animations="disabled", omit_background=True)
            browser.close()
    finally:
        server.shutdown()
    print("wrote " + str(out))


def serve() -> None:
    server, base = start_server(repo_root(), port=8765)
    print("gallery: " + base)
    print("one board: " + base + "?board=<section>/<board id>&theme=light|dark")
    print("Ctrl+C stops the server.")
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        server.shutdown()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Render one twinhaus design board to a PNG, list the boards, or serve the gallery.",
        epilog="Board refs are <section>/<board id>; --list prints them.",
    )
    parser.add_argument("--board", help="board ref, for example components/cp-buttons-states")
    parser.add_argument("--out", help="PNG to write (default: claude-design/preview/out/<board id>-<theme>.png)")
    parser.add_argument("--theme", choices=["light", "dark"], default="light", help="app theme (default: light)")
    parser.add_argument("--scale", type=float, default=1.0, help="pixels per dp (default: 1)")
    parser.add_argument("--list", action="store_true", help="print every board ref and exit")
    parser.add_argument("--serve", action="store_true", help="serve the gallery on http://127.0.0.1:8765")
    args = parser.parse_args()

    if args.list:
        for ref in list_boards():
            print(ref)
        return
    if args.serve:
        serve()
        return
    if not args.board:
        parser.error("give --board <section>/<board id>, --list or --serve")
    if args.scale <= 0 or args.scale > 4:
        parser.error("--scale must be above 0 and at most 4")
    out = pathlib.Path(args.out) if args.out else OUT_DIR / ("%s-%s.png" % (args.board.split("/")[-1], args.theme))
    render(args.board, out.resolve(), args.theme, args.scale)


if __name__ == "__main__":
    main()
