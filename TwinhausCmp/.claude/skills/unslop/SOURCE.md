# Source of this skill

- Origin: https://github.com/heydamir/unslop, folder `skills/unslop`
- Author: Damir Sokolovsky (@heydamir), https://heydamir.design/unslop
- Pinned commit: 620163eedb3529d9cd23a3994ed8d287d06f760d (2026-11-15)
- Licence: CC BY 4.0, full text in `LICENSE`. The credit lines in the files stay.
- Added on 2026-11-28 at the owner's request, as the checklist of the design-reviewer.

## Changes to the original (an adaptation under CC BY 4.0)
- `SKILL.md`: added `disable-model-invocation: true` to the front matter. Text unchanged.
- Copied only `SKILL.md`, `references/signs.md` and `references/tokens.md`. Left out: the
  scripts (`snapshot.mjs`, `story.mjs`: they need Node and Playwright and are not used),
  the example images (this repository commits no pictures), and `references/visuals.md`,
  `effects.md`, `refs.md` and `rtl.md` (image generation, code effects and right-to-left
  text are not part of twinhaus). Links to them in `SKILL.md` lead nowhere.

## How twinhaus uses it
The design-reviewer audits boards against `references/signs.md` and the checklist at the
end of `SKILL.md`. It never edits; the designer fixes. `references/tokens.md` gives
starting values only: the project's `tokens.css` always wins. The skill is written for web
UI; the reviewer applies it to a native phone and tablet app with a 3D view.
To update: read the new upstream version in full, copy it, update the commit above.
