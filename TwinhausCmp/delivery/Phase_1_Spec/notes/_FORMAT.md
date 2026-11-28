# Notes format

Notes are what the human said or handed over, kept as the source the specs are written
from. There is no external documentation system: specs are worked out together in
conversation, and every later addition is an OpenSpec change.

One file per topic: `delivery/Phase_1_Spec/notes/<slug>.md`
- `_app.md`: the app as a whole (purpose, users, platforms, the features in a sentence each).
- `<feature>.md`: one feature (what it does, rules, limits, errors, screens).
- `CR-<n>.md`: one change request.

```
---
topic: <app | feature slug | CR-n>
updated: <date>
---
```

Body, in this order:
1. **Said**: the human's statements, as close to their words as possible, one bullet each.
   Decisions keep their date: `- (2026-11-25) Free users keep 5 memories, premium 25.`
2. **Handed over**: pasted or linked material (an existing spec, a screenshot description,
   a design board name), quoted or summarised with its origin.
3. **Answers**: replies to open questions, as `- OQ-<n>: <answer> (<date>)`.

Notes record; they do not interpret. Requirements, ids and scenarios belong to the
OpenSpec spec, not here. The orchestrator writes notes during the conversation; the
spec-writer reads them and never adds statements of its own.

`index.md`: one table row per file: `file | topic | covers (max 15 words) | updated`.
