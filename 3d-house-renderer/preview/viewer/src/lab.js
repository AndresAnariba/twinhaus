// The weather lab: a test panel over the viewer, opened with `?lab=1` (tools/lab.py does that).
//
// It drives the viewer through its public bridge, the way the app will with the values of
// Home Assistant: the sun (from a clock and a place, or by hand on a dial), the house's
// orientation, every weather condition, wind and clouds. A compass over the model shows
// north, the sun and the wind, so one can see that the sun comes from the correct side.
// Development only: the app never shows this, and it holds no real place or house data.

import { CONDITIONS } from "./outdoors.js";
import { solarPosition } from "./sky.js";

const PLACE = { latitude: 50, longitude: 10 }; // an example place in central Europe; the real one stays in Home Assistant
const DAY_SECONDS = 40; // "Play the day" runs one day in this many seconds

const STYLE = `
#tw-lab { position: fixed; top: 8px; right: 8px; width: 270px; max-height: calc(100% - 16px); overflow: auto;
  font: 12px/1.35 system-ui, sans-serif; color: #1d1f24; background: rgba(255,255,255,0.92); border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.16); padding: 10px 12px; z-index: 10; touch-action: auto; user-select: none; }
#tw-lab.closed > :not(header) { display: none; }
#tw-lab header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
#tw-lab h3 { margin: 12px 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6a6f78; }
#tw-lab label { display: flex; align-items: center; gap: 6px; margin: 3px 0; }
#tw-lab input[type=range] { flex: 1; }
#tw-lab .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
#tw-lab button { font: inherit; padding: 4px 6px; border-radius: 7px; border: 1px solid #d3d6db; background: #fff; cursor: pointer; }
#tw-lab button.on { background: #1d1f24; color: #fff; border-color: #1d1f24; }
#tw-lab .row { display: flex; gap: 8px; align-items: center; }
#tw-lab .value { min-width: 52px; text-align: right; font-variant-numeric: tabular-nums; }
#tw-lab svg.dial { width: 84px; height: 84px; touch-action: none; cursor: grab; flex: none; }
#tw-lab .status { font-variant-numeric: tabular-nums; color: #3d424a; white-space: pre; }
#tw-compass { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
#tw-compass text { font: 600 13px system-ui, sans-serif; fill: #1d1f24; paint-order: stroke; stroke: rgba(255,255,255,0.85); stroke-width: 3px; }
`;

function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (key === "text") node.textContent = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of children) node.append(child);
  return node;
}

const SVG = "http://www.w3.org/2000/svg";
function svg(tag, attributes = {}) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

