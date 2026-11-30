---
type: guide
title: Sun and weather viewer crashes on a PowerVR phone (open investigation)
description: The tests, results and hypotheses from 2026-11-28, when the viewer with live sun, weather and garden crashed or went blank on a Pixel 10, and how to continue in a second version.
tags: [viewer, webview, webgl, android, graphics-driver, crash, investigation]
status: draft
sources:
  - resource: /concepts/day-night-lighting.md
  - resource: /decisions/0005-3d-display-layer.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-30T12:30:00Z'
---

# Sun and weather viewer crashes on a PowerVR phone (open investigation)

The viewer with the live sun, the weather and the garden
([what it is](/concepts/day-night-lighting.md), bridge 1.6) passes every check in a desktop
browser. On the owner's phone it does not run: the app closes, or the 3D view goes blank.
The owner stopped the work on 2026-11-28 and moved the feature to a second version. This page
records what was tested, what came out, and what is still only a guess, so that the next
attempt starts from here.

**Not solved.** One of the three failures has a confirmed fix. The cause of the other two is
not known.

**Correction, later the same evening.** After the app was put back to the state from before
the feature (old viewer, old house files, old app code), failure C came back four times in
a row and then stopped by itself, with nothing changed in between (tests 11 and 12). So
**failure C is not caused by the sun and weather viewer.** It is a fault between the
WebView and this phone's graphics driver that comes and goes. Everything below that was
concluded from failure C has been revised; what was concluded from test 10 is void.

## The device

| | |
|---|---|
| Phone | Pixel 10, Android 17 |
| Graphics | PowerVR. OpenGL ES and Vulkan both come from the phone's own driver (`ro.hardware.egl` and `ro.hardware.vulkan` are `powervr`) |
| WebView | Android System WebView 157.0.8103.50 |
| How the WebView uses it | WebGL (three.js) runs on the OpenGL ES driver (`libGLESv2_powervr.so`). The WebView's own drawing, including a graphics-card 2D canvas, runs on Vulkan (`vulkan.powervr.so`). Both on the app's in-process graphics thread (`Chrome_InProcGp`) |

No other phone was tested. Whether a phone with another graphics chip has the problem is
not known.

## The three failures

| | What the owner sees | What the phone logs |
|---|---|---|
| A | The app closes about 4 seconds after start | Native crash, `SIGSEGV`, "stack pointer is not in a rw map; likely due to stack overflow", top frame `vulkan.powervr.so (IMG_vkCmdPipelineBarrier+236)` |
| B | The house appears, then the view is blank after the first touch, or as soon as rain, snow or wind is switched on. The app stays open | `Offscreen context lost via ARB/EXT_robustness. Reset status = GL_UNKNOWN_CONTEXT_RESET_KHR`, then `THREE.WebGLRenderer: Context Lost.` Just before it, in one run, two `MeshDepthMaterial` programs failed to link with an empty log |
| C | The app closes about 2.5 seconds after start | Native crash, `SIGSEGV` (read), `libGLESv2_powervr.so`: `glDrawElements` > `DrawElements` > `DrawElementsIndexBO` > `GLES3EmitState` > `LoadConstants` > `LoadTextureState` |

In B the picture stays on the screen until the next redraw, because the last drawn picture is
kept. That is why it looks as if touching it made it disappear.

## Tests and results

All on the phone, with the owner's house files, in the order they were run.

