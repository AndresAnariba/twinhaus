/*
 * twinhaus: a lamp's light as a surface and as a disc (plain JS, no boards). Spec: 00-foundation-spec.md,
 * section 8 ("tones of a light", TH.light, TH.swatch); raw values in section 10.
 *
 * Exposes on window.TH:
 *   tone(color, end)      color: a light as #rrggbb (data); end: 'top' | 'deep'. Returns #rrggbb.
 *   light(lights, part)   the surface of the lights (CSS background), or null when there is none.
 *   swatch(lights)        the same lights as a flat disc, filled as a head is (CSS background), or null.
 *   lights(lights)        the lights in their order, each once.
 *
 * Everything is worked out in OKLCH, the way the app does it with the same tokens (light-top-*,
 * light-deep-*, light-c-min, light-c-max in tokens.css): the hue is kept, L and C move as the tokens say,
 * and C steps down until the colour fits sRGB. Between two lights the gradient gets STEPS stops worked out
 * by mix() below, so no hue appears that belongs to no lamp: close hues blend the shorter way, distant ones
 * keep their own hue and meet through the colourless axis. L never falls under the lower of the two lights'
 * L, so on-light holds 4.5:1 on every point (lowest 4.79:1, on the deep tone of a rose light).
 * Not done with CSS relative colours, which drop the hue of a near-white light.
 */
