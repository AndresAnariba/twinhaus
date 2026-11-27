"""Path setup shared by the renderer tools: makes the root tools and houselib importable."""

from __future__ import annotations

import sys
from pathlib import Path

RENDERER_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = RENDERER_ROOT.parent

for extra in (REPO_ROOT / "tools", RENDERER_ROOT / "renderer"):
    if str(extra) not in sys.path:
        sys.path.insert(0, str(extra))

SPEC_DIR = RENDERER_ROOT / "spec"
BLENDER_SCRIPTS = RENDERER_ROOT / "renderer"
PREVIEW_DIR = RENDERER_ROOT / "preview"
DEFAULT_HOUSE = RENDERER_ROOT / "model" / "house.json"
DEFAULT_ARTIFACTS = RENDERER_ROOT / "artifacts"