| # | What was running | Result |
|---|---|---|
| 1 | Viewer 1.6 as first built: garden on | Failure A |
| 2 | Same, with one part switched off per run: garden hidden (`surroundings=none`), sun shadow off, cloud texture without mipmaps, live sun off, fog off (5 runs) | Failure A every time. **These runs prove nothing about the parts:** at that time hiding the garden did not stop it from being built, so its textures were painted in every run |
| 3 | The viewer from before the feature (bridge 1.5), same house files | Ran. One run of 14 seconds, standing still, nobody touching it |
| 4 | Viewer 1.6, garden textures painted by the processor instead of the graphics card (`willReadFrequently`) | Failure A gone. Failure B within the first 7 pictures |
| 5 | Garden not built at all, sunny, standing still | Ran: 5 starts out of 5, one picture drawn each |
| 6 | As 5, then rain (`rainy`) | Failure B about 5 pictures later |
| 7 | As 5, then wind without rain (`windy`: wind trails and drifting cloud shadows) | Failure B. 167 pictures had been drawn when it was noticed |
| 8 | As 5, then snow | Failure B, but the run was disturbed (the app was not in front the whole time), so it does not count |
| 9 | As 5, the owner trying it by hand | "Weather is still making everything disappear" |
| 10 | Rain, snow and wind no longer read a texture in the vertex shader, and the outline of the house is uploaded as plain pixels instead of a canvas | Failure C at start, 2 starts out of 2. The weather was never reached. **Says nothing about the change:** see 11 |
| 11 | App put back to before the feature: viewer 1.5, the house files from before the feature, the app code from before the feature. Started by the owner, 40 minutes after test 10 | Failure C four times in a row, 3 to 10 seconds after start |
| 12 | The same as 11. Nothing was changed in between; only the phone's log was read | Ran: three starts in a row. One ran 57 seconds until it was closed by hand |

Tests that were prepared and **not run**, because the work stopped:

- The old viewer (1.5) while it draws continuously (rotating for 30 seconds). Test 3 only
  shows that it survives standing still.
- Viewer 1.6 without weather while it draws continuously.
- Viewer 1.6 with one always-present part removed per run: no shadow map for the sun, a plain
  shadow map (`BasicShadowMap`), a 1024 shadow map, no shadow on the ground, no fog, no cloud
  lookup, no live sun.
- Lamps switched on, with either viewer.
- The garden after test 4's fix, on its own.

## Hypotheses

| | Hypothesis | Status | For and against |
|---|---|---|---|
| H1 | Failure A comes from painting the garden's textures on a graphics-card 2D canvas. The thousands of brush strokes reach Vulkan as one batch, and the driver puts a list of that length on its stack | **Confirmed by its fix** (test 4). The mechanism is an inference | The crash is a stack overflow inside one Vulkan call. The registers at the crash hold 18136 and three times 18136, which fits a list of about 18000 entries. With processor-painted canvases it never came back |
| H5 | Failure C is a fault between the WebView and this phone's graphics driver that does not depend on the viewer's version. It comes and goes with the state of the phone, or with timing at start | **Supported** (tests 11 and 12). The cause behind it is unknown | For: the old viewer with the old house files crashed four times in a row and then ran three times, with nothing changed. From the first failure C on, all six starts of the next 43 minutes crashed, whichever viewer was installed. Leads, none checked: the phone had been up for almost 7 days and had gone through dozens of graphics crashes that evening; the WebView had fetched new experiment settings (`variations_seed`) a quarter of an hour before the first failure of the day; the first starts after an install are slower, which shifts the timing. Against: the owner had never seen it before that day |
| H2 | Failure B has a cause in viewer 1.6: something it always does, and 1.5 never did, upsets the phone's OpenGL ES driver, and every drawn picture can hit it. Weather only matters because it makes the viewer draw 24 pictures a second, while the still house draws one | Open, and weaker than first thought: failure C no longer counts for it (H5), and B may be H5 in another form | For: B was only ever seen with 1.6, and rain, snow and wind have little in common except that they keep the picture moving. Against: 1.5 was never made to draw continuously that evening, so the comparison is missing |
| H2a | The part in question is the sun's shadow map: a 2048 depth texture with comparison, read through `sampler2DShadow` by every material of the house. In 1.5 a shadow map existed only while a lamp was on | Open. First candidate under H2 | For: in failure B the shadow pass's own material (`MeshDepthMaterial`) was the first thing to fail. That may also be only a consequence of the lost context |
| H2b | Another always-present part: the shadow on the ground (`ShadowMaterial`), the cloud texture read by the house materials, the fog that is always switched on, or simply more textures per material | Open | Nothing for or against yet |
| H3 | Reading a texture in a vertex shader (rain, snow, wind trails and the garden's grass all did) resets the driver | Open, **untested** | For: all three kinds of weather did it. The change that removed it could not be judged: the phone was in failure C by then (H5) |
| H4 | Uploading a 2D canvas as a WebGL texture is the problem | Open, **untested** | Same as H3: removed in the same step |

Also not known: whether failure B is the same fault as failure C in a milder form (the
driver resetting the context instead of crashing). If it is, the sun and weather viewer may
have less to do with any of this than it looked, and tests 6 to 9 would have to be repeated
on a phone that is known to be in a good state.

## What was changed, and what it is worth

These changes are not on `main`. Since 2026-11-30 they are on the local branch
`v2-sun-weather`, together with the app's weather test panel, parked for the second version.
`main` keeps viewer 1.6 as it was committed.

| Change | Verified on the phone? |
|---|---|
| Canvases that become textures are created with `willReadFrequently` (`paintCanvas` in `shaderkit.js`) | Yes: failure A is gone |
| The garden is built only when it is asked for (`setSurroundings("grass")`); the default is the plain background | Yes for its purpose: nothing of the garden runs unless asked. It did not cure B |
| The outline of the house is read in the fragment shader, from a plain data texture | No. The phone was in failure C by then, for reasons that had nothing to do with it (test 11) |
| Night keeps a share of the direct light, so it is as bright as it was before the live sun | No. Desktop only |

## How to continue

0. **Find out about failure C before anything else**, with the old viewer only. Restart the
   phone, then count: how many of 20 starts crash, and does it change after a restart of the
   phone, after clearing the app's data, or with another WebView (developer options,
   "WebView implementation": the beta or dev channel)? Until the old viewer is known to be
   steady on the phone, no test of the new one means anything.
