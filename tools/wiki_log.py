#!/usr/bin/env python3
"""Append an entry to wiki/log.md in the required format.

The log is append-only, newest entry last:

    ## [YYYY-MM-DD] ingest|query|lint|decision | Title
    - note
    - note

Examples:
    python tools/wiki_log.py --op decision --title "Use Tailscale for remote access" \
        --note "Added /decisions/0002-remote-access-tailscale.md"
    python tools/wiki_log.py --op lint --title "Weekly lint" --note "0 errors, 2 orphans fixed"

Show the latest entries:
    python tools/wiki_log.py --tail 5
"""

from __future__ import annotations

import argparse
import datetime
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from twinhaus_common import find_repo_root  # noqa: E402

OPERATIONS = ("ingest", "query", "lint", "decision")


def main() -> int:
    parser = argparse.ArgumentParser(description="Append an entry to wiki/log.md, or show the latest entries.")
    parser.add_argument("--op", choices=OPERATIONS, help="operation type")
    parser.add_argument("--title", help="short entry title (public: no private house facts)")
    parser.add_argument("--note", action="append", default=[], help="bullet line; repeat for several")
    parser.add_argument("--date", help="override the date (YYYY-MM-DD); default is today")
    parser.add_argument("--tail", type=int, metavar="N", help="print the last N entry headings and exit")
    args = parser.parse_args()

    log = find_repo_root() / "wiki" / "log.md"
    if args.tail is not None:
        headings = [line for line in log.read_text(encoding="utf-8").splitlines() if line.startswith("## [")]
        print("\n".join(headings[-args.tail :]))
        return 0

    if not args.op or not args.title:
        parser.error("--op and --title are required (or use --tail N)")
    title = " ".join(args.title.split())
    date = args.date or datetime.date.today().isoformat()
    datetime.date.fromisoformat(date)

    entry = [f"## [{date}] {args.op} | {title}", *[f"- {note.strip()}" for note in args.note], ""]
    existing = log.read_text(encoding="utf-8")
    separator = "" if existing.endswith("\n\n") else ("\n" if existing.endswith("\n") else "\n\n")
    with log.open("a", encoding="utf-8", newline="\n") as handle:
        handle.write(separator + "\n".join(entry))
    print(f"logged: {entry[0]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
