---
type: guide
title: Lessons learned
description: Pitfalls found while building twinhaus and how they were solved, newest at the bottom.
tags: [lessons, pitfalls, tooling]
status: stable
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T20:40:00Z'
---

# Lessons learned

One section per lesson: what happened, why, what to do. Add new lessons at the bottom.

## The gitleaks-system pre-commit hook passes silently unless `pass_filenames: false` is set

- **What happened:** with the upstream `gitleaks-system` hook, a staged file full of fake
  secrets passed. pre-commit handed the staged file names to gitleaks, gitleaks treated the
  first one as the repository path, failed with a git error, scanned 0 bytes and reported
  "no leaks found" with exit code 0.
- **Fix:** `pass_filenames: false` on the hook in `.pre-commit-config.yaml`.
- **General lesson:** a secret scanner is only trusted after it has been seen to fail on a
  planted fake secret. Test every layer that way after changing it.

Context: [security decision](/decisions/0006-security-and-privacy.md).

## Claude Code hooks and settings are not inherited by subfolders

- **What happened:** project `.claude/settings.json` is read only from the folder Claude Code
  is launched in. A hook defined in the repo root does not run when launching in `wiki/`.
- **Fix:** the same small settings file and a thin hook wrapper in every launch folder; all
  logic in the shared `tools/claude_git_guard.py`.

Details: [Claude Code layout](/concepts/claude-code-layout.md).

## A hook can only inspect what is already staged

- **What happened:** a command such as `git add . && git commit` stages files after the
  PreToolUse hook has run, so the hook would check an outdated index.
- **Fix:** the guard refuses commands that stage and commit in one go, and `git commit -a`.
  Stage first, commit in a second command.

## Anchored patterns in .gitignore

- **What happened:** `.obsidian/workspace*.json` only matched in the repo root, because a
  pattern containing a slash is anchored to the folder of the `.gitignore` file. The vault
  is in `wiki/`.
- **Fix:** prefix with `**/` (now `**/.obsidian/*` with `!**/.obsidian/app.json`, so only the
  shared link settings are committed). Verify ignore rules with `git check-ignore -v <path>`.

## Windows consoles

- Tooling scripts print ASCII only; the default Windows console encoding cannot print many
  Unicode symbols and raises an error instead.
- `python3` may be a Microsoft Store alias on Windows. Scripts and docs call `python`.

## Lightmaps: hidden faces, mipmaps and coplanar faces

Found while building the [renderer](/concepts/renderer-architecture.md).

- **Coplanar faces bake black and flicker.** A wall piece whose top lay exactly on the floor
  produced black strips under doors. Fix: never emit geometry coplanar with another surface;
  door thresholds sit 6 mm above the floor.
- **Hidden faces show up when walls fade.** Faces buried inside the model bake to pure black
  and became visible through faded walls. Fix: texels that receive no light at all are
  filled with a neutral value when the lightmap is saved.
- **Mipmaps bleed across atlas islands.** Dark seams appeared on wall edges. Fix: no mipmaps
  on the lightmap texture.
- **three.js applies 1/PI to lightmaps.** A lightmap that stores radiance divided by surface
  color needs `lightMapIntensity = intensity * PI`.

## Node.js tooling on Windows

- `npm install` run from Git Bash failed in a package's postinstall script with "'node' is
  not recognized", although node was on the PATH. Fix: the Python wrapper
  (`3d-house-renderer/tools/_node.py`) passes a single PATH variable with node's folder first.
- esbuild refuses the target `safari14` for code that uses destructuring (it would have to
  work around a Safari bug). The viewer targets plain `es2020`.

## Blender 5.x from Python

- Find nodes by `bl_idname` (`ShaderNodeBsdfPrincipled`), not by display name.
- Run with `--factory-startup` and start from `read_factory_settings(use_empty=True)`, so user
  preferences and the default scene never leak into a build.
- The glTF exporter writes custom object properties as node `extras` (`export_extras=True`),
  which is how the viewer knows what a node is.

## An animation that never finishes blocks "idle"

- **What happened:** screenshots hung intermittently. A device ignored dim changes smaller
  than a tolerance, while the easing loop only stopped once the value reached its target. A
  small remaining difference therefore never closed, the viewer never became idle, and it
  kept rendering every frame.
