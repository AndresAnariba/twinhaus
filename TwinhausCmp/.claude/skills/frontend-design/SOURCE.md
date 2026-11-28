# Source of this skill

- Origin: https://github.com/anthropics/skills, folder `skills/frontend-design`
- Pinned commit: e4bb5d960d87126ff3b3a8af1a104b7db67560ba (2026-11-16)
- Licence: Apache License 2.0, full text in `LICENSE.txt`
- Added on 2026-11-28 at the owner's request, as a taste reference for the designer.

## Changes to the original
- `SKILL.md`: added `disable-model-invocation: true` to the front matter, so the skill runs
  only when an agent is told to read it. Nothing else changed.

## How twinhaus uses it
A source of taste, not a rule set. It is written for web pages; the designer applies its
principles to a native phone and tablet app with a 3D view. The precedence of
`TwinhausCmp/CLAUDE.md` holds: privacy rules > `docs/architecture.md` > harness skills
(phase-2-design, the owner's brief, `tokens.css`) > this skill.
To update: read the new upstream version in full, copy it, update the commit above.
