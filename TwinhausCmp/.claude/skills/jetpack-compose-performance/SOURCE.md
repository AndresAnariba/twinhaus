# Source of this skill

- Origin: https://github.com/android/skills, folder `jetpack-compose/jetpack-compose-performance` (Google's official Android agent skills)
- Pinned commit: 7f7b21730a605d112ca9f79b6e40105ce7b670ee (2026-11-23)
- Licence: Apache License 2.0, full text in `LICENSE.txt`
- Added on 2026-11-28 by the orchestrator, approved by the owner.

## Changes to the original
- `SKILL.md`: added `disable-model-invocation: true` to the front matter, so the skill runs
  only when an agent is told to read it. Nothing else changed. All files are Markdown;
  no scripts.

## How twinhaus uses it
A source for Android API details (rule 8 of `TwinhausCmp/CLAUDE.md`): privacy rules >
`docs/architecture.md` > harness skills > this skill. Where it disagrees with the
architecture (it uses Navigation 3 in places, the architecture uses type-safe Navigation
Compose; it is Android-only, the app is Compose Multiplatform), the architecture wins, and
a wish to change that is an ADR for the architect, never a silent switch.
To update: read the new upstream version, copy it, update the commit above
(or `android skills update` into a scratch folder and compare).