- **Fix:** the setter accepts every change; only the easing loop decides when to snap to the
  target. The screenshot script also has a default timeout now, so a stuck step fails instead
  of hanging.
- **General lesson:** use one place to decide that an animation is finished, and give every
  automated wait a timeout.

## A guard that fails open is not a guard

Found by the security review of the whole repo; context in the
[security decision](/decisions/0006-security-and-privacy.md).

- **Claude Code blocks a tool call only on exit code 2.** A hook script that crashes exits
  with 1, which lets the command through. A syntax error in the guard therefore switched the
  protection off silently. Fix: the thin wrapper turns every non-zero result into 2, and the
  guard catches its own exceptions and blocks.
- **Matching command text is easy to get around by accident:** `git.exe push`,
  `bash -c "git push"`, git aliases, `git commit <path>`, and commands that create commits
  without the word commit (`merge`, `pull`, `rebase`). The guard now covers these and runs the
  full check, but it remains a safety net, not a sandbox.
- **Deny by default for what scanners cannot judge.** Images are blocked everywhere except an
  explicit allowlist, because no tool can tell a render of a real home from a test render.
- **General lesson:** after writing a protection, have someone else try to get around it,
  and test the failure path of the protection itself, not only its success path.

## Blender: `materials.clear()` resets per-face material slots

- **What happened:** wall finishes did not show. Faces had the right material slot numbers,
  but calling `mesh.materials.clear()` before appending the materials reset every face to slot 0.
- **Fix:** do not clear the material list of a freshly created mesh; just append.

## A geometry-only build removes the lightmap

- `tools/build.py --no-bake` deletes the existing lightmap, because it would no longer match.
  Do not use it just to refresh `manifest.json` after a full build; rebuild with the bake.

## Android WebView inside Compose shows a blank page

- **What happened:** the viewer was running (ready, WebGL available, rooms loaded) but nothing
  was visible. The canvas had a CSS height of 0.
- **Why:** a `WebView` created in an `AndroidView` factory has wrap-content layout parameters.
  In that mode the WebView lays the page out with zero height, so anything sized in percent
  of the page collapses, even though Compose gives the view its full size.
- **Fix:** set `layoutParams = ViewGroup.LayoutParams(MATCH_PARENT, MATCH_PARENT)` on the WebView.
- **How it was found:** the WebView's JavaScript console is not in logcat by default. A
  `WebChromeClient.onConsoleMessage` logger plus a one-line status probe
  (`evaluateJavascript` reporting ready state and canvas size) made the cause obvious.

## App build notes

- The first app build copies nothing by itself: the house model must be copied with
  `3d-house-renderer/tools/copy_to_app.py` before building, otherwise the app shows its
  "no house model" hint.
- The iOS Kotlin code can be type-checked on Windows
  (`./gradlew :shared:compileKotlinIosArm64`), which catches API mistakes without a Mac. It
  does not link or run there.
- Windows batch files must keep CRLF line endings; with `* text=auto eol=lf` in
  `.gitattributes`, add `*.bat text eol=crlf`.

## Right angles look skewed in an orthographic view that rotates

- **What happened:** while rotating the house in the app, the rooms did not feel square.
- **Why:** they are square. The camera is orthographic at about 35 degrees elevation, so a
  90 degree corner is drawn anywhere between 60 and 120 degrees on screen, depending on the
  rotation, and there is no perspective to tell the eye that this is depth. While dragging,
  that drawn angle changes continuously, which reads as the room shearing.
- **How to check instead of trusting the eye:**
  - `3d-house-renderer/tools/check_square.py` finds the two wall directions in a screenshot
    and undoes the projection. It works on desktop and phone screenshots and does not need
    to know the rotation.
  - A top view (`"elevation": 90` in a shots file) shows the floor plan undistorted, so the
    scale can be compared in both directions against known room sizes.
  - In the data: every wall segment of `house.json` should run along one of two perpendicular
    directions.
- **Pitfalls of measuring edges in a screenshot:**
  - Gradient directions on raw pixels lock on to the pixel staircase (an edge at 30 degrees
    reports 26.6 or 33.7). Blur first.
  - The blur creates a dark frame at the image border that counts as the strongest edge.
    Crop it away.
  - When one wall direction is level on screen, the other coincides with the upright wall
    edges. That rotation cannot measure the angle.
  - Measuring a room wall to wall along one pixel row fails when the row passes through a
    door opening. Pick rows and columns that end on walls.

