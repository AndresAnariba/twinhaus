# Design: <feature>
Boards: <DESIGN_DIR>/design/<feature>.jsx   Visual spec: <DESIGN_DIR>/design/NN-<feature>-spec.md
Visual check config: delivery/Phase_2_Design/<feature>.visual.json

## Mapping summary
- Reused components: <names>
- New components: <name: purpose, which screens>
- Missing tokens: <kind: value, where used>
- Raw values kept literal: <value: where>

## Screens

### <Screen name>
Board: <section>/<item> (light), <section>/<item>-dark (dark)   Spec: R-1, R-2
Size: <width>x<height> dp, render scale 2
Layout (drawn by the stateless <Screen>Content composable):
- Column (padding space.l)
  - TopBar (title: "...")
  - <Component> (<token usage>)
States:
- loading: <what shows: skeleton in place, progress, or nothing; whole screen or per part>
- empty: <what shows>
- error: <what shows, and where the retry is>
Interactions:
- tap <element> -> <Action name, after what the user did> (R-1.2)
- outcome that leaves the screen -> graph lambda on<Outcome> (`shared` decides where it leads)
Motion: <from the visual spec: what moves, duration, easing, reduced-motion behaviour>
Variants:
| name | board | theme | state | check | masks (px at render scale) |
|---|---|---|---|---|---|
| <screen>-content | <section>/<item> | light | content | look | - |

---

## Format of <feature>.visual.json

```json
{
  "scale": 2,
  "screens": [
    {
      "name": "<screen>-content",
      "board": "<section>/<item>",
      "theme": "light",
      "check": "look",
      "ref": "delivery/Phase_2_Design/ref/<feature>/<screen>-content.png",
      "actual": "build/visual/actual/<screen>-content.png",
      "masks": [[0, 0, 780, 94]],
      "tolerance": 8,
      "max_diff_pct": 0.5
    }
  ]
}
```

`check` is `pixel` (diffed by `scripts/visual-diff.py`, needs equal sizes and fixed data)
or `look` (both images are compared by eye in the polish step; the diff only lists them).
