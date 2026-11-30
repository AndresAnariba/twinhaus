# Wiki log

Append-only, newest entry last. Format: `## [YYYY-MM-DD] ingest|query|lint|decision | Title`.
Append with `python tools/wiki_log.py`. Show recent entries with `python tools/wiki_log.py --tail 5`.

## [2026-11-27] ingest | Seed: product vision
- Added /concepts/product-vision.md (owner's requirements, in full) and the derived /concepts/vision-checklist.md

## [2026-11-27] ingest | Sources: LLM-wiki pattern, Open Knowledge Format v0.2, planning brief
- Added /sources/karpathy-llm-wiki.md, /sources/open-knowledge-format.md, /sources/planning-brief.md

## [2026-11-27] decision | 0001-0004, 0006 accepted; 0005 proposed
- Backend (Home Assistant OS on Raspberry Pi 3 B), remote access (Tailscale), app API (REST + WebSocket, long-lived token), 3D pipeline, security and privacy
- 0005 3D display layer is PROPOSED only: three.js in a WebView versus native engines

## [2026-11-27] decision | 0007 Wiki format: LLM-wiki pattern + OKF v0.2
- Owner approved OKF v0.2 and the LLM-wiki log format; deviations documented in the decision

## [2026-11-27] ingest | Components and guides
- Added components: home-assistant, tailscale, homematic-ip, philips-hue, sonos, xiaomi-robot-vacuum-x10
- Added guides: home-assistant-setup-checklist (draft), lessons-learned; concept: claude-code-layout
- Created private placeholders for house, device inventory and network (git-ignored)

## [2026-11-27] lint | Initial lint after seeding
- 0 errors, 0 warnings

## [2026-11-27] decision | 0001 corrected: the board is a Raspberry Pi 3 Model B+
- Owner confirmed Model B+ (the brief said Model B). Updated /decisions/0001-backend-home-assistant-os.md, /components/home-assistant.md and the decisions index. Decision unchanged.

## [2026-11-27] decision | 0006 clarified: pushes need the owner's explicit authorization each time
- Updated /decisions/0006-security-and-privacy.md and the root CLAUDE.md

## [2026-11-27] ingest | Renderer foundation: schemas, Blender build, viewer, smoke test
- Added /concepts/renderer-architecture.md; linked from /decisions/0004-3d-pipeline.md
- Added lessons on lightmaps, Node.js tooling on Windows and Blender 5.x to /guides/lessons-learned.md

## [2026-11-27] decision | Vision extended: lamps look really on, small animations for speaker and radiator
- Owner added two requirements; recorded in /concepts/product-vision.md and /concepts/vision-checklist.md
- Implemented in the viewer: lamp light with shadows, setDaylight, sound rings, rising warmth; see /concepts/renderer-architecture.md

## [2026-11-27] decision | App folder renamed to TwinhausCmp
- The owner renamed cmp-app/ to TwinhausCmp/. Updated the root CLAUDE.md, SECURITY.md, hook wrappers and wiki pages

## [2026-11-27] ingest | Renderer agents and skills, TwinhausCmp docs
- Added 7 agents and 10 skills under 3d-house-renderer/.claude/, the renderer CLAUDE.md and READMEs, and TwinhausCmp/CLAUDE.md and README.md (docs only, no app code)

## [2026-11-27] lint | Final security review of the whole repo
- Verdict: nothing private in files, images or history. Guard and private-path check hardened after the review (fail closed, wider command coverage, image allowlist)
- Updated /decisions/0006-security-and-privacy.md and /guides/lessons-learned.md

## [2026-11-27] ingest | Renderer: wall finishes, decor, glazed doors, camera corner, more furniture
- Updated /concepts/renderer-architecture.md and /guides/lessons-learned.md
- First real house traced and built; details are in the private wiki

## [2026-11-27] ingest | Renderer: surface patterns and detailed furniture
- Updated /concepts/renderer-architecture.md

## [2026-11-27] ingest | Renderer: per-segment wall heights, window frames, ground shadow, rugs and plants
- Updated /concepts/renderer-architecture.md

## [2026-11-27] decision | 0005: first app screen implemented as a WebView (still proposed)
- Owner asked for a rotatable WebView screen; implemented as option A. Updated /decisions/0005-3d-display-layer.md

## [2026-11-27] ingest | Renderer realism pass; app WebView screen
- Updated /concepts/renderer-architecture.md and /guides/lessons-learned.md (Android WebView in Compose, app build notes)

## [2026-11-27] ingest | Second tap leaves a room; right-angle check
- Bridge 1.1 (setView, roomTapped.wasFocused). Updated /concepts/product-vision.md, /concepts/vision-checklist.md and /guides/lessons-learned.md (orthographic rotation looks skewed, tools/check_square.py, testing taps)

## [2026-11-27] ingest | Viewer camera gestures: tilt, zoom, double tap
- Bridge 1.2. Updated /concepts/product-vision.md (owner additions), /concepts/vision-checklist.md, /concepts/renderer-architecture.md and /guides/lessons-learned.md (constant size while rotating, exact transition ends, testing multi-touch). Updated private house notes

## [2026-11-27] ingest | Parked idea: day and night with the real sun
- New page /concepts/day-night-lighting.md (owner idea, parked until the app is connected to Home Assistant). Linked from /concepts/product-vision.md, /concepts/renderer-architecture.md, /concepts/index.md and /guides/home-assistant-setup-checklist.md

## [2026-11-28] ingest | Lamps, ceiling devices, lamp light pool, day and night
- Schema 1.1 (device mount), bridge 1.3. Updated /concepts/product-vision.md (owner additions), /concepts/vision-checklist.md, /concepts/renderer-architecture.md, /concepts/day-night-lighting.md and /guides/lessons-learned.md. Updated private device notes

## [2026-11-28] decision | Engine comparison prototype; weather and surroundings wish
- Owner wish recorded in /concepts/day-night-lighting.md and /concepts/product-vision.md (grass, wind, rain, snow, premium feel). /decisions/0005-3d-display-layer.md: a native Android prototype is built next to the WebView viewer to compare; decision stays proposed

## [2026-11-28] decision | 3D display layer: WebView accepted
- /decisions/0005-3d-display-layer.md is accepted: the owner stays with three.js in a WebView. The native prototype is parked on a local branch. Updated the decisions index and the app docs

## [2026-11-28] ingest | Working animations, device visibility, critic round 2
- Radiators, speakers and the robot vacuum show that they work (bridge 1.5). Paint fades with its wall; walls and furniture of other rooms no longer hide a device of the open room; faded walls take no lamp light. A lamp model can mark where its light leaves it (light_source). Review close-ups per device. Updated /concepts/renderer-architecture.md and /guides/lessons-learned.md

## [2026-11-28] ingest | Critic round 3: things fade as a whole, lit surfaces are limited
- A wall or cabinet fades with its trim and handles; lamp light is limited on the lit surface; working animations keep a readable size when zoomed out; only the heating body of a radiator glows. Updated /guides/lessons-learned.md and /concepts/renderer-architecture.md

## [2026-11-28] ingest | Owner's app design brief
- New pages: /concepts/app-design.md (screens, features, check against Home Assistant), /concepts/device-linking.md, /concepts/assistant.md, /concepts/agent-orchestration.md, /concepts/roadmap.md, /sources/app-design-brief.md. Linked from the product vision, the day and night idea, the Claude Code layout and the setup checklist

## [2026-11-28] ingest | App design: limits and more ideas
- Added the section Limits and risks and five more suggestions to /concepts/app-design.md

## [2026-11-28] decision | The app is built through a harness of agents
- New /decisions/0008-app-delivery-harness.md (accepted). Moved 0005 to accepted in the index. Updated /concepts/app-design.md (scenes and automations agreed), /concepts/agent-orchestration.md, /concepts/roadmap.md, /concepts/claude-code-layout.md

## [2026-11-28] ingest | Example home built by the agents
- An invented 88 m2 flat, built by reference-analyst, plan-tracer, model-builder and visual-qa from a drawn floor plan and style sheet only; its renders replace the README pictures. New furniture builder toilet. Updated /concepts/roadmap.md (step 1 done, a baked-shadow issue of room views)

## [2026-11-28] decision | No picture is committed in the app's design
- Updated /decisions/0008-app-delivery-harness.md: the designer documents the design as text; renders, reference images and device captures are git-ignored and made again; boards use the example home's renders in docs/images

## [2026-11-28] decision | Rules for an agent-friendly design folder
- Updated /decisions/0008-app-delivery-harness.md: short README index, one version of every screen, shared components on one namespace, vendored pinned libraries, stable board ids, file heads, copyable fixture data, a folder check script

## [2026-11-28] decision | Design taste references and a design reviewer for the app
- New /decisions/0009-app-design-taste-and-references.md; linked from 0008. Updated /concepts/app-design.md with a second Home Assistant check against the feature map (vacuum.clean_area, grouping, boost, browser login, restoring quick actions, Firebase KMP)

## [2026-11-28] decision | Sun, weather and a painted garden in the 3D view
- The viewer shows the real sun (live shadows from the correct side, house orientation in house.json as site.upBearing, schemas 1.3), day and night from its height, and the weather of Home Assistant (bridge 1.6). Around the house lies a hand-painted garden. Updated concepts/day-night-lighting.md (now built) and concepts/renderer-architecture.md.

## [2026-11-28] ingest | Sun and weather viewer crashes on a phone: investigation recorded, feature moved to a second version
- New guide guides/viewer-crash-on-powervr-phone.md: the device, the three failures, ten tests with results, the tests not run, hypotheses with their status, what was changed and what is verified, how to continue, how to test a WebView on a phone from the computer
- Status note on concepts/day-night-lighting.md (not ready; garden left out for now; night as bright as before); roadmap step 5; three lessons in guides/lessons-learned.md

## [2026-11-28] ingest | Phone crash investigation corrected: one failure also hits the old viewer
- guides/viewer-crash-on-powervr-phone.md: tests 11 and 12 (app put back to before the feature: the same driver crash four times in a row, then three clean starts with nothing changed); the crash at start is not caused by the sun and weather viewer; hypotheses revised, the result of test 10 voided, a first step added (count starts with the old viewer)
- Status note on concepts/day-night-lighting.md adjusted; lesson added: run the unchanged version as often as the changed one

## [2026-11-28] ingest | App design: first version without weather in the 3D house
- Owner dropped grass and 3D weather effects for the first app version; weather is text at home level; the house keeps gradual day/night lighting without a drawn sun.

## [2026-11-29] decision | App design: owner review update
- Hourly forecast moved from the home bottom sheet to a tap on the weather text; assistant keeps one conversation with day dates, message times and a house-outline waiting mark; lamp colours made rich (OKLCH tones, soft blends, radial scene swatches). Designer and design reviewer ran on Opus while the design model's weekly limit was used up.

## [2026-11-30] ingest | Viewer acceptance criteria: what the app needs (bridge 1.7)
- The app's handover to the renderer filed as 3d-house-renderer/preview/viewer/ACCEPTANCE.md: 24 capabilities with status, confirmations A to H, requests 3.1 to 3.11 with checkable criteria and named checks, the first-version limits and load string, version 1.7, and renderer-side additions (accept on the owner's phone, which house build ships, context loss that does not come back). Linked from concepts/renderer-architecture.md and roadmap step 8; the viewer-builder agent and build-viewer skill check against it

## [2026-11-30] decision | Viewer acceptance criteria: owner's answers; paused sun and weather work on a branch
- Owner confirmed the close-up framing rules (3.1), a still glow for working devices under reduced motion (3.8), the performance rules with time limits after phone measurements (3.10), acceptance on the owner's phone for every viewer version (6.1), the house with the sun baked in for the first version, which needs a build option again (6.2), and a fatal error when a lost picture does not come back (6.3). The uncommitted viewer work and the app's weather test panel moved to the local branch v2-sun-weather. Pages: concepts/day-night-lighting.md, guides/viewer-crash-on-powervr-phone.md; 3d-house-renderer/preview/viewer/ACCEPTANCE.md

## [2026-11-30] ingest | Idea for a later version: the robot vacuum's live map in the 3D house
- New page concepts/robot-live-map.md: the owner's question (live position, cleaned floor, no-go and no-mop zones), what Home Assistant and the Dreame Vacuum integration give according to its documentation (live map only with the cloud connection, 3 s updates, map as a picture plus an optional map_data entity, zone and go-to calls, an undocumented call for restricted zones), how it could look, what it would take, risks, open questions. Linked from components/xiaomi-robot-vacuum-x10.md, concepts/app-design.md, roadmap step 9 and the concepts index