/** A round slider for a compass bearing: 0 at the top, clockwise. */
function dial(initial, onChange) {
  const root = svg("svg", { class: "dial", viewBox: "-50 -50 100 100" });
  root.append(svg("circle", { r: 44, fill: "#f3f4f6", stroke: "#d3d6db" }));
  for (const [label, angle] of [["N", 0], ["E", 90], ["S", 180], ["W", 270]]) {
    const text = svg("text", { x: 34 * Math.sin((angle * Math.PI) / 180), y: -34 * Math.cos((angle * Math.PI) / 180) + 4, "text-anchor": "middle", "font-size": 10, fill: "#6a6f78" });
    text.textContent = label;
    root.append(text);
  }
  const hand = svg("line", { x1: 0, y1: 0, x2: 0, y2: -40, stroke: "#1d1f24", "stroke-width": 3, "stroke-linecap": "round" });
  const knob = svg("circle", { r: 6, fill: "#f2a93b", stroke: "#1d1f24", "stroke-width": 1.5 });
  root.append(hand, knob);
  let value = initial;
  const draw = () => {
    const radians = (value * Math.PI) / 180;
    hand.setAttribute("x2", 40 * Math.sin(radians));
    hand.setAttribute("y2", -40 * Math.cos(radians));
    knob.setAttribute("cx", 40 * Math.sin(radians));
    knob.setAttribute("cy", -40 * Math.cos(radians));
  };
  const pick = (event) => {
    const box = root.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);
    value = Math.round(((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360);
    draw();
    onChange(value);
  };
  root.addEventListener("pointerdown", (event) => {
    root.setPointerCapture(event.pointerId);
    pick(event);
  });
  root.addEventListener("pointermove", (event) => {
    if (root.hasPointerCapture(event.pointerId)) pick(event);
  });
  draw();
  return {
    root,
    set(next) {
      value = next;
      draw();
    },
  };
}

function slider(label, min, max, step, initial, format, onChange) {
  const output = element("span", { class: "value", text: format(initial) });
  const input = element("input", { type: "range", min, max, step, value: initial });
  input.addEventListener("input", () => {
    output.textContent = format(Number(input.value));
    onChange(Number(input.value));
  });
  return {
    root: element("label", {}, [element("span", { text: label }), input, output]),
    set(value) {
      input.value = value;
      output.textContent = format(value);
    },
  };
}

export function startLab(viewer, { manifest, canvas }) {
  document.head.append(element("style", { text: STYLE }));
  const start = viewer.getState();
  const lab = {
    mode: "clock",
    date: new Date(),
    minutes: new Date().getHours() * 60 + new Date().getMinutes(),
    azimuth: start.sun?.azimuth ?? 180,
    elevation: start.sun?.elevation ?? 45,
    weather: { condition: "sunny", windSpeed: 12, windBearing: 250 },
    autoClouds: true,
    clouds: 45,
    playing: false,
  };

  // --- sun -------------------------------------------------------------------------
  const sunReadout = element("span", { class: "value" });
  const sunDial = dial(lab.azimuth, (value) => {
    lab.mode = "manual";
    lab.azimuth = value;
    applySun();
  });
  const elevation = slider("Height", -15, 90, 1, Math.round(lab.elevation), (v) => `${v} deg`, (value) => {
    lab.mode = "manual";
    lab.elevation = value;
    applySun();
  });
  const clock = slider("Time", 0, 1439, 1, lab.minutes, (v) => `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`, (value) => {
    lab.mode = "clock";
    lab.minutes = value;
    applySun();
  });
  const dateInput = element("input", { type: "date", value: lab.date.toISOString().slice(0, 10) });
  dateInput.addEventListener("input", () => {
    lab.mode = "clock";
    lab.date = new Date(`${dateInput.value}T12:00:00`);
    applySun();
  });
  const playButton = element("button", { text: "Play the day", onclick: () => setPlaying(!lab.playing) });
  const houseSun = element("button", { text: "House sun", onclick: () => {
    lab.mode = "house";
    setPlaying(false);
    viewer.setSun(null);
    refreshSunReadout();
  } });

  function clockSun() {
    const moment = new Date(lab.date);
    moment.setHours(Math.floor(lab.minutes / 60), lab.minutes % 60, 0, 0);
    return solarPosition(moment, PLACE.latitude, PLACE.longitude);
  }

  function applySun({ animate = false } = {}) {
    if (lab.mode === "clock") {
      const sun = clockSun();
      lab.azimuth = sun.azimuth;
      lab.elevation = sun.elevation;
      sunDial.set(sun.azimuth);
      elevation.set(Math.round(sun.elevation));
    }
    viewer.setSun({ azimuth: lab.azimuth, elevation: lab.elevation }, { animate });
    refreshSunReadout();
  }

  function refreshSunReadout() {
    const sun = viewer.getState().sun ?? {};
    sunReadout.textContent = `${Math.round(sun.azimuth ?? 0)} / ${Math.round(sun.elevation ?? 0)}`;
  }

  let lastPlay = 0;
  function setPlaying(on) {
    lab.playing = on;
    playButton.classList.toggle("on", on);
    lastPlay = performance.now();
  }

  // --- orientation -------------------------------------------------------------------
  const fromManifest = manifest.site?.upBearing ?? 0;
  const orientation = slider("Plan up", 0, 359, 1, fromManifest, (v) => `${v} deg`, (value) => {
    viewer.setOrientation(value);
    refreshSunReadout();
  });

  // --- weather -----------------------------------------------------------------------
  const conditionButtons = new Map();
  const conditions = element("div", { class: "grid" });
  for (const name of Object.keys(CONDITIONS)) {
    const button = element("button", { text: name, onclick: () => {
      lab.weather.condition = name;
      applyWeather();
    } });
    conditionButtons.set(name, button);
    conditions.append(button);
  }
  const wind = slider("Wind", 0, 80, 1, lab.weather.windSpeed, (v) => `${v} km/h`, (value) => {
    lab.weather.windSpeed = value;
    applyWeather();
  });
  const windDial = dial(lab.weather.windBearing, (value) => {
    lab.weather.windBearing = value;
    applyWeather();
  });
  const clouds = slider("Clouds", 0, 100, 1, lab.clouds, (v) => `${v} %`, (value) => {
    lab.clouds = value;
    lab.autoClouds = false;
    autoClouds.checked = false;
    applyWeather();
  });
  const autoClouds = element("input", { type: "checkbox" });
  autoClouds.checked = true;
  autoClouds.addEventListener("change", () => {
    lab.autoClouds = autoClouds.checked;
    applyWeather();
  });

  // What lies on the ground. The app knows it from Home Assistant's history (it rained this
  // morning); without it the viewer remembers what it showed while it is open.
  lab.ground = { puddles: null, snowCover: null };
  const groundSlider = (label, key) =>
    slider(label, 0, 100, 1, 0, (v) => `${v} %`, (value) => {
      lab.ground[key] = value / 100;
      applyWeather();
    });
  const puddles = groundSlider("Puddles", "puddles");
  const snowCover = groundSlider("Snow on ground", "snowCover");
  const remember = element("button", { text: "Let the viewer remember", onclick: () => {
    lab.ground = { puddles: null, snowCover: null };
    applyWeather();
  } });

  function applyWeather() {
    const report = { ...lab.weather, ...lab.ground };
    if (!lab.autoClouds) report.cloudCoverage = lab.clouds;
    viewer.setWeather(report);
    for (const [name, button] of conditionButtons) button.classList.toggle("on", name === lab.weather.condition);
  }

  // --- surroundings and background -----------------------------------------------------
  const surroundings = element("div", { class: "row" });
  for (const name of ["grass", "none"]) {
    const button = element("button", { text: name === "grass" ? "Lawn" : "Plain", onclick: () => {
      viewer.setSurroundings(name);
      for (const other of surroundings.children) other.classList.toggle("on", other === button);
    } });
    button.classList.toggle("on", name === (start.surroundings ?? "grass"));
    surroundings.append(button);
  }

  const status = element("div", { class: "status" });
  const panel = element("div", { id: "tw-lab" }, [
    element("header", {}, [element("span", { text: "Weather lab" }), element("button", { text: "hide", onclick: (event) => {
      panel.classList.toggle("closed");
      event.target.textContent = panel.classList.contains("closed") ? "show" : "hide";
    } })]),
    element("h3", { text: "Sun" }),
    element("div", { class: "row" }, [sunDial.root, element("div", {}, [element("div", { text: "azimuth / height" }), sunReadout])]),
    elevation.root,
    clock.root,
    element("label", {}, [element("span", { text: "Date" }), dateInput]),
    element("div", { class: "row" }, [playButton, houseSun]),
    element("h3", { text: "House" }),
    orientation.root,
    element("h3", { text: "Weather (Home Assistant conditions)" }),
    conditions,
    wind.root,
    element("div", { class: "row" }, [windDial.root, element("div", { text: "Wind from (the dial points where it comes from)" })]),
    clouds.root,
    element("label", {}, [autoClouds, element("span", { text: "Clouds from the condition" })]),
    element("h3", { text: "On the ground (from the history)" }),
    puddles.root,
    snowCover.root,
    remember,
    element("h3", { text: "Surroundings" }),
    surroundings,
    element("h3", { text: "Now" }),
    status,
  ]);
  document.body.append(panel);

  // --- compass over the model ------------------------------------------------------------
  const overlay = svg("svg", { id: "tw-compass" });
  const letters = ["N", "E", "S", "W"].map((label) => {
    const text = svg("text", { "text-anchor": "middle", "dominant-baseline": "middle" });
    text.textContent = label;
    overlay.append(text);
    return text;
  });
  const sunMark = svg("circle", { r: 9, fill: "#f2a93b", stroke: "#1d1f24", "stroke-width": 1.5 });
  const windLine = svg("line", { stroke: "#2f6fb3", "stroke-width": 3, "stroke-linecap": "round", "marker-end": "url(#tw-arrow)" });
  const defs = svg("defs");
  const marker = svg("marker", { id: "tw-arrow", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto-start-reverse" });
  marker.append(svg("path", { d: "M0,0 L10,5 L0,10 z", fill: "#2f6fb3" }));
  defs.append(marker);
  overlay.append(defs, sunMark, windLine);
  document.body.append(overlay);

  const bounds = manifest.house.bounds;
  const center = [(bounds.min[0] + bounds.max[0]) / 2, bounds.min[1], (bounds.min[2] + bounds.max[2]) / 2];
  const reach = Math.hypot(bounds.max[0] - bounds.min[0], bounds.max[2] - bounds.min[2]) / 2 + 1.2;

  function drawCompass(state) {
    const rect = canvas.getBoundingClientRect();
    const toScreen = (x, y, z) => {
      const point = viewer.getScreenPoint([x, y, z]);
      return point ? { x: point.x + rect.left, y: point.y + rect.top } : { x: -100, y: -100 };
    };
    // Plan up points to the compass bearing upBearing; north is turned back by it.
    const up = ((state.upBearing ?? 0) * Math.PI) / 180;
    letters.forEach((text, index) => {
      const bearing = (index * Math.PI) / 2 - up; // clockwise from plan up
      const point = toScreen(center[0] + Math.sin(bearing) * reach, center[1], center[2] - Math.cos(bearing) * reach);
      text.setAttribute("x", point.x);
      text.setAttribute("y", point.y);
    });
    const direction = state.sun?.direction ?? [0, 1, 0];
    const sun = toScreen(center[0] + direction[0] * reach * 1.1, center[1] + direction[1] * reach * 1.1, center[2] + direction[2] * reach * 1.1);
    sunMark.setAttribute("cx", sun.x);
    sunMark.setAttribute("cy", sun.y);
    sunMark.setAttribute("opacity", (state.sun?.elevation ?? 0) > -1 ? 1 : 0.25);
    const [wx, wz] = state.weather?.windDirection ?? [1, 0];
    const strength = Math.min(1, (state.weather?.windSpeed ?? 0) / 40);
    const from = toScreen(center[0] - wx * reach * 0.9, center[1], center[2] - wz * reach * 0.9);
    const to = toScreen(center[0] - wx * reach * (0.9 - 0.5 * strength), center[1], center[2] - wz * reach * (0.9 - 0.5 * strength));
    windLine.setAttribute("x1", from.x);
    windLine.setAttribute("y1", from.y);
    windLine.setAttribute("x2", to.x);
    windLine.setAttribute("y2", to.y);
    windLine.setAttribute("opacity", strength > 0.02 ? 1 : 0);
  }

  // --- every frame: play the day, status, compass -------------------------------------
  let framesBefore = start.frames ?? 0;
  let fpsTime = performance.now();
  let fps = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (lab.playing) {
      lab.mode = "clock";
      lab.minutes = (lab.minutes + ((now - lastPlay) / 1000) * (1440 / DAY_SECONDS)) % 1440;
      lastPlay = now;
      clock.set(Math.floor(lab.minutes));
      applySun();
    }
    const state = viewer.getState();
    if (now - fpsTime >= 1000) {
      fps = Math.round(((state.frames - framesBefore) * 1000) / (now - fpsTime));
      framesBefore = state.frames;
      fpsTime = now;
    }
    const weather = state.weather ?? {};
    status.textContent = [
      `pictures/s  ${fps}`,
      `daylight    ${state.daylight.toFixed(2)}   sun ${state.sun?.live ? (state.sun.strength ?? 0).toFixed(2) : "baked"}`,
      `clouds ${weather.clouds}  rain ${weather.rain}  snow ${weather.snow}`,
      `hail ${weather.hail}  fog ${weather.fog}`,
      `puddles ${weather.puddles}  snow on ground ${weather.snowCover}`,
      `drops: rain ${state.drops?.rain ?? 0}, snow ${state.drops?.snow ?? 0}, hail ${state.drops?.hail ?? 0}`,
      `wind lines ${state.windTrails ?? 0}  grass tufts ${state.grassTufts ?? 0}  trees ${state.trees ?? 0}`,
    ].join("\n");
    drawCompass(state);
  }
  requestAnimationFrame(tick);
  applyWeather();
  refreshSunReadout();
}
