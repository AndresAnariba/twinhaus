# twinhaus

Your home as an interactive 3D dollhouse. A Compose Multiplatform smart-home app for Home Assistant, with an AI-generated digital twin.

twinhaus shows your home as an isometric 3D model and controls it through
[Home Assistant](https://www.home-assistant.io/): tap a lamp to switch it, set its color and
watch the 3D lamp light up in exactly that color, see which radiators heat and which speakers
play. The 3D model is not drawn by hand. [Claude Code](https://code.claude.com/docs) builds it
from your floor plan, your robot vacuum's map, photos and a walkthrough video.

| By day | At night, every lamp on, radiators heating, speakers playing, the robot cleaning |
|---|---|
| ![The invented example home by day, seen from above at an angle](docs/images/test-house-home.png) | ![The same home at night with all lamps on and the devices working](docs/images/test-house-night.png) |

*An invented flat of 88 m2. The project's agents built it from two drawn pictures only, a
[floor plan](docs/images/test-house-floor-plan.png) and a [style sheet](docs/images/test-house-style.png),
the same way they build a real home from its plan and photos:
[how it was made](3d-house-renderer/examples/example-home/README.md).*

> **Status: early, work in progress.** The asset pipeline and the 3D viewer work end to end.
> The app (`TwinhausCmp/`) shows the 3D home with its gestures; its screens are being
> specified and designed through [its harness of agents](TwinhausCmp/harness/README.md), and it
> is not connected to Home Assistant yet.

## How it works

```
references              house.json              Blender                 artifacts               app
floor plan,        ->   single source      ->   headless build     ->   house.glb,         ->   Compose Multiplatform
vacuum map,             of truth                + lightmap bake         device .glb files,      (Android + iOS)
photos, video           (walls, rooms,                                  manifest.json,          + Home Assistant
                        furniture, devices)                             three.js viewer
```

1. You put **references** of your home into a git-ignored folder.
2. Claude Code turns them into **`house.json`**: walls, rooms, doors, windows, the essential
   furniture and every smart device, in meters.
3. **Blender** runs headless, builds the geometry and bakes soft daylight into a lightmap.
   Devices are exported as separate models so their state stays dynamic.
4. The **artifacts** folder (models, a manifest, a three.js viewer with a JavaScript bridge)
   is copied into the app.
5. The **app** shows the dollhouse under a native UI and talks to Home Assistant.

### Repository structure

| Path | Content |
|---|---|
| [`3d-house-renderer/`](3d-house-renderer/README.md) | The pipeline: schemas, Blender scripts, tools, the three.js viewer |
| [`TwinhausCmp/`](TwinhausCmp/README.md) | The Compose Multiplatform app, built through its own harness of agents |
| [`wiki/`](wiki/README.md) | The project's knowledge base: decisions, concepts, guides. Maintained by Claude Code, viewed in Obsidian |
| [`tools/`](tools/README.md) | Shared scripts: `doctor.py`, the secret check, wiki helpers |
| `.claude/` | Claude Code configuration shared by all folders: skills, agents, the git guard hook |
| `.github/workflows/` | The secret-scan workflow |
| `docs/images/` | The invented example home: its two reference pictures and two renders |
| `CLAUDE.md` | The shared rules Claude Code follows in this repo |

## Prerequisites

| Tool | Version | Used for |
|---|---|---|
| Git | any recent | Version control |
| Python | 3.10 or newer | All tooling scripts |
| Node.js | LTS (22.20 or newer) | Bundling the three.js viewer, Playwright screenshots, installing OpenSpec |
| Blender | 5.3 (the version the pipeline was built and verified with) | Building the 3D model and baking light, always headless |
| ffmpeg | any recent | Extracting frames from the walkthrough video |
| gitleaks | 8.19 or newer | Secret scanning before every commit |
| pre-commit | any recent | Runs the secret checks as a git hook |
| Claude Code | current | Builds and maintains the model, the pipeline and the wiki |
| OpenSpec | 1.17 or newer | The app's specifications, written in phase 1 of the [app harness](TwinhausCmp/harness/README.md) |
| Android CLI | current | The app harness: running the app on an emulator or phone for the smoke check, Android documentation lookups |
| Obsidian | optional | Reading the wiki |

Python packages (`jsonschema`) and npm packages (three.js, esbuild, Playwright) are pinned in
`3d-house-renderer/requirements.txt` and `3d-house-renderer/preview/package.json`.

OpenSpec and the Android CLI are only needed to work on the app (`TwinhausCmp/`). The app also
needs Android Studio (it brings the JDK and the Android SDK).

## Installation

### Windows

In PowerShell or Windows Terminal:

```
winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
winget install --id Python.Python.3.12 -e --accept-source-agreements --accept-package-agreements
winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
winget install --id BlenderFoundation.Blender -e --accept-source-agreements --accept-package-agreements
winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
winget install --id Gitleaks.Gitleaks -e --accept-source-agreements --accept-package-agreements
winget install --id Obsidian.Obsidian -e --accept-source-agreements --accept-package-agreements
```

**Open a new terminal** so the new tools are on the `PATH`, then:

```
python -m pip install pre-commit
```

For the app (`TwinhausCmp/`), also:

```
npm install -g @fission-ai/openspec@latest
winget install --id Google.AndroidCLI -e --accept-source-agreements --accept-package-agreements
```

Without winget, the Android CLI has an installer for the current user (in `cmd`, not PowerShell):
`curl.exe -fsSL https://dl.google.com/android/cli/latest/windows_x86_64/install.cmd -o "%TEMP%\i.cmd" && "%TEMP%\i.cmd"`.

- **If `python` opens the Microsoft Store:** go to Settings → Apps → Advanced app settings →
  App execution aliases and turn off the two "App Installer" entries for `python.exe` and
  `python3.exe`.
- **Finding the Blender path:** it is not added to the `PATH`. The default location is
  `C:\Program Files\Blender Foundation\Blender <version>\blender.exe`. You can also
  right-click the Blender shortcut in the Start menu → Open file location → Properties → Target.
- Claude Code runs shell commands through Git Bash, which comes with Git for Windows.

### macOS

With [Homebrew](https://brew.sh/):

```
brew install git python node ffmpeg gitleaks pre-commit
brew install --cask blender obsidian
```

For the app (`TwinhausCmp/`), also:

```
brew install openspec
brew tap android/tap
brew install android-cli
```

- **Blender path:** `/Applications/Blender.app/Contents/MacOS/Blender`
- The scripts and hooks call `python`. If only `python3` exists on your `PATH`, add Homebrew's
  unversioned shims: `export PATH="$(brew --prefix python)/libexec/bin:$PATH"` in your shell profile.

### Linux

Debian / Ubuntu:

```
sudo apt update
sudo apt install git python3 python3-pip python-is-python3 pipx nodejs npm ffmpeg
pipx install pre-commit
```

Fedora:

```
sudo dnf install git python3 python3-pip pipx nodejs ffmpeg-free
pipx install pre-commit
```

- **Blender:** distribution packages are often outdated. Use the official tarball from
  [blender.org](https://www.blender.org/download/) (unpack it, for example to `/opt/blender`,
  and point `blenderPath` at the `blender` binary inside), or Flatpak
  (`flatpak install flathub org.blender.Blender`) or Snap (`sudo snap install blender --classic`).
- **gitleaks:** download the release binary from
  [github.com/gitleaks/gitleaks/releases](https://github.com/gitleaks/gitleaks/releases) and
  put it on your `PATH`, or `go install github.com/zricethezav/gitleaks/v8@latest`.
- **Node.js:** if your distribution's version is older than 22.20, install the LTS release from
  [nodejs.org](https://nodejs.org/) or with a version manager.
- **For the app (`TwinhausCmp/`):** OpenSpec with `npm install -g @fission-ai/openspec@latest`,
  and the Android CLI with its installer for the current user:
  `curl -fsSL https://dl.google.com/android/cli/latest/linux_x86_64/install.sh | bash`.
  On Debian and Ubuntu it also comes as the apt package `android-cli` (instructions on the
  [download page](https://developer.android.com/tools/agents/android-cli/download)).
- **pre-commit:** use `pipx` as shown where `pip install` is restricted (externally managed
  Python environments).
- The scripts and hooks call `python`. On Debian and Ubuntu `python-is-python3` provides it;
  on Fedora `python` already points to Python 3.

### Claude Code

Install it for your operating system as described in the official documentation:
[code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup).

### OpenSpec and the Android CLI

Both are needed only for the app. Official instructions and other ways to install them:
[openspec.dev/docs/installation](https://openspec.dev/docs/installation) and
[developer.android.com/tools/agents/android-cli/download](https://developer.android.com/tools/agents/android-cli/download).
Check them with:

```
openspec --version
android --version
```

## First-time setup

```
git clone https://github.com/AndresAnariba/twinhaus.git
cd twinhaus
```

1. **Use a GitHub noreply email** for your commits in this clone, so your private address
   does not end up in a public history. You find yours under GitHub → Settings → Emails.

   ```
   git config --local user.email "<id>+<username>@users.noreply.github.com"
   ```

2. **Install the git hook** that runs the secret checks before every commit:

   ```
   pre-commit install
   ```

3. **Create your local configuration.** Copy `config.local.example.json` to
   `config.local.json` (git-ignored) and set `blenderPath` to your Blender executable. The
   other tools can stay as plain command names if they are on your `PATH`.

4. **Install the renderer's Python dependency:**

   ```
   python -m pip install -r 3d-house-renderer/requirements.txt
   ```

5. **Verify your setup** (next section).

## Verify your setup

```
python tools/doctor.py
```

The doctor checks every tool and version, reads `config.local.json`, checks the git hook and
your commit email, and prints a concrete fix for everything that is missing.

For the app, the harness has its own check. In `TwinhausCmp/` (Git Bash on Windows):
`bash scripts/doctor.sh`. It checks Java, OpenSpec, the Android CLI, `adb` and the design folder.

Then run the whole pipeline once on the built-in test house:

```
cd 3d-house-renderer
python tools/smoke_test.py
```

The first run installs the pinned npm packages and downloads a headless Chromium for the
screenshots. It ends with `[smoke] PASSED` and the path to the generated screenshots.

To build your own home, continue with [3d-house-renderer/README.md](3d-house-renderer/README.md).

## Privacy notice

**This repository never contains a real house.** The code is public; your home stays on your
machine. The following is git-ignored and additionally blocked by the secret checks:

| Git-ignored | Why |
|---|---|
| `3d-house-renderer/references/` | Your floor plan, vacuum map, photos and video |
| `3d-house-renderer/model/` (`house.json`) | It is your floor plan as data, with your Home Assistant entity IDs |
| `3d-house-renderer/artifacts/` | The generated models, manifest and preview renders reveal the floor plan |
| `wiki/private/` | Notes about your rooms, devices and network |
| `config.local.json`, `.env*`, keystores, `local.properties`, `google-services.json`, `GoogleService-Info.plist` | Local paths and credentials |

Ignored folders keep a `README.md` so the structure stays visible. Everything shown in this
repo uses invented data: the example home in the screenshots, and a procedural test house in
the tests.

Home Assistant URLs and tokens, Tailscale hostnames, IP addresses and Wi-Fi names never
belong in the repo either. Several independent layers enforce this (ignore rules, a
pre-commit hook with gitleaks, a GitHub Action, a Claude Code hook); see [SECURITY.md](SECURITY.md).

## Working with Claude Code

You can launch Claude Code in the repo root or in any of the three subfolders. The shared
rules (`CLAUDE.md`) and the shared skills and agents apply everywhere; each subfolder adds its own.

| Launch in | Skills | Agents |
|---|---|---|
| anywhere | `secret-check`, `wiki-ingest` | `security-reviewer` |
| `3d-house-renderer/` | `extract-video-frames`, `trace-floor-plan`, `build-house`, `bake-lighting`, `add-device`, `add-furniture`, `build-viewer`, `render-preview`, `visual-qa-loop`, `package-artifacts` | `reference-analyst`, `plan-tracer`, `model-builder`, `device-modeler`, `viewer-builder`, `visual-qa`, `artifact-publisher` |
| `wiki/` | `wiki-query`, `wiki-lint` | `wiki-maintainer` |
| `TwinhausCmp/` | added when the app is set up | added when the app is set up |

A git guard hook is active in every folder: when Claude Code runs `git commit` or `git push`,
the secret check runs first and blocks the command if it finds private files or secrets.

The project's requirements are written down in the
[product vision](wiki/concepts/product-vision.md); decisions and lessons are in the [wiki](wiki/README.md).

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, in particular the
privacy rules: no real home ever enters the repository.

## Security

How private data is protected, what to do if something leaked, and how to report a
vulnerability: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
