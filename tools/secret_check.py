#!/usr/bin/env python3
"""twinhaus secret and privacy check.

Two checks, used by every protection layer (pre-commit, the Claude Code hook,
the secret-check skill, CI):

1. Private paths: no file that belongs to the private house data or local
   configuration may be staged or tracked.
2. gitleaks: no secrets, tokens, Tailscale hostnames or private IPs in content.

Examples:
    python tools/secret_check.py --staged          # before a commit (default)
    python tools/secret_check.py --all             # tracked + untracked files and full history
    python tools/secret_check.py --staged --paths-only

Exit code 0 = clean, 1 = findings, 2 = the check itself could not run.
"""

from __future__ import annotations

import argparse
import fnmatch
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from twinhaus_common import find_repo_root, load_local_config, resolve_tool  # noqa: E402

# Folders whose contents are private. Mirrors .gitignore.
PRIVATE_DIRS = (
    "3d-house-renderer/references/",
    "3d-house-renderer/model/",
    "3d-house-renderer/artifacts/",
    "wiki/private/",
    # The app's copy of the generated artifacts (floor plan, room names, entity IDs).
    "TwinhausCmp/shared/src/commonMain/composeResources/files/house/",
)

# The only files allowed inside PRIVATE_DIRS (they show the structure to contributors).
ALLOWED_IN_PRIVATE_DIRS = frozenset(
    {
        "3d-house-renderer/references/README.md",
        "3d-house-renderer/references/house-plan/.gitkeep",
        "3d-house-renderer/references/rooms/.gitkeep",
        "3d-house-renderer/references/video/.gitkeep",
        "3d-house-renderer/references/style/.gitkeep",
        "3d-house-renderer/model/README.md",
        "3d-house-renderer/model/.gitkeep",
        "3d-house-renderer/artifacts/README.md",
        "3d-house-renderer/artifacts/.gitkeep",
        "wiki/private/README.md",
        "wiki/private/.gitkeep",
        "TwinhausCmp/shared/src/commonMain/composeResources/files/house/README.md",
    }
)

# File names that are private wherever they appear.
PRIVATE_NAME_PATTERNS = (
    ".env",
    ".env.*",
    "config.local.json",
    "settings.local.json",
    "CLAUDE.local.md",
    "house.json",
    "local.properties",
    "google-services.json",
    "GoogleService-Info.plist",
    "*.jks",
    "*.keystore",
    "*.p12",
    "*.pem",
    "*.key",
    "*.mobileprovision",
    "*.pfx",
    "id_rsa*",
    "id_ed25519*",
    ".npmrc",
    "credentials.json",
    # Home Assistant configuration that holds secrets or device lists
    "secrets.yaml",
    "known_devices.yaml",
    # 3D models, lightmaps and media: generated from, or recorded in, a real home
    "*.glb",
    "*.gltf",
    "*.blend",
    "house_lightmap.png",
    "*.mp4",
    "*.mov",
    "*.mkv",
    "*.heic",
    # Files that would switch the scanner off
    ".gitleaksignore",
)

# Path patterns (matched against the whole repo-relative path, lowercase).
PRIVATE_PATH_PATTERNS = ("*.obsidian/*", "*.storage/*", ".storage/*")
ALLOWED_PATHS = frozenset({"wiki/.obsidian/app.json"})

# Images can show a real home and no scanner can tell. Only listed locations may hold images.
IMAGE_SUFFIXES = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".svg", ".avif")
# Compared in lowercase. Keep this list short and specific: each entry is a reviewed exception.
ALLOWED_IMAGE_PREFIXES = (
    "docs/images/test-house-",  # screenshots of the procedural test house
    "twinhauscmp/androidapp/src/main/res/mipmap-",  # Android launcher icons
    "twinhauscmp/iosapp/iosapp/assets.xcassets/appicon.appiconset/",  # iOS app icon
)

# An inline marker that tells gitleaks to skip a line. Not allowed in this repo.
ALLOW_MARKER = "gitleaks:" + "allow"


def private_path_reason(rel_path: str) -> str | None:
    """Return why `rel_path` (posix, repo-relative) is private, or None if it is fine."""
    path = rel_path.replace("\\", "/")
    if path in ALLOWED_IN_PRIVATE_DIRS or path in ALLOWED_PATHS:
        return None
    lowered = path.lower()  # Windows and macOS file systems ignore case
    for folder in PRIVATE_DIRS:
        if lowered.startswith(folder.lower()):
            return f"inside private folder {folder}"
    name = lowered.rsplit("/", 1)[-1]
    for pattern in PRIVATE_NAME_PATTERNS:
        if fnmatch.fnmatchcase(name, pattern.lower()):
            return f"private file name ({pattern})"
    for pattern in PRIVATE_PATH_PATTERNS:
        if fnmatch.fnmatchcase(lowered, pattern):
            return f"private path ({pattern})"
    if name.endswith(IMAGE_SUFFIXES) and not lowered.startswith(ALLOWED_IMAGE_PREFIXES):
        return "image outside the allowed locations (" + ", ".join(ALLOWED_IMAGE_PREFIXES) + "*); it could show a real home"
    return None