## Testing taps in a view that zooms

- Tapping the same screen point twice is not tapping the same room twice: after the first tap
  the camera has moved and another room is under that point.
- Take the second point from a screenshot of the zoomed view, and compare the result with
  the home screenshot by pixel difference instead of by eye.

## A model that is fitted to the screen pulses while it rotates

- **What happened:** the camera fitted the bounding box of the house to the screen for every
  angle. A box is wider seen corner-on than face-on, so on a phone the house grew and shrank
  by up to 40 percent during one turn. This was a real part of "the rooms do not feel square
  when I rotate".
- **Fix:** fit the cylinder around the box. Its width on screen does not depend on the
  rotation, so the scale stays constant. The default corner view keeps its size, because
  there the box was already as wide as the cylinder.

## Camera transitions must end exactly on their target

- `a + (b - a) * 1` is not always `b` in floating point. A camera that ends a move on the
  interpolated value is a fraction of a pixel off, and "back where it started" is no longer
  the same picture. Assign the target at the end of the transition.
- The same in the render loop: the step that snaps an eased value onto its target changes
  materials, so that frame has to be drawn too.
- Comparing the canvas before and after (`toDataURL`, exact match) finds both mistakes.

## Testing multi-touch gestures without a finger

- **Desktop:** Playwright has no multi-touch API, but the DevTools command
  `Input.dispatchTouchEvent` sends real touch input to a page opened with `hasTouch`. Every
  call lists the fingers that are down. It can only lift all fingers at once; lifting one of
  two needs pointer events dispatched from a script. `3d-house-renderer/tools/check_gestures.py`
  does both.
- **Android emulator:** `adb shell input` is single-touch, and a Play Store image has no root
  for `sendevent`. The emulator console can inject raw multi-touch events without root:
  `adb emu event send 3:47:<slot> 3:57:<tracking id> 3:53:<x> 3:54:<y> 3:58:<pressure> 0:0:0`
  (type:code:value; x and y run from 0 to 32767 across the screen; tracking id -1 lifts the
  finger). Pressure must be above 0 or Android treats the finger as hovering. The kernel
  drops values that did not change, which is harmless.
- **Read both fingers before interpreting a gesture.** Pointer events arrive one finger at a
  time. Interpreting after each event sees one finger moved and the other not, which looks
  like a pinch at the start of every two-finger drag. Collect the positions and read the
  gesture once per frame.
- After a cold boot the emulator can show a "System UI isn't responding" dialog that swallows
  taps while the screenshots still look almost right. Look at a screenshot before trusting a
  test that reports "nothing changed".

## Lamps that can be switched must not change the shaders

- **What happened:** on a phone, switching lamps in some combinations made the WebView stop
  drawing. Each lamp had its own point light that was switched on and off, and the lamps
  that cast shadows changed with it.
- **Why:** three.js builds its shaders for the number of lights and shadow lights in the
  scene. Every new combination compiled a new set of shaders for every kind of material, and
  every lamp that ever cast a shadow kept its own shadow map. On a phone this ends in long
  stalls and in a lost graphics context.
- **Fix:** a fixed set of lamp lights, created once, always in the scene, lent to the lamps
  that are on (intensity 0 when unused; unused shadow lights are not redrawn). The number of
  shader programs stays constant: `python tools/check_lamps.py` switches lamps 48 times and
  compares `getState().shaderPrograms` before and after.
- **Also:** handle `webglcontextlost` (prevent the default) and `webglcontextrestored`.
  After a restore, textures come back from their images, but everything that was drawn on
  the graphics card is gone: the reflection environment has to be drawn again, and the clear
  color has to be set again.

## Lamp models are not lit by lamps

- Lamp light on small device models looks wrong: blocky shadows from low-resolution shadow
  maps on thin legs and cords, and a lamp that changes its look when another one is switched.
- Device materials therefore drop the direct light in their shader (`onBeforeCompile`, after
  `lights_fragment_end`) and keep the ambient light. They still cast shadows on the room.

## Ceiling lamps in a cutaway view

- With walls cut at about 1 m and a camera at 35 degrees, a lamp at the real ceiling height
  is drawn far beyond its room: 2.5 m of height move it about 3.6 m back on the floor.
