#!/usr/bin/env python3
"""Mechanical lint for the twinhaus wiki (LLM-wiki + Open Knowledge Format v0.2).

Checks every concept page under wiki/ (excluding raw/ and dot-folders):
  - YAML frontmatter exists and has a non-empty `type` (OKF conformance)
  - `title` and `description` are present
  - decisions are named NNNN-slug.md and have a valid `decision_status`
  - internal links are standard markdown links with absolute paths from the
    wiki root (`/decisions/0001-x.md`), no [[wikilinks]], no relative links
  - link targets exist; public pages do not link into /private/
  - every page is listed in its folder's index.md, every folder in the root index
  - log.md headings follow `## [YYYY-MM-DD] ingest|query|lint|decision | Title`
  - orphan pages (no inbound link from another concept page) are reported as warnings

Examples:
    python tools/wiki_lint.py
    python tools/wiki_lint.py --fix      # add the leading "/" to links Obsidian wrote without it
    python tools/wiki_lint.py --strict   # warnings fail too

Exit code 0 = clean, 1 = errors (or warnings with --strict).
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from twinhaus_common import find_repo_root  # noqa: E402

RESERVED = {"index.md", "log.md"}
EXCLUDED_TOP = {"raw"}
DECISION_STATUSES = {"proposed", "accepted", "superseded"}
OKF_STATUSES = {"draft", "stable", "deprecated"}
LOG_HEADING = re.compile(r"^## \[\d{4}-\d{2}-\d{2}\] (ingest|query|lint|decision) \| \S.*$")
DECISION_NAME = re.compile(r"^\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$")
MD_LINK = re.compile(r"(?<!\!)\[[^\]\n]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")
WIKILINK = re.compile(r"\[\[[^\]\n]+\]\]")
FENCE = re.compile(r"^(```|~~~)")
INLINE_CODE = re.compile(r"`[^`\n]*`")
EXTERNAL = re.compile(r"^(?:[a-z][a-z0-9+.-]*:|#)", re.IGNORECASE)


class Findings:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, page: str, message: str) -> None:
        self.errors.append(f"{page}: {message}")

    def warn(self, page: str, message: str) -> None:
        self.warnings.append(f"{page}: {message}")


def wiki_pages(wiki: Path) -> list[Path]:
    """All markdown files that are part of the OKF bundle."""
    pages = []
    for path in sorted(wiki.rglob("*.md")):
        parts = path.relative_to(wiki).parts
        if any(part.startswith(".") for part in parts) or parts[0] in EXCLUDED_TOP:
            continue
        pages.append(path)
    return pages


def split_frontmatter(text: str) -> tuple[dict[str, str] | None, str]:
    """Return (top-level frontmatter keys, body). Minimal YAML reader: top-level scalars only."""
    if not text.startswith("---"):
        return None, text
    lines = text.splitlines()
    for index in range(1, len(lines)):
        if lines[index].strip() == "---":
            meta: dict[str, str] = {}
            for line in lines[1:index]:
                match = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", line)
                if match:
                    meta[match.group(1)] = match.group(2).strip().strip("'\"")
            return meta, "\n".join(lines[index + 1 :])
    return None, text


def prose_lines(body: str) -> list[str]:
    """Body lines with fenced code blocks removed and inline code blanked."""
    result, in_fence = [], False
    for line in body.splitlines():
        if FENCE.match(line.strip()):
            in_fence = not in_fence
            continue
        if not in_fence:
            result.append(INLINE_CODE.sub("", line))
    return result


def internal_links(body: str) -> list[str]:
    links = []
    for line in prose_lines(body):
        for target in MD_LINK.findall(line):
            if not EXTERNAL.match(target):
                links.append(target)
    return links


def fix_links(path: Path, wiki: Path) -> int:
    """Add the leading slash to links that resolve from the wiki root. Returns the number of fixes."""
    text = path.read_text(encoding="utf-8")
    count = 0

    def repair(match: re.Match[str]) -> str:
        nonlocal count
        target = match.group(1)
        clean = target.split("#", 1)[0]
        if EXTERNAL.match(target) or target.startswith(("/", ".")) or not clean:
            return match.group(0)
        if (wiki / clean).is_file():
            count += 1
            return match.group(0).replace(f"({target}", f"(/{target}", 1)
        return match.group(0)

    fixed = MD_LINK.sub(repair, text)
    if count:
        path.write_text(fixed, encoding="utf-8", newline="\n")
    return count


def lint(wiki: Path, findings: Findings) -> int:
    pages = wiki_pages(wiki)
    concept_pages = [page for page in pages if page.name not in RESERVED]
    inbound: dict[str, set[str]] = {f"/{page.relative_to(wiki).as_posix()}": set() for page in concept_pages}
    index_links: dict[Path, set[str]] = {}

    for page in pages:
        rel = f"/{page.relative_to(wiki).as_posix()}"
        is_private = rel.startswith("/private/")
        text = page.read_text(encoding="utf-8")
        meta, body = split_frontmatter(text)

        if page.name not in RESERVED:
            if meta is None:
                findings.error(rel, "missing YAML frontmatter")
                meta = {}
            if not meta.get("type"):
                findings.error(rel, "frontmatter `type` is required (OKF)")
            for key in ("title", "description"):
                if not meta.get(key):
                    findings.warn(rel, f"frontmatter `{key}` is missing")
            if meta.get("status") and meta["status"] not in OKF_STATUSES:
                findings.error(rel, f"`status` must be one of {sorted(OKF_STATUSES)} (use `decision_status` for ADR state)")
            if rel.startswith("/decisions/"):
                if not DECISION_NAME.match(page.name):
                    findings.error(rel, "decision files are named NNNN-kebab-case.md")
                if meta.get("decision_status") not in DECISION_STATUSES:
                    findings.error(rel, f"`decision_status` must be one of {sorted(DECISION_STATUSES)}")

        if WIKILINK.search("\n".join(prose_lines(body))):
            findings.error(rel, "uses [[wikilinks]]; use [Title](/path/from/wiki/root.md)")

        for target in internal_links(body):
            clean = target.split("#", 1)[0]
            if not clean:
                continue
            if not clean.startswith("/"):
                findings.error(rel, f"link `{target}` must be absolute from the wiki root (start with /); try --fix")
                continue
            if not (wiki / clean.lstrip("/")).exists():
                findings.error(rel, f"broken link `{target}`")
                continue
            if clean.startswith("/private/") and not is_private and clean != "/private/README.md":
                findings.error(rel, f"public page links into private folder: `{target}`")
            if page.name == "index.md":
                index_links.setdefault(page, set()).add(clean)
            elif clean in inbound and clean != rel:
                inbound[clean].add(rel)

    for page in concept_pages:
        rel = f"/{page.relative_to(wiki).as_posix()}"
        folder_index = page.parent / "index.md"
        if not folder_index.is_file() and rel.startswith("/private/"):
            pass  # the private index is git-ignored and absent in a fresh clone
        elif not folder_index.is_file():
            findings.error(rel, f"folder has no index.md ({folder_index.relative_to(wiki).as_posix()})")
        elif rel not in index_links.get(folder_index, set()):
            findings.error(rel, f"not listed in {folder_index.relative_to(wiki).as_posix()}")
        if not inbound[rel] and page.name not in {"README.md", "CLAUDE.md"}:
            findings.warn(rel, "orphan: no other page links to it")

    root_index = wiki / "index.md"
    for folder_index in sorted(wiki.glob("*/index.md")):
        rel = f"/{folder_index.relative_to(wiki).as_posix()}"
        if rel.startswith("/private/"):
            continue
        if rel not in index_links.get(root_index, set()):
            findings.error("/index.md", f"does not link to {rel}")

    log = wiki / "log.md"
    if log.is_file():
        for number, line in enumerate(log.read_text(encoding="utf-8").splitlines(), start=1):
            if line.startswith("## ") and not LOG_HEADING.match(line):
                findings.error("/log.md", f"line {number}: heading must be `## [YYYY-MM-DD] ingest|query|lint|decision | Title`")
    else:
        findings.error("/log.md", "missing")
    return len(pages)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Mechanical lint for the twinhaus wiki (frontmatter, links, indexes, log format).",
        epilog="Exit code 0 = clean, 1 = errors (or warnings with --strict).",
    )
    parser.add_argument("--fix", action="store_true", help='add the leading "/" to internal links that resolve from the wiki root')
    parser.add_argument("--strict", action="store_true", help="treat warnings as errors")
    args = parser.parse_args()

    wiki = find_repo_root() / "wiki"
    if args.fix:
        fixed = sum(fix_links(page, wiki) for page in wiki_pages(wiki))
        print(f"fixed {fixed} link(s)")

    findings = Findings()
    count = lint(wiki, findings)
    for message in findings.errors:
        print(f"[ERROR] {message}")
    for message in findings.warnings:
        print(f"[WARN]  {message}")
    print(f"wiki-lint: {count} file(s), {len(findings.errors)} error(s), {len(findings.warnings)} warning(s)")
    failed = findings.errors or (args.strict and findings.warnings)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
