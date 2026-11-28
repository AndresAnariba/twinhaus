// Take QA screenshots of the viewer with Playwright (headless Chromium).
// Serves the artifacts folder on a local port, drives the viewer through its bridge API and
// saves PNGs to <artifacts>/previews/.
//
// Usage:
//   node screenshot.mjs --artifacts <folder> [--shots <shots.json>] [--width 1280] [--height 960] [--scale 1]
//   node screenshot.mjs --help
//
// Without --shots it takes the standard set: home view, every room, and every light switched on.
// A shots file is a JSON array of
//   { "name", "focusRoom"?, "azimuth"?, "elevation"?, "zoom"?, "daylight"?, "nightBackground"?, "states"?: { deviceId: state },
//     "closeUp"?: { "device", "width", "height" }, "wait"?: milliseconds,
//     "sun"?: { "azimuth", "elevation" }, "weather"?: { "condition", "windSpeed", ... }, "surroundings"?: "grass" | "none",
//     "upBearing"?: degrees }.
// "closeUp" saves only the part of the picture around one device (size in CSS pixels; use
// --scale for more detail). "wait" lets a running animation move on before the picture is taken.
// "sun" sets the real sun (compass degrees, as Home Assistant gives it) and with it day and
// night; without it the house's own sun and "daylight" (default 1) are used. "weather" is
// shown at once; without it the sky is clear and calm.

import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

import { serveFolder } from "./serve.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};

if (args.includes("--help") || args.includes("-h") || !option("artifacts")) {
  console.log("Usage: node screenshot.mjs --artifacts <folder> [--shots <shots.json>] [--width 1280] [--height 960] [--scale 1]\nSaves PNG screenshots of the viewer to <artifacts>/previews/.");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
}

const artifacts = resolve(option("artifacts"));
const width = Number(option("width", 1280));
const height = Number(option("height", 960));
const scale = Number(option("scale", 1));
const previews = join(artifacts, "previews");
if (!existsSync(join(artifacts, "viewer", "index.html"))) {
  console.error(`[screenshot] ${join(artifacts, "viewer", "index.html")} is missing. Run tools/package.py first.`);
  process.exit(2);
}

const server = await serveFolder(artifacts);
const base = server.base;

const manifest = JSON.parse(await readFile(join(artifacts, "manifest.json"), "utf8"));
const lights = manifest.devices.filter((device) => device.type === "light");
const lightsOn = Object.fromEntries(lights.map((device) => [device.id, { on: true, brightness: 255 }]));
const lightsOff = Object.fromEntries(lights.map((device) => [device.id, { on: false }]));
// The resting state of every device, so that a shot does not inherit the states of the shot before it.
const IDLE = { light: { on: false }, switch: { on: false }, climate: { hvacAction: "idle" }, media_player: { state: "idle" }, vacuum: { state: "docked" } };
const idle = Object.fromEntries(manifest.devices.map((device) => [device.id, IDLE[device.type] ?? {}]));
let shots = [
  { name: "viewer_home", focusRoom: null, states: lightsOff },
  { name: "viewer_home_lights_on", focusRoom: null, states: lightsOn },
  ...manifest.rooms.map((room) => ({ name: `viewer_room_${room.id}`, focusRoom: room.id, states: lightsOff })),
  ...manifest.rooms
    .filter((room) => lights.some((device) => device.roomId === room.id))
    .map((room) => ({ name: `viewer_room_${room.id}_lights_on`, focusRoom: room.id, states: lightsOn })),
];
if (option("shots")) shots = JSON.parse(await readFile(resolve(option("shots")), "utf8"));

await mkdir(previews, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.setDefaultTimeout(60000); // never hang forever: a stuck step fails the run instead
  const problems = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(String(error)));
  await page.goto(`${base}/viewer/index.html?manifest=../manifest.json&capture=1`);
  await page.waitForFunction(() => window.twinhaus && window.twinhaus.ready === true, null, { timeout: 60000 });

  for (const shot of shots) {
    await page.evaluate(async (current) => {
      const viewer = window.twinhaus;
      viewer.focusRoom(current.focusRoom ?? null, { animate: false });
      viewer.resetCamera({ animate: false }); // every shot starts from the default view
      viewer.setView({ azimuth: current.azimuth, elevation: current.elevation, zoom: current.zoom }, { animate: false });
      viewer.setNightBackground(current.nightBackground ?? null);
      viewer.setSurroundings?.(current.surroundings ?? "grass");
      viewer.setOrientation?.(current.upBearing ?? current.houseBearing);
      viewer.setWeather?.(current.weather ?? null, { animate: false });
      if (current.sun) {
        viewer.setSun(current.sun, { animate: false }); // day and night follow it
      } else {
        viewer.setSun?.(null, { animate: false });
        viewer.setDaylight(current.daylight ?? 1, { animate: false });
      }
      viewer.setDeviceStates(current.idle); // every shot starts with all devices off
      if (current.states) viewer.setDeviceStates(current.states);
      await viewer.whenIdle();
    }, { ...shot, idle, houseBearing: manifest.site?.upBearing ?? 0 });
    await page.waitForTimeout(700 + (shot.wait ?? 0)); // let dimming and wall fading settle
    await page.evaluate(() => window.twinhaus.whenIdle());
    const file = join(previews, `${shot.name}.png`);
    let clip;
    if (shot.closeUp) {
      const point = await page.evaluate((id) => window.twinhaus.getScreenPosition(id), shot.closeUp.device);
      if (!point) throw new Error(`shot ${shot.name}: no device ${shot.closeUp.device}`);
      const clipWidth = Math.min(width, shot.closeUp.width);
      const clipHeight = Math.min(height, shot.closeUp.height);
      clip = {
        x: Math.round(Math.min(width - clipWidth, Math.max(0, point.x - clipWidth / 2))),
        y: Math.round(Math.min(height - clipHeight, Math.max(0, point.y - clipHeight / 2))),
        width: clipWidth,
        height: clipHeight,
      };
    }
    await page.screenshot({ path: file, animations: "allow", caret: "initial", clip });
    console.log(`[screenshot] ${file}`);
  }
  if (problems.length) {
    failed = true;
    console.error("[screenshot] the viewer reported errors:\n  " + problems.join("\n  "));
  }
} catch (error) {
  failed = true;
  console.error("[screenshot] failed:", error);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