- What works: hang ceiling lamps lower (shade at 1.3 to 1.5 m), which also keeps their light
  inside the room's walls, and show them only while their room is open. In the home view
  only their light shows. Hidden lamps must not cast shadows, or the light in the room
  changes when they appear.

## Two camera moves in a row

- "Leave the room" followed at once by "default angle" left the camera zoomed into the room:
  the second move started from the current state and kept the current framing, cancelling
  what the first move was heading for.
- A move that does not mention a value must keep the target of the running move, not the
  value of the moment. Test resets from inside a room, not only from the home view.

## Left and right in a photo of a wall

- A lamp ended up on the wrong side of a cabinet and facing the wrong way. The photo showed
  the cabinet on the left; on the plan, left was taken as west. The photo was taken facing
  south, where left is east.
- Before reading positions off a photo, decide which way the camera looked, and say so in
  the notes.

## A command that was interrupted may have run halfway

- A one-off patch script was applied twice after an interrupted command, because the first
  run had already changed one of two files. The result was a duplicated block and a syntax
  error.
- After an interruption, look at the state of the files before running anything again, and
  write one-off patch scripts so that a second run fails loudly instead of applying twice.

## Lamp light: bake it per lamp instead of lighting at runtime

- **What happened:** runtime point lights with shadow maps looked hard and flat, leaked light
  over the cut walls into the next room, and were the heaviest thing the viewer did.
- **What works:** bake every lamp alone into one channel of an extra lightmap (three lamps
  per RGB image) and let the viewer add `channel^2 * max * color * brightness`. Soft shadows
  and bounced light come for free, any number of lamps can be on, and brightness or color
  changes are a uniform, so they can fade smoothly.
- **Put the room back for the bake.** A dollhouse has no ceiling and low walls. For the lamp
  bakes only, add the wall parts above the cut (with the door and window openings) and a
  ceiling. Without them the light floods the neighbours; with them it also bounces off the
  ceiling as in a real room.
- **Calibration:** a Cycles point light of power P gives a baked diffuse value of
  P / (4 pi^2 d^2) at distance d. 30 W matches a viewer lamp of intensity 1.
- **Blotches on the walls:** light that reaches a wall by way of a shiny surface (a screen,
  chrome, a lacquered reflector) is rare and very bright per path. The denoiser turns those
  paths into soft blobs. For lamp bakes switch caustics off, clamp indirect light and use
  more samples than for daylight.
- **Store the square root.** Lamp light spans a wide range. `sqrt(value / max)` in 8 bits
  keeps the dim end smooth; values above `max` are over white on screen anyway.

## An effect drawn as a flat picture gets cut by the wall behind it

Sound rings around a speaker were cut off by the screen or wall behind it; heat above a
radiator sank into the wall.

- **Why:** a picture that always faces the camera (a sprite) stands at right angles to the
  line of sight. Seen from above, its upper half leans away from the camera, into whatever
  stands behind the device.
- **Do:** each frame, move the effect a little towards the camera (0.15 to 0.3 m along the
  line of sight). With a parallel projection this does not change where it appears on screen,
  only what it is in front of. Things that stand in front of the device still hide it, so
  nothing shines through walls.

## Paint on a wall has to fade with the wall

A device standing against a wall was invisible from some view corners although the wall
faded: a painted band on that wall stayed solid and, seen from behind, hid everything in
front of it.

- **Do:** export with every painted shape the name of the wall it is on (`wall` in the node
  extras), and give it the wall's fade in the viewer. Fade it out fully, not to glass: paint
  has no back.
- **Also:** a wall of the neighbouring room can hide a device when it crosses the line of
  sight, for example a short wall piece. The viewer now fades every wall that crosses the line
  from a device of the open room to the camera.

## Look at every device alone and close

Pictures of whole rooms did not show that a device was hidden behind a wall, that an effect
sat half a meter above its radiator, or that it was cut in half. A close-up per device did,
at once.

- **Do:** `tools/review_shots.py` renders a close-up of every radiator, speaker and robot at
  rest, working at two moments half a second apart, and working at night. Two moments show
  whether the animation moves and how.
- **Do:** check with pictures, not by eye, that an animation leaves nothing behind. The lamp
  check switches each device on, expects the picture to move, switches it off and expects
  exactly the starting picture.

