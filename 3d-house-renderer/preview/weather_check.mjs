// Check the sun, the weather and the lawn of the packaged viewer (headless Chromium, Playwright).
//
// - The sun comes from the correct side: its direction in the model follows the compass and the
//   house's orientation (site.upBearing), and so does the wind.
// - In the picture, the house's shadow falls on the lawn away from the sun (seen from above,
//   with the sun in the south and then in the north).
// - Day and night follow the sun's height, with a twilight between.
// - Rain falls around the house, never into its rooms.
// - The picture keeps moving in wind, rain and snow, and stands still in calm weather.
// - Every Home Assistant condition is shown without errors, and showing them again builds no
//   new shaders.
// - Without the lawn the background is plain.
//
// Usage:
//   node weather_check.mjs --artifacts <folder> [--width 448] [--height 920]
//   node weather_check.mjs --help
//
// Exit code 0 when every check passes.

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

import { serveFolder } from "./serve.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};

if (args.includes("--help") || args.includes("-h") || !option("artifacts")) {
  console.log("Usage: node weather_check.mjs --artifacts <folder> [--width 448] [--height 920]\nChecks the live sun, day and night, the weather effects and the lawn.");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
}

const artifacts = resolve(option("artifacts"));
const width = Number(option("width", 448));
const height = Number(option("height", 920));
const NIGHT = "#1e2028";
const CONDITIONS = ["sunny", "clear-night", "partlycloudy", "cloudy", "fog", "rainy", "pouring", "lightning", "lightning-rainy", "snowy", "snowy-rainy", "hail", "windy", "windy-variant", "exceptional"];
if (!existsSync(join(artifacts, "viewer", "index.html"))) {
  console.error(`[weather] ${join(artifacts, "viewer", "index.html")} is missing. Run tools/package.py first.`);
  process.exit(2);
}

const manifest = JSON.parse(await readFile(join(artifacts, "manifest.json"), "utf8"));
const server = await serveFolder(artifacts);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let failures = 0;

