---
name: extract-video-frames
description: Extract still frames from the owner's walkthrough video with ffmpeg so they can be analyzed like photos. Use when a video was added to references/video/ or when a room needs more views than the photos give.
allowed-tools: Bash(python tools/extract_frames.py*), Bash(python ../tools/doctor.py*), Read, Glob
---

# extract-video-frames

Run in `3d-house-renderer/`. Frames are private and stay in `references/` (git-ignored).

## Inputs
- A video file in `references/video/` (`.mp4`, `.mov`, `.mkv`; anything ffmpeg reads).
- Optional: a time range and the interval between frames.

## Commands
```
python tools/extract_frames.py references/video/<file>                  # one frame every 2 s
python tools/extract_frames.py references/video/<file> --every 1.0      # denser
python tools/extract_frames.py references/video/<file> --start 00:00:30 --end 00:01:10 --every 0.5
```
ffmpeg comes from `ffmpegPath` in `config.local.json`; check with `python ../tools/doctor.py`.

## Steps
1. List `references/video/` and pick the video (ask if there are several and it is unclear).
2. Extract at the default interval.
3. Read a spread of frames. If the camera moves fast (motion blur, rooms skipped), extract
   again with a smaller `--every` for those time ranges.
4. Note in `wiki/private/reference-analysis.md` which frames show which room (from `index.txt`).

## Outputs
- `references/video/frames/<video-name>/frame_0001.jpg ...` and `index.txt` with timestamps.

## Done criteria
- Frames exist and cover every room that appears in the video.
- Blurry stretches were re-extracted more densely or noted as unusable.
- Nothing was written outside `references/` and `wiki/private/`.
