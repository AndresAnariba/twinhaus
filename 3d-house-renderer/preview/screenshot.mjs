// Take QA screenshots of the viewer with Playwright (headless Chromium).
// Serves the artifacts folder on a local port, drives the viewer through its bridge API and
// saves PNGs to <artifacts>/previews/.
//
// Usage:
//   node screenshot.mjs --artifacts <folder> [--shots <shots.json>] [--width 1280] [--height 960]
//   node screenshot.mjs --help
//
// Without --shots it takes the standard set: home view, every room, and every light switched on.
// A shots file is a JSON array of
//   { "name", "focusRoom"?, "azimuth"?, "elevation"?, "daylight"?, "states"?: { deviceId: state } }.

import { createReadStream, existsSync, statSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};

if (args.includes("--help") || args.includes("-h") || !option("artifacts")) {
  console.log("Usage: node screenshot.mjs --artifacts <folder> [--shots <shots.json>] [--width 1280] [--height 960]\nSaves PNG screenshots of the viewer to <artifacts>/previews/.");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
}

const artifacts = resolve(option("artifacts"));
const width = Number(option("width", 1280));
const height = Number(option("height", 960));
const previews = join(artifacts, "previews");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".glb": "model/gltf-binary", ".png": "image/png", ".md": "text/markdown" };

if (!existsSync(join(artifacts, "viewer", "index.html"))) {
  console.error(`[screenshot] ${join(artifacts, "viewer", "index.html")} is missing. Run tools/package.py first.`);
  process.exit(2);
}

const server = createServer((request, response) => {
  const path = normalize(join(artifacts, decodeURIComponent(new URL(request.url, "http://localhost").pathname)));
  if (!path.startsWith(artifacts + sep) || !existsSync(path) || !statSync(path).isFile()) {
    response.writeHead(404).end("not found");
    return;
  }
  response.writeHead(200, { "Content-Type": MIME[extname(path)] || "application/octet-stream", "Cache-Control": "no-store" });
  createReadStream(path).pipe(response);
});
await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const base = `http://127.0.0.1:${server.address().port}`;

const manifest = JSON.parse(await readFile(join(artifacts, "manifest.json"), "utf8"));
const lights = manifest.devices.filter((device) => device.type === "light");
const lightsOn = Object.fromEntries(lights.map((device) => [device.id, { on: true, brightness: 255 }]));
const lightsOff = Object.fromEntries(lights.map((device) => [device.id, { on: false }]));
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
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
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
      if (current.azimuth !== undefined || current.elevation !== undefined) {
        viewer.setView({ azimuth: current.azimuth, elevation: current.elevation }, { animate: false });
      } else {
        viewer.resetCamera({ animate: false });
      }
      viewer.setDaylight(current.daylight ?? 1);
      if (current.states) viewer.setDeviceStates(current.states);
      await viewer.whenIdle();
    }, shot);
    await page.waitForTimeout(700); // let dimming and wall fading settle
    await page.evaluate(() => window.twinhaus.whenIdle());
    const file = join(previews, `${shot.name}.png`);
    await page.screenshot({ path: file, animations: "allow", caret: "initial" });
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