1. **Controls first.** Old viewer, drawing continuously. New viewer without weather, drawing
   continuously. Without these two nobody knows whether weather matters at all.
2. **One part at a time**, from the list of tests that were not run, starting with the
   sun's shadow map (H2a). Each variant several starts and 30 seconds of continuous drawing:
   the failures are not fully regular.
3. **If the shadow map is the cause:** try a shadow map that stores depth in a color texture
   and is compared in the shader (no `sampler2DShadow`), a plain one (`BasicShadowMap`), or
   bake the sun's shadows for a few positions of the sun instead of drawing them live.
4. **A second phone** with another graphics chip, to learn whether this is PowerVR only.
5. Until the cause is known, the live sun must not be the default on a phone. A house built
   with the sun in its lightmap (no `house.sun` in the manifest) runs without the sun's
   shadow map; whether viewer 1.6 is stable in that mode on this phone was not tested.
   Decided by the owner on 2026-11-30: the first app version ships the house with the sun
   baked in, and every viewer version is accepted only after it ran on the owner's phone
   (`3d-house-renderer/preview/viewer/ACCEPTANCE.md`, section 6).

## How the tests were done

- **Reading a failure:** `adb logcat`. The lines that matter are tagged `F/DEBUG` (a native
  crash with its stack) and `E/chromium` (a lost graphics context). The app forwards the
  viewer's console under the tag `TwinhausViewer`.
- **Trying variants without reinstalling:** the WebView of a debug build can be inspected
  from the computer. `adb forward tcp:<port> localabstract:webview_devtools_remote_<pid>`
  opens its DevTools port. A script (Playwright, `connectOverCDP`) can then call the bridge
  (`window.twinhaus.setWeather(...)`), ask whether the context is lost
  (`gl.isContextLost()`), serve another `viewer.js` in place of the app's, and change shader
  source before it is compiled. One variant takes about 20 seconds instead of a rebuild and
  an install.
- The scripts for this were throwaway and are not in the repository. A second attempt should
  make them a tool (`3d-house-renderer/tools/`), next to the browser checks.

Pitfalls met on the way:

- **A test counts only while the app is in front and the screen is on.** A WebView in the
  background draws nothing, so it cannot fail. Check the focused window
  (`adb shell dumpsys window`, `mCurrentFocus`) after every run. Several runs here were
  disturbed because the phone was in use at the same time.
- **Hiding a part is not removing it.** Tests 2 switched parts off that were still built.
  A switch for a test has to stop the part from being created.
- **After a crash at start nothing can attach.** Keep a build that is known to start as the
  base, and load the variants into it.
- **The failures are not fully regular.** One clean run proves little; count starts.
- **Run the unchanged version as often as the changed one.** The old viewer was started once
  that evening, saw no failure, and was taken as proof that the new one was at fault. When
  it was finally run again it crashed in the same way.

Related: [lessons learned](/guides/lessons-learned.md), the
[decision for a WebView](/decisions/0005-3d-display-layer.md).