(function () {
  const TH = window.TH;
  const num = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--' + name));
  const toLinear = (x) => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
  const toGamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  /* Stops between two lights, worked out in OKLCH (raw: 00-foundation-spec.md, section 10). */
  const STEPS = 16;
  /* A swatch of several lights lays the deep tones over the top tones in ROWS layers, each from its row to
     the bottom, so the deep fades in downwards as a head's mask does (one CSS background takes no mask). */
  const ROWS = 16;

  function toOklch(color) {
    const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(color.slice(i, i + 2), 16) / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return { L, C: Math.hypot(A, B), h: Math.atan2(B, A) };
  }

  /* linear sRGB of an OKLCH colour; a channel outside 0..1 means it does not fit sRGB */
  function toLinearRgb(L, C, h) {
    const A = C * Math.cos(h);
    const B = C * Math.sin(h);
    const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
    const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
    const s = Math.pow(L - 0.0894841775 * A - 1.2914855480 * B, 3);
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076956850 * s
    ];
  }

  /* an OKLCH colour as #rrggbb, C stepped down until it fits sRGB */
  function toHex({ L, C, h }) {
    let c = C;
    let rgb = toLinearRgb(L, c, h);
    while (c > 0 && rgb.some((x) => x < 0 || x > 1)) {
      c = Math.max(c - 0.002, 0);
      rgb = toLinearRgb(L, c, h);
    }
    const hex = (x) => Math.round(255 * toGamma(Math.min(Math.max(x, 0), 1))).toString(16).padStart(2, '0');
    return '#' + rgb.map(hex).join('');
  }

  /* A light with no hue of its own (pure white, a grey: C under NO_HUE, rounding noise) takes the hue of
     the warm end of gradient-kelvin, so it is a warm white and never a khaki of a random hue.
     Raw (00-foundation-spec.md, section 10): NO_HUE. */
  const NO_HUE = 0.005;
  const warmHue = () => toOklch((getComputedStyle(document.documentElement).getPropertyValue('--gradient-kelvin').match(/#[0-9a-f]{6}/i))[0]).h;

  /* the tone of a light in OKLCH: end 'top' | 'deep' */
  function toneOf(color, end) {
    const { L, C, h: own } = toOklch(color);
    const h = C < NO_HUE ? warmHue() : own;
    return {
      L: Math.max(L - num('light-' + end + '-l'), num('light-' + end + '-l-min')),
      C: Math.min(Math.max(C * num('light-' + end + '-c'), num('light-c-min')), num('light-c-max')),
      h
    };
  }
  const valid = (color) => /^#[0-9a-f]{6}$/i.test(color);
  const tone = (color, end) => (valid(color) ? toHex(toneOf(color, end)) : color);

  /* Two lights whose hues are at most NEAR degrees apart (amber and gold, rose and amber) blend the shorter
     way round: every hue on the way lies between two lamps that are next to each other. Two lights further
     apart (gold and sky) never blend their hues, because every hue between them is one no lamp has: each
     side keeps its own hue and gives up its chroma towards the middle, as two lamps do where their light
     meets, so the surface passes the colourless axis at one point and goes on in the other lamp's hue.
     Chroma falls over the middle WIDTH of the way (1: all of it, so the change is spread and draws no line),
     eased out so it stays up near each lamp and crosses zero at speed (a point, not a grey band); L is lifted
     by LIFT at the crossing, so the meeting reads as light, not as shade.
     Raw (00-foundation-spec.md, section 10): NEAR, WIDTH, LIFT. */
  const NEAR = 60;
  const WIDTH = 1;
  const LIFT = 0.04;

  /* a in OKLCH towards b by t (0..1) */
  function mix(a, b, t) {
    const turn = ((b.h - a.h + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    const L = a.L + (b.L - a.L) * t;
    if (Math.abs(turn) <= (NEAR * Math.PI) / 180) {
      return { L, C: a.C + (b.C - a.C) * t, h: a.h + turn * t };
    }
    const x = Math.min((Math.abs(t - 0.5) * 2) / WIDTH, 1);
    const own = t < 0.5 ? a : b;
    return { L: L + LIFT * (1 - x) * (1 - x), C: own.C * x * (2 - x), h: own.h };
  }

  /* CSS stops for points [{ at: percent, tone: OKLCH }], with STEPS stops between two points */
  function stops(points) {
    const out = [];
    points.forEach((point, i) => {
      if (i === 0) { out.push(toHex(point.tone) + ' ' + point.at + '%'); return; }
      const before = points[i - 1];
      for (let k = 1; k <= STEPS; k += 1) {
        const at = before.at + ((point.at - before.at) * k) / STEPS;
        out.push(toHex(mix(before.tone, point.tone, k / STEPS)) + ' ' + Math.round(at * 100) / 100 + '%');
      }
    });
    return out.join(', ');
  }

  /* The lights in their order, each once; then their points from 'from' to 'to' percent. Without part each
     light stands at its own tone between top and deep: the first at its top, the last at its deep, so the
     surface goes from bright to deep once, through every light. With part every light is at that tone. */
  const lightsOf = (lights) => (lights || []).filter((one, i) => valid(one) && lights.indexOf(one) === i);
  function points(each, part, from, to) {
    const last = each.length - 1;
    return each.map((one, i) => {
      const t = last ? i / last : 0;
      const at = from + (to - from) * t;
      return { at, tone: part ? toneOf(one, part) : mix(toneOf(one, 'top'), toneOf(one, 'deep'), t) };
    });
  }

  /* lights: the lamps that are on (data, in their order). One light: top to deep, downwards. Several: from
     the top left to the bottom right, the first at its top, the last at its deep. part 'top' | 'deep': the
     lights side by side at that tone, left to right (for LightBands). None: null. Ink on it: on-light. */
  function light(lights, part) {
    const each = lightsOf(lights);
    if (!each.length) { return null; }
    if (part) {
      return each.length > 1 ? 'linear-gradient(90deg, ' + stops(points(each, part, 0, 100)) + ')' : tone(each[0], part);
    }
    if (each.length === 1) {
      const one = each[0];
      return 'linear-gradient(180deg, ' + stops([{ at: 0, tone: toneOf(one, 'top') }, { at: 100, tone: toneOf(one, 'deep') }]) + ')';
    }
    return 'linear-gradient(135deg, ' + stops(points(each, null, 0, 100)) + ')';
  }

  /* The round form (a scene, a dot): the head's fill (LightBands in shared-house.jsx) clipped to a circle by
     the caller. The lights side by side left to right in their top tone, their deep tone fading in
     downwards; no light point, no highlight, no darker rim: a flat disc. One light: top to deep, downwards
     (the same as a head of one light). Ink on it: on-light, which holds between top and deep. */
  function swatch(lights) {
    const each = lightsOf(lights);
    if (!each.length) { return null; }
    if (each.length === 1) { return light(each, null); }
    const top = 'linear-gradient(90deg, ' + stops(points(each, 'top', 0, 100)) + ')';
    const deep = stops(points(each, 'deep', 0, 100)).split(', ');
    /* row k carries the deep at (k + 0.5) / ROWS, as the mask has it in the row's middle */
    const layers = [];
    let before = 0;
    for (let k = 0; k < ROWS; k += 1) {
      const want = (k + 0.5) / ROWS;
      const alpha = 1 - (1 - want) / (1 - before);
      before = want;
      const aa = Math.round(255 * alpha).toString(16).padStart(2, '0');
      const tinted = deep.map((stop) => stop.slice(0, 7) + aa + stop.slice(7)).join(', ');
      layers.unshift('linear-gradient(90deg, ' + tinted + ') 0 100% / 100% ' + Math.round(((ROWS - k) / ROWS) * 10000) / 100 + '% no-repeat');
    }
    return layers.join(', ') + ', ' + top;
  }

  Object.assign(TH, { tone, light, swatch, lights: lightsOf });
})();