## What reads as "working" without a word

- **Heating:** soft blobs of orange that drift up read as flames. Wavy lines that rise and
  fade, like the sign for "hot", read as heat at once. A slight warm tint of the radiator
  itself helps; at night it needs half the strength.
- **Cleaning:** a halo around a white dock was invisible by day. The robot leaving the dock
  and moving slowly on a pool of light is seen at once. The viewer does not know where the
  real robot is, so the movement stays right in front of the dock and only means "cleaning".
- **Any state animation** fades in and out. A hard start or stop is the first thing that
  feels cheap.

## Where the light of a lamp starts

A reflector lamp lit a patch the size of a plate, an uplight threw a round blob on the wall.

- **Why:** the lamp's light was baked from the middle of its bulb, and the lamp's own body
  shades the bake. A bulb deep in a reflector lights little more than the reflector.
- **Do:** let the model say where the light leaves it (an empty node `light_source`). In the
  mouth of a reflector the beam is wide and soft and reaches the floor. Deep in a cone it is a
  narrow fan that widens up the wall.

## Bright spots must keep their color, and glass must stay dark

- A wall right next to a warm lamp turned into a white bar. Limiting each color channel on
  its own makes every strong light white. Limit the brightness (the largest channel) and
  scale the color with it: the spot is bright and still warm.
- Walls that fade to glass in front of an open room caught the lamp light and stood there as
  milky, glowing boxes at night. A faded wall takes no lamp light, and at night it is half as
  visible as by day.
- Less bounce makes shadows. The lamp bakes use a dark ceiling and dark upper walls. With
  light ones the bounce filled every shadow of the furniture.

## Things fade as a whole

A grey bar floated in the air where a wall had faded, and thin bars where a cabinet had.

- **Why:** a wall with two finishes, or a cabinet with handles, is several meshes. The rule
  that fades what hides a device tested each mesh on its own. The trim and the handles were
  not in the line of sight and stayed solid.
- **Do:** decide per mesh, then give every mesh of the same wall or piece of furniture the
  lowest value found.

## Limit the lit surface, not the light

Limiting the lamp light itself left a white wall end as the brightest shape in the room,
because white sends back far more of the same light than wood. Limit the light times the
surface color instead: bright surfaces are held back, dark ones keep their full light.

## An animation needs a smallest size on screen

Heat lines that are right in a close-up are a few pixels in the whole-house view. Each
working animation knows the scale of the view and is drawn larger when zoomed out, up to a
limit, so it never falls under a readable size.

## A rendering feature that passes in the browser can still kill the phone's graphics driver

- **What happened:** the viewer with live sun, weather and garden passed every browser check
  and was built out over a whole day. On the first real phone the app closed or the 3D view
  went blank, and the cause was not found the same day.
- **General lesson:** put a new rendering technique (a shadow map, a new kind of texture, a
  texture read in a vertex shader) on the real phone as soon as its first version draws,
  before building on it. The browser checks say the code is right; only the phone says its
  driver agrees.

Details: [open investigation](/guides/viewer-crash-on-powervr-phone.md).

## Paint a canvas that becomes a texture on the processor

A 2D canvas is painted by the graphics card unless told otherwise. A texture painted with
thousands of small strokes crashed a phone's graphics driver that way, before the first
picture. Create such a canvas with `getContext("2d", { willReadFrequently: true })`: the
browser then paints it in memory. It is painted once, so the processor is fast enough
(`paintCanvas` in `3d-house-renderer/preview/viewer/src/shaderkit.js`).

## A switch for a test must remove the part, not hide it

Five test runs "without" a part proved nothing, because the part was only hidden and still
built its textures and shaders. When a part is suspected, the switch has to stop it from
being created. And a test on a phone counts only while the app is in front with the screen
on: a hidden WebView draws nothing, so it cannot fail.

## Run the unchanged version as often as the changed one

A whole evening went into finding which part of a new viewer crashed a phone. The old viewer
had been started once, had run, and counted as proof that the new one was at fault. When the
app was put back and the old viewer was started again, it crashed in exactly the same way,
four times in a row, and then stopped by itself. A failure that comes and goes cannot be
pinned on a change by one clean run of the old version: start both equally often, in turns,
before drawing a conclusion.

Details: [open investigation](/guides/viewer-crash-on-powervr-phone.md).
