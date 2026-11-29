#!/usr/bin/env python3
"""Download the one library of the design folder that is not committed: Babel standalone.

Usage:
  python claude-design/preview/fetch_vendor.py           download if missing, then verify
  python claude-design/preview/fetch_vendor.py --check   only verify, exit 1 if missing or changed

Babel standalone 7.29.16 turns the JSX of the boards into JavaScript in the browser. Its
minified file holds version strings that the repository's private-address check reads as
IP addresses, so it is not committed. This script downloads exactly that version, checks
its pinned SHA-256, and stores it in the git-ignored claude-design/preview/out/vendor/.
A file with another hash is never kept. shot.py runs this script when the file is missing;
the gallery and every render then load the local copy and work offline.
Licence: claude-design/vendor/LICENSE-babel-standalone-7.29.16.txt (MIT).
"""

import argparse
import hashlib
import pathlib
import sys
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
TARGET_DIR = HERE / "out" / "vendor"
NAME = "babel-standalone-7.29.16.min.js"
SHA256 = "e326f8e677fb2f905e85d30dff71ff121e10c78d7ec23575f7c8d1f87d6666df"
SIZE = 3181938
SOURCES = (
    "https://cdn.jsdelivr.net/npm/@babel/standalone@7.29.16/babel.min.js",
    "https://unpkg.com/@babel/standalone@7.29.16/babel.min.js",
)
TIMEOUT_S = 60


def target() -> pathlib.Path:
    return TARGET_DIR / NAME


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def is_valid() -> bool:
    """True when the local file exists and has the pinned hash."""
    path = target()
    return path.is_file() and digest(path.read_bytes()) == SHA256


def download() -> bytes:
    problems = []
    for url in SOURCES:
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "design-vendor-fetch"})
            with urllib.request.urlopen(request, timeout=TIMEOUT_S) as response:
                data = response.read(SIZE + 1)
        except OSError as error:
            problems.append("%s: %s" % (url, error))
            continue
        if len(data) != SIZE or digest(data) != SHA256:
            problems.append("%s: the file does not match the pinned SHA-256" % url)
            continue
        return data
    raise SystemExit("error: could not get %s\n  %s" % (NAME, "\n  ".join(problems)))


def ensure(quiet: bool = False) -> pathlib.Path:
    """Make sure the verified file is in place; download it when it is missing or changed."""
    if is_valid():
        if not quiet:
            print("ok: " + str(target()))
        return target()
    data = download()
    TARGET_DIR.mkdir(parents=True, exist_ok=True)
    target().write_bytes(data)
    print("downloaded and verified: " + str(target()))
    return target()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Download Babel standalone 7.29.16 (pinned SHA-256) into claude-design/preview/out/vendor/.",
    )
    parser.add_argument("--check", action="store_true", help="only verify the local file; exit 1 if missing or changed")
    args = parser.parse_args()
    if args.check:
        if not is_valid():
            print("missing or changed: " + str(target()))
            sys.exit(1)
        print("ok: " + str(target()))
        return
    ensure()


if __name__ == "__main__":
    main()
