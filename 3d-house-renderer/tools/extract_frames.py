#!/usr/bin/env python3
"""Extract still frames from a walkthrough video with ffmpeg.

The frames land next to the other private references (git-ignored) and are
what the reference-analyst agent looks at instead of the video itself.

Examples:
    python tools/extract_frames.py references/video/walkthrough.mp4
    python tools/extract_frames.py references/video/walkthrough.mp4 --every 1.0 --width 1600
    python tools/extract_frames.py references/video/walkthrough.mp4 --start 00:00:30 --end 00:01:10 --every 0.5

Output: references/video/frames/<video-name>/frame_0001.jpg ... plus index.txt with timestamps.
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

import _paths  # noqa: F401  (sets up sys.path)

from twinhaus_common import load_local_config, resolve_tool


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract still frames from a walkthrough video (ffmpeg).")
    parser.add_argument("video", type=Path, help="path to the video file")
    parser.add_argument("--every", type=float, default=2.0, help="seconds between frames (default 2.0)")
    parser.add_argument("--width", type=int, default=1920, help="maximum frame width in pixels; never upscales (default 1920)")
    parser.add_argument("--start", help="start time, e.g. 00:00:30")
    parser.add_argument("--end", help="end time, e.g. 00:01:10")
    parser.add_argument("--out", type=Path, help="output folder (default: <video folder>/frames/<video name>/)")
    args = parser.parse_args()

    if not args.video.is_file():
        print(f"[ERROR] video not found: {args.video}", file=sys.stderr)
        return 2
    if args.every <= 0:
        parser.error("--every must be greater than 0")
    ffmpeg = resolve_tool(load_local_config().get("ffmpegPath"), "ffmpeg")
    if ffmpeg is None:
        print("[ERROR] ffmpeg not found. Install it or set ffmpegPath in config.local.json.", file=sys.stderr)
        return 2

    out = args.out or args.video.parent / "frames" / args.video.stem
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("frame_*.jpg"):
        old.unlink()

    command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y"]
    if args.start:
        command += ["-ss", args.start]
    if args.end:
        command += ["-to", args.end]
    command += [
        "-i", str(args.video),
        "-vf", f"fps=1/{args.every},scale='min({args.width},iw)':-2",
        "-q:v", "2",
        str(out / "frame_%04d.jpg"),
    ]
    result = subprocess.run(command, check=False)
    if result.returncode != 0:
        print("[ERROR] ffmpeg failed.", file=sys.stderr)
        return 1

    frames = sorted(out.glob("frame_*.jpg"))
    lines = [f"{frame.name}\tapprox. {index * args.every:.1f} s after {args.start or 'start'}" for index, frame in enumerate(frames)]
    (out / "index.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"[frames] {len(frames)} frame(s) every {args.every} s -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
