"""Shared helpers for twinhaus tooling scripts.

Import from any script in the monorepo:

    import sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).resolve().parents[N] / "tools"))
    from twinhaus_common import find_repo_root, load_local_config

Standard library only, Python 3.10+.
"""

from __future__ import annotations

import json
import shutil
from pathlib import Path

ROOT_MARKER = ".gitleaks.toml"
CONFIG_NAME = "config.local.json"
CONFIG_EXAMPLE_NAME = "config.local.example.json"


def find_repo_root(start: Path | None = None) -> Path:
    """Return the twinhaus repo root by walking up until the root marker is found."""
    here = (start or Path(__file__)).resolve()
    for candidate in [here, *here.parents]:
        if (candidate / ROOT_MARKER).is_file() and (candidate / "tools").is_dir():
            return candidate
    raise SystemExit(f"Could not find the twinhaus repo root (no {ROOT_MARKER}) above {here}")


def load_local_config(root: Path | None = None) -> dict:
    """Load config.local.json merged over the example defaults.

    Returns the defaults when config.local.json does not exist yet.
    Keys starting with "_" are comments and are dropped.
    """
    root = root or find_repo_root()
    merged: dict = {}
    for name in (CONFIG_EXAMPLE_NAME, CONFIG_NAME):
        path = root / name
        if path.is_file():
            with path.open(encoding="utf-8") as handle:
                merged.update(json.load(handle))
    return {key: value for key, value in merged.items() if not key.startswith("_")}


def resolve_tool(configured: str | None, default_name: str) -> str | None:
    """Resolve a tool to an executable path.

    `configured` may be an absolute path, a command name, or empty. Returns
    None when nothing runnable is found.
    """
    candidate = (configured or "").strip() or default_name
    as_path = Path(candidate).expanduser()
    if as_path.is_file():
        return str(as_path)
    return shutil.which(candidate)