function check(name, passed, detail = "") {
  if (!passed) failures += 1;
  console.log(`[weather] ${passed ? "ok  " : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
}

const rad = Math.PI / 180;
const near = (a, b, tolerance = 0.002) => a.length === b.length && a.every((value, index) => Math.abs(value - b[index]) <= tolerance);

try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(60000);
  const problems = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(String(error)));
  await page.goto(`${server.base}/viewer/index.html?manifest=../manifest.json&capture=1&nightBackground=${encodeURIComponent(NIGHT)}`);
  await page.waitForFunction(() => window.twinhaus && window.twinhaus.ready === true, null, { timeout: 60000 });

  const viewer = () => page.evaluate(() => window.twinhaus.getState());
  const frames = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const call = (name, ...values) => page.evaluate(([method, parameters]) => window.twinhaus[method](...parameters), [name, values]);
  const wait = (ms) => page.waitForTimeout(ms);
  /** The pixels (RGB) of a square of `size` around each point (model coordinates), read from the canvas. */
  const patches = (points, size = 9) =>
    page.evaluate(
      ([list, side]) => {
        const source = document.getElementById("twinhaus-canvas");
        const copy = document.createElement("canvas");
        copy.width = source.width;
        copy.height = source.height;
        const context = copy.getContext("2d");
        context.drawImage(source, 0, 0);
        const scale = source.width / source.getBoundingClientRect().width;
        return list.map((point) => {
          const screen = window.twinhaus.getScreenPoint(point);
          const data = context.getImageData(Math.round(screen.x * scale) - Math.floor(side / 2), Math.round(screen.y * scale) - Math.floor(side / 2), side, side).data;
          return Array.from(data).filter((_, index) => index % 4 !== 3);
        });
      },
      [points, size],
    );
  /** Mean color of a small square around each point. */
  const sample = async (points) =>
    (await patches(points)).map((pixels) => [0, 1, 2].map((channel) => pixels.filter((_, index) => index % 3 === channel).reduce((sum, value) => sum + value, 0) / (pixels.length / 3)));
  const brightness = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  /** The largest change of any pixel between two readings of the same patches. */
  const largestChange = (before, after) => Math.max(...before.map((pixels, patch) => Math.max(...pixels.map((value, index) => Math.abs(value - after[patch][index])))));
  /** Of the given model points, those that are on the canvas, away from its edges. */
  const onScreen = (points) =>
    page.evaluate(([list, w, h]) => list.filter((point) => {
      const screen = window.twinhaus.getScreenPoint(point);
      return screen.x > 16 && screen.y > 16 && screen.x < w - 16 && screen.y < h - 16;
    }), [points, width, height]);

  const start = await viewer();
  check("the viewer has a sun, the weather and a garden with grass and trees", Boolean(start.sun && start.weather && start.surroundings === "grass" && start.grassTufts > 1000 && start.trees >= 1), `sun ${start.sun?.live ? "live" : "baked"}, ${start.grassTufts} grass tufts, ${start.trees} trees`);
  const live = Boolean(start.sun?.live);
  const houseBearing = manifest.site?.upBearing ?? 0;
  check("the orientation comes from the manifest", start.upBearing === houseBearing, `upBearing ${start.upBearing}`);

  // --- the sun and the wind come from the correct side (numbers)
  for (const up of [0, 30, 90, 200]) {
    await call("setOrientation", up);
    await call("setSun", { azimuth: 180, elevation: 30 }, { animate: false });
    await call("setWeather", { condition: "sunny", windSpeed: 20, windBearing: 270 }, { animate: false });
    const state = await viewer();
    const d = (180 - up) * rad;
    const wanted = [Math.sin(d) * Math.cos(30 * rad), Math.sin(30 * rad), -Math.cos(d) * Math.cos(30 * rad)];
    const w = (90 - up) * rad; // wind from the west blows towards the east
    check(`plan up at ${up} deg: the noon sun stands in the south and the west wind blows east`, near(state.sun.direction, wanted) && near(state.weather.windDirection, [Math.sin(w), -Math.cos(w)]), `sun ${state.sun.direction.join(", ")}`);
  }
  await call("setOrientation", houseBearing);

  // --- the shadow falls away from the sun (pixels, seen from straight above)
  const bounds = manifest.house.bounds;
  const centerX = (bounds.min[0] + bounds.max[0]) / 2;
  const centerZ = (bounds.min[2] + bounds.max[2]) / 2;
  const ground = bounds.min[1];
  const halfX = (bounds.max[0] - bounds.min[0]) / 2;
  const halfZ = (bounds.max[2] - bounds.min[2]) / 2;
  /** A point on the lawn just outside the house, in the compass direction `bearing`. */
  const outside = (bearing, gap = 0.45) => {
    const b = (bearing - houseBearing) * rad;
    const dx = Math.sin(b);
    const dz = -Math.cos(b);
    const reach = Math.min(Math.abs(dx) > 1e-6 ? halfX / Math.abs(dx) : Infinity, Math.abs(dz) > 1e-6 ? halfZ / Math.abs(dz) : Infinity) + gap;
    return [centerX + dx * reach, ground, centerZ + dz * reach];
  };
  if (live) {
    // On the plain ground: the trees of the garden throw long shadows of their own.
    await call("setWeather", { condition: "sunny", windSpeed: 0 }, { animate: false });
    await call("setSurroundings", "none");
    await call("focusRoom", null, { animate: false });
    await call("setView", { elevation: 90 }, { animate: false });
    await page.evaluate(() => window.twinhaus.whenIdle());
    for (const [sunFrom, shadowSide] of [[180, 0], [0, 180]]) {
      await call("setSun", { azimuth: sunFrom, elevation: 22 }, { animate: false });
      await frames();
      const [shaded, lit] = await sample([outside(shadowSide), outside(sunFrom)]);
      check(`with the sun in the ${sunFrom === 180 ? "south" : "north"} the house's shadow falls to the ${shadowSide === 0 ? "north" : "south"}`, brightness(shaded) < 0.85 * brightness(lit), `ground ${brightness(shaded).toFixed(0)} in the shadow, ${brightness(lit).toFixed(0)} in the sun`);
    }
    await call("setSurroundings", "grass");
    await call("resetCamera", { animate: false });
  } else {
    console.log("[weather] this build has the sun in its lightmap (schema before 1.3): no live sun to check");
  }

  // --- day and night follow the sun
  await call("setSun", { azimuth: 200, elevation: 35 }, { animate: false });
  const day = (await viewer()).daylight;
  await call("setSun", { azimuth: 260, elevation: 0 }, { animate: false });
  const sunset = await viewer();
  await call("setSun", { azimuth: 330, elevation: -20 }, { animate: false });
  await frames();
  const night = await viewer();
  check("day, twilight and night follow the sun's height", day === 1 && sunset.daylight > 0.2 && sunset.daylight < 0.9 && night.daylight === 0, `daylight ${day} at 35 deg, ${sunset.daylight.toFixed(2)} at 0 deg, ${night.daylight} at -20 deg`);
  check("at night the background takes the night color and the sun is off", night.background === NIGHT && (!live || night.sun.strength === 0), `background ${night.background}, sun ${night.sun.strength}`);
  await call("setSun", null, { animate: false });

  // --- calm weather stands still; wind keeps the picture moving
  await call("setWeather", { condition: "sunny", windSpeed: 0 }, { animate: false });
  await frames();
  await wait(300);
  const calmBefore = (await viewer()).frames;
  await wait(600);
  const calmAfter = (await viewer()).frames;
  check("in calm, clear weather nothing is drawn while nothing changes", calmAfter - calmBefore <= 1, `${calmAfter - calmBefore} pictures in 0.6 s`);
  await call("setWeather", { condition: "sunny", windSpeed: 30 }, { animate: false });
  const windyBefore = (await viewer()).frames;
  await wait(1000);
  const windyAfter = (await viewer()).frames;
  // The headless browser draws in software and slowly; that it keeps drawing is what counts.
  check("in the wind the grass keeps moving", windyAfter - windyBefore >= 3, `${windyAfter - windyBefore} pictures in 1 s`);

  // --- rain falls around the house, not into it. From above, under a closed cloud cover, so
  // nothing but the rain moves; with some wind, so the drops are streaks, not dots.
  await call("setWeather", { condition: "pouring", windSpeed: 25, windBearing: 250, cloudCoverage: 100 }, { animate: false });
  await call("setSurroundings", "none"); // the lawn would move in the wind too
  await call("setView", { elevation: 90 }, { animate: false });
  await page.evaluate(() => window.twinhaus.whenIdle());
  const roomPoints = manifest.rooms.map((room) => [room.camera.target[0], room.bounds.min[1] + 0.01, room.camera.target[2]]);
  const around = Array.from({ length: 16 }, (_, index) => outside(index * 22.5, 0.9));
  const lawnPoints = await onScreen(around);
  await frames();
  const before = await patches([...roomPoints, ...lawnPoints], 21);
  await wait(250);
  await frames();
  const after = await patches([...roomPoints, ...lawnPoints], 21);
  const roomChange = largestChange(before.slice(0, roomPoints.length), after.slice(0, roomPoints.length));
  const lawnChange = largestChange(before.slice(roomPoints.length), after.slice(roomPoints.length));
  const pouring = await viewer();
  check("in the rain drops fall around the house", pouring.drops.rain > 0 && lawnPoints.length > 0 && lawnChange > 8, `${pouring.drops.rain} drops, ${lawnPoints.length} spots beside the house change by up to ${lawnChange}`);
  check("no rain falls into the rooms", roomChange <= 2, `${roomPoints.length} room middles change by up to ${roomChange}`);
  await call("setSurroundings", "grass");
  await call("resetCamera", { animate: false });

  // --- every condition, twice: no errors, no new shaders the second time
  let programs = 0;
  for (let round = 0; round < 2; round += 1) {
    for (const condition of CONDITIONS) {
      await call("setWeather", { condition, windSpeed: 25, windBearing: 200 }, { animate: false });
      await frames();
    }
    const state = await viewer();
    if (round === 0) programs = state.shaderPrograms;
    else check("showing every condition again builds no new shaders", state.shaderPrograms === programs, `${programs} -> ${state.shaderPrograms} programs`);
  }
  await call("setWeather", { condition: "snowy" }, { animate: false });
  const snowy = await viewer();
  check("snow falls and lies on the lawn", snowy.drops.snow > 0 && snowy.weather.snowCover > 0.5, `${snowy.drops.snow} flakes, cover ${snowy.weather.snowCover}`);
  await call("setWeather", { condition: "sunny" }); // fading out, as the app would send it
  await wait(1500);
  const afterSnow = await viewer();
  check("the snow stays on the ground after it has stopped snowing", afterSnow.weather.snowCover > 0.8 * snowy.weather.snowCover, `cover ${snowy.weather.snowCover} -> ${afterSnow.weather.snowCover} 1.5 s later`);
  await call("setWeather", { condition: "rainy", windSpeed: 5, snowCover: 0 }, { animate: false });
  const raining = await viewer();
  await call("setWeather", { condition: "sunny", snowCover: null });
  await wait(1500);
  const afterRain = await viewer();
  check("puddles come with the rain and stay after it has stopped", raining.weather.puddles > 0.5 && afterRain.weather.puddles > 0.8 * raining.weather.puddles, `puddles ${raining.weather.puddles} -> ${afterRain.weather.puddles} 1.5 s later`);
  await call("setWeather", { condition: "sunny", puddles: 0.7, snowCover: 0 }, { animate: false });
  const told = await viewer();
  await call("setWeather", { condition: "sunny", puddles: null, snowCover: null }, { animate: false });
  const forgotten = await viewer();
  check("puddles and snow the app reports from the history are shown, and handed back", told.weather.puddles === 0.7 && told.weather.snowCover === 0 && forgotten.weather.puddles === 0, `told ${told.weather.puddles}, then ${forgotten.weather.puddles}`);
  await call("setWeather", { condition: "hail" }, { animate: false });
  check("hail falls", (await viewer()).drops.hail > 0);
  await call("setWeather", { condition: "fog" }, { animate: false });
  check("fog comes with the fog condition", (await viewer()).weather.fog === 1);
  await call("setWeather", { condition: "partlycloudy", windSpeed: 10 }, { animate: false });
  const partly = await viewer();
  check("a partly cloudy sky is partly covered", partly.weather.clouds > 0.3 && partly.weather.clouds < 0.6, `clouds ${partly.weather.clouds}`);
  await call("setWeather", { condition: "cloudy", cloudCoverage: 20 }, { animate: false });
  check("the cloud cover of the weather entity wins over the condition", (await viewer()).weather.clouds === 0.2);
  await call("setWeather", { condition: "no-such-condition" }, { animate: false });
  await frames();
  check("an unknown condition is shown, not an error", (await viewer()).weather.condition === "no-such-condition");

  // --- without the garden the background is plain. Checked under a sun high in the south, a
  // few meters south of the house: no shadow reaches there, and the soft shadow at the foot of
  // the walls has ended.
  await call("setWeather", null, { animate: false });
  await call("setSurroundings", "none");
  await call("setSun", { azimuth: houseBearing + 180, elevation: 75 }, { animate: false });
  await call("setView", { elevation: 90 }, { animate: false });
  await page.evaluate(() => window.twinhaus.whenIdle());
  await frames();
  const plain = await viewer();
  const candidates = await onScreen([180, 150, 210, 120, 240].map((bearing) => outside(houseBearing + bearing, 2.6)));
  const [lawnSpot] = await sample([candidates[0] ?? outside(houseBearing + 180, 2.6)]);
  const expected = plain.background.match(/[0-9a-f]{2}/g).map((hex) => parseInt(hex, 16));
  check("without the garden the ground beside the house shows the background", Math.max(...lawnSpot.map((value, index) => Math.abs(value - expected[index]))) <= 6, `ground ${lawnSpot.map((value) => value.toFixed(0)).join(",")}, background ${plain.background}`);
  await call("setSurroundings", "grass");
  await call("setSun", null, { animate: false });
  await call("resetCamera", { animate: false });

  check("the viewer reported no errors", problems.length === 0, problems.slice(0, 3).join(" | "));
} catch (error) {
  failures += 1;
  console.error("[weather] failed:", error);
} finally {
  await browser.close();
  server.close();
}

console.log(failures ? `[weather] ${failures} check(s) FAILED` : "[weather] all checks passed");
process.exit(failures ? 1 : 0);