def check_allow_markers(root: Path, paths: list[str], label: str) -> bool:
    """Fail when a file tells gitleaks to skip a line. Returns True when clean."""
    marker = ALLOW_MARKER.encode()
    hits = []
    for rel in paths:
        source = root / rel
        try:
            if source.is_file() and source.stat().st_size < 5_000_000 and marker in source.read_bytes():
                hits.append(rel)
        except OSError:
            continue
    if not hits:
        return True
    print(f"[FAIL] scanner bypass ({label}): {len(hits)} file(s) contain a gitleaks allow marker")
    for rel in hits:
        print(f"         {rel}")
    print("       Fix: remove the marker and the value it hides.")
    return False


def git_lines(root: Path, *args: str) -> list[str]:
    """Run a git command that prints NUL-separated paths and return them."""
    result = subprocess.run(
        ["git", "-C", str(root), *args],
        capture_output=True,
        check=False,
    )
    if result.returncode != 0:
        print(result.stderr.decode("utf-8", "replace"), file=sys.stderr)
        raise SystemExit(2)
    return [item for item in result.stdout.decode("utf-8", "replace").split("\0") if item]


def check_paths(paths: list[str], label: str) -> bool:
    """Print private-path violations. Returns True when clean."""
    violations = [(path, reason) for path in paths if (reason := private_path_reason(path))]
    if not violations:
        print(f"[OK]   private paths ({label}): {len(paths)} file(s) checked")
        return True
    print(f"[FAIL] private paths ({label}): {len(violations)} file(s) must never be committed")
    for path, reason in violations:
        print(f"         {path}  <- {reason}")
    print("       Fix: git restore --staged <file>  (or git rm --cached <file> if already tracked)")
    return False


def run_gitleaks(gitleaks: str, root: Path, args: list[str], label: str) -> bool:
    """Run gitleaks with the repo config. Returns True when clean."""
    command = [
        gitleaks,
        *args,
        "--config",
        str(root / ".gitleaks.toml"),
        "--redact",
        "--no-banner",
        "--no-color",
        "--verbose",
        "--exit-code",
        "1",
    ]
    result = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", errors="replace", check=False)
    if result.returncode == 0:
        print(f"[OK]   gitleaks ({label})")
        return True
    if result.returncode == 1:
        print(f"[FAIL] gitleaks ({label}) found possible secrets (values redacted):")
        print((result.stdout + result.stderr).strip())
        return False
    print(f"[ERROR] gitleaks ({label}) could not run (exit {result.returncode}):", file=sys.stderr)
    print((result.stdout + result.stderr).strip(), file=sys.stderr)
    raise SystemExit(2)


def scan_working_files(gitleaks: str, root: Path, files: list[str]) -> bool:
    """Scan the current content of non-ignored files by copying them to a temp folder.

    gitleaks' directory mode has no notion of .gitignore, and scanning the real
    tree would read private references and node_modules.
    """
    with tempfile.TemporaryDirectory(prefix="twinhaus-scan-") as temp:
        temp_root = Path(temp)
        for rel in files:
            source = root / rel
            if not source.is_file() or rel == ".gitleaks.toml":  # the config contains its own patterns
                continue
            target = temp_root / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
        return run_gitleaks(gitleaks, root, ["dir", str(temp_root)], "tracked + untracked files")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Check for private house data and secrets before committing or pushing.",
        epilog="Exit code 0 = clean, 1 = findings, 2 = the check could not run.",
    )
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument("--staged", action="store_true", help="check staged changes (default)")
    scope.add_argument(
        "--all",
        action="store_true",
        help="check all tracked and untracked (non-ignored) files plus the full git history",
    )
    parser.add_argument("--paths-only", action="store_true", help="skip gitleaks, only check private paths")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    root = find_repo_root()
    clean = True

    gitleaks = None
    if not args.paths_only:
        gitleaks = resolve_tool(load_local_config(root).get("gitleaksPath"), "gitleaks")
        if gitleaks is None:
            print("[ERROR] gitleaks not found. Install it (see README) or set gitleaksPath in config.local.json.", file=sys.stderr)
            return 2

    if args.all:
        tracked = git_lines(root, "ls-files", "-z")
        untracked = git_lines(root, "ls-files", "-z", "--others", "--exclude-standard")
        clean &= check_paths(tracked, "tracked")
        clean &= check_paths(untracked, "untracked, not ignored")
        clean &= check_allow_markers(root, tracked + untracked, "tracked + untracked files")
        if gitleaks:
            clean &= scan_working_files(gitleaks, root, tracked + untracked)
            clean &= run_gitleaks(gitleaks, root, ["git", str(root)], "git history")
    else:
        staged = git_lines(root, "diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z")
        clean &= check_paths(staged, "staged")
        clean &= check_allow_markers(root, staged, "staged")
        if gitleaks:
            clean &= run_gitleaks(gitleaks, root, ["git", "--pre-commit", "--staged", str(root)], "staged changes")

    if clean:
        print("secret-check: clean")
        return 0
    print("secret-check: FAILED - do not commit or push until this is fixed.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
