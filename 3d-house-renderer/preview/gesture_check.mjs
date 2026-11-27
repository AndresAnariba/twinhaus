// Check the viewer's touch gestures with real multi-touch input (headless Chromium, Playwright).
// Serves the artifacts folder, opens the viewer at phone size and drives it with touch events:
// tap, drag, pinch, two-finger drag, double tap. Reads the result back through the bridge.
//
// Usage:
//   node gesture_check.mjs --artifacts <folder> [--width 448] [--height 920]
//   node gesture_check.mjs --help
//
// Exit code 0 when every check passes.

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

import { serveFolder } from "./serve.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};

if (args.includes("--help") || args.includes("-h") || !option("artifacts")) {
  console.log("Usage: node gesture_check.mjs --artifacts <folder> [--width 448] [--height 920]\nChecks tap, rotate, pinch zoom, two-finger tilt and double tap in the packaged viewer.");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
}

const artifacts = resolve(option("artifacts"));
const width = Number(option("width", 448));
const height = Number(option("height", 920));
if (!existsSync(join(artifacts, "viewer", "index.html"))) {
  console.error(`[gestures] ${join(artifacts, "viewer", "index.html")} is missing. Run tools/package.py first.`);
  process.exit(2);
}

const server = await serveFolder(artifacts);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const cx = Math.round(width / 2);
const cy = Math.round(height / 2);
let failures = 0;

function check(name, passed, detail = "") {
  if (!passed) failures += 1;
  console.log(`[gestures] ${passed ? "ok  " : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
}

try {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  const problems = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(String(error)));
  await page.goto(`${server.base}/viewer/index.html?manifest=../manifest.json&capture=1&rotate=1`);
  await page.waitForFunction(() => window.twinhaus && window.twinhaus.ready === true, null, { timeout: 60000 });

  const client = await context.newCDPSession(page);
  // Every call lists the fingers that are down; Chromium works out which were pressed, moved or lifted.
  const touch = (type, points) => client.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y], id) => ({ x: Math.round(x), y: Math.round(y), id })) });
  const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const viewer = () => page.evaluate(() => window.twinhaus.getState());
  const picture = () => page.evaluate(() => document.getElementById("twinhaus-canvas").toDataURL());
  const settle = async () => {
    await frame();
    await page.evaluate(() => window.twinhaus.whenIdle());
    await frame();
  };
  const round = (value) => Math.round(value * 100) / 100;

  /** Move the fingers from one set of points to another. keepDown leaves them on the screen. */
  async function drag(from, to, { steps = 12, keepDown = false } = {}) {
    await touch("touchStart", from);
    for (let step = 1; step <= steps; step += 1) {
      const k = step / steps;
      await touch("touchMove", from.map(([x, y], finger) => [x + (to[finger][0] - x) * k, y + (to[finger][1] - y) * k]));
      await frame();
    }
    if (!keepDown) {
      await touch("touchEnd", []);
      await settle();
    }
  }
  const pinch = (fromGap, toGap, x = cx, y = cy) => drag([[x - fromGap / 2, y], [x + fromGap / 2, y]], [[x - toGap / 2, y], [x + toGap / 2, y]]);
  const tilt = (distance) => drag([[cx - 50, cy], [cx + 50, cy]], [[cx - 50, cy + distance], [cx + 50, cy + distance]]);
  async function tapAt(x, y) {
    await touch("touchStart", [[x, y]]);
    await touch("touchEnd", []);
  }

  await settle();
  const start = await viewer();
  const startPicture = await picture();
  check("starts on the default view, not zoomed", start.view === "default" && start.zoom === 1, `view ${start.view}, zoom ${start.zoom}, closest zoom ${round(start.maxZoom)}`);

  // --- zoom
  await pinch(80, 240);
  let now = await viewer();
  check("spreading two fingers zooms in", now.zoom > 1.5 && now.zoom <= now.maxZoom, `zoom ${round(now.zoom)}`);

  await pinch(40, 400);
  await pinch(40, 400);
  now = await viewer();
  check("zooming in stops at a limit", Math.abs(now.zoom - now.maxZoom) < 1e-6 && now.maxZoom > 1.5, `zoom ${round(now.zoom)} of ${round(now.maxZoom)}`);

  await pinch(400, 30);
  await pinch(400, 30);
  now = await viewer();
  check("zooming out stops where it started", now.zoom === 1, `zoom ${now.zoom}`);
  check("zoomed all the way out the picture is the starting picture", (await picture()) === startPicture);

  await pinch(60, 220, cx + 90, cy - 60); // away from the middle, so the view also moves
  now = await viewer();
  const zoomedPicture = await picture();
  await tapAt(cx, cy);
  await tapAt(cx, cy);
  await settle();
  const afterDoubleTap = await viewer();
  check("a double tap while zoomed in returns to the starting zoom", now.zoom > 1.5 && afterDoubleTap.zoom === 1 && afterDoubleTap.focusedRoom === null, `zoom ${round(now.zoom)} -> ${afterDoubleTap.zoom}`);
  check("after the double tap the picture is the starting picture", zoomedPicture !== startPicture && (await picture()) === startPicture);

  // --- tilt: the angle follows two fingers and stays where they stop
  await tilt(8); // less than the movement that starts a gesture: two fingers resting on the screen
  now = await viewer();
  check("two fingers that barely move change nothing", now.elevation === start.elevation && now.zoom === 1, `elevation ${round(now.elevation)}`);

  await tilt(120);
  const lifted = await viewer();
  check("two fingers dragged down tilt towards the top view", lifted.elevation > start.elevation + 15 && lifted.elevation < 80 && lifted.zoom === 1 && lifted.azimuth === start.azimuth, `elevation ${round(start.elevation)} -> ${round(lifted.elevation)}`);

  await page.waitForTimeout(600);
  await settle();
  now = await viewer();
  check("the angle stays where the fingers stopped", now.elevation === lifted.elevation, `elevation ${round(now.elevation)}`);

  await tilt(-60);
  now = await viewer();
  check("two fingers dragged up tilt back down", now.elevation < lifted.elevation - 5 && now.elevation > start.elevation, `elevation ${round(now.elevation)}`);

  await tilt(380);
  now = await viewer();
  check("the tilt stops at the view from straight above", now.elevation === 90 && now.view === "top", `elevation ${round(now.elevation)}`);

  await tilt(-420);
  await tilt(-420);
  now = await viewer();
  check("the tilt stops at the view along the floor", now.elevation === 0 && now.view === "side", `elevation ${round(now.elevation)}`);

  await page.evaluate(() => window.twinhaus.resetCamera({ animate: false }));
  await settle();
  check("resetting the camera after tilting restores the starting picture", (await picture()) === startPicture);

  // --- rotate
  await drag([[cx + 60, cy]], [[cx - 40, cy]]);
  now = await viewer();
  const turned = ((now.azimuth - start.azimuth + 540) % 360) - 180;
  check("one finger dragged sideways rotates", Math.abs(turned - 35) < 4 && now.elevation === start.elevation && now.zoom === 1, `turned ${round(turned)} degrees`);
  check("rotating does not change the size of the house", Math.abs(now.maxZoom - start.maxZoom) < 1e-9, `closest zoom ${round(now.maxZoom)} before and after`);

  // --- a finger left down after a pinch does nothing
  // The touch input above can only lift all fingers at once, so this one uses pointer events.
  const pointer = (type, id, x, y) =>
    page.evaluate(([name, pointerId, clientX, clientY]) => {
      const event = new PointerEvent(name, { pointerId, pointerType: "touch", clientX, clientY, bubbles: true, isPrimary: pointerId === 11 });
      document.getElementById("twinhaus-canvas").dispatchEvent(event);
    }, [type, id, x, y]);
  await pointer("pointerdown", 11, cx - 40, cy);
  await pointer("pointerdown", 12, cx + 40, cy);
  for (let step = 1; step <= 10; step += 1) {
    await pointer("pointermove", 11, cx - 40 - step * 7, cy);
    await pointer("pointermove", 12, cx + 40 + step * 7, cy);
    await frame();
  }
  const pinched = await viewer();
  await pointer("pointerup", 12, cx + 110, cy);
  for (let step = 1; step <= 5; step += 1) {
    await pointer("pointermove", 11, cx - 110 + step * 20, cy);
    await frame();
  }
  await pointer("pointerup", 11, cx - 10, cy);
  await settle();
  now = await viewer();
  check("a finger left down after a pinch neither rotates nor taps", pinched.zoom > 1.5 && now.azimuth === pinched.azimuth && now.zoom === pinched.zoom && now.focusedRoom === null, `zoom ${round(now.zoom)}`);

  // --- taps
  await page.evaluate(() => window.twinhaus.resetCamera({ animate: false }));
  await settle();
  check("resetting the camera restores the starting picture", (await picture()) === startPicture);

  // What a "reset view" button does: leave the room and return to the default view, in one go.
  await page.evaluate(() => window.twinhaus.focusRoom(window.twinhaus.getState().rooms[0]));
  await settle();
  const inRoom = await picture();
  await page.evaluate(() => {
    window.twinhaus.focusRoom(null);
    window.twinhaus.resetCamera();
  });
  await settle();
  check("leaving a room and resetting the camera at once returns to the whole house", inRoom !== startPicture && (await picture()) === startPicture);

  // Find a point of the screen that lies on a room.
  let spot = null;
  for (const [dx, dy] of [[0, 0], [-60, 0], [60, 0], [0, -50], [0, 50], [-60, -50], [60, 50], [-110, 0], [110, 0]]) {
    await tapAt(cx + dx, cy + dy);
    await page.waitForTimeout(350); // longer than the double tap time
    await settle();
    const room = (await viewer()).focusedRoom;
    await page.evaluate(() => window.twinhaus.focusRoom(null, { animate: false }));
    await settle();
    if (room) {
      spot = { x: cx + dx, y: cy + dy, room };
      break;
    }
  }
  check("a tap on a room opens it", spot !== null, spot ? `room at ${spot.x}, ${spot.y}` : "no room found under the test points");

  if (spot) {
    await tapAt(spot.x, spot.y);
    const atOnce = (await viewer()).focusedRoom;
    check("not zoomed in, a tap acts at once", atOnce === spot.room);
    await settle();

    // The open room is in the middle of the screen now. Tapping it again leaves it.
    let left = false;
    for (const [dx, dy] of [[0, 0], [0, 40], [-40, 0], [40, 0], [0, -40]]) {
      await tapAt(cx + dx, cy + dy);
      await page.waitForTimeout(350);
      await settle();
      const room = (await viewer()).focusedRoom;
      if (room === null) {
        left = true;
        break;
      }
      await page.evaluate((id) => window.twinhaus.focusRoom(id, { animate: false }), spot.room);
      await settle();
    }
    check("a tap on the open room goes back to the whole house", left);
    check("back out of the room the picture is the starting picture", (await picture()) === startPicture);

    // Zoomed in, one tap still works: it waits a moment to see whether a second one follows.
    await page.evaluate(() => window.twinhaus.setView({ zoom: 1.6 }, { animate: false }));
    await settle();
    await tapAt(cx, cy);
    const waiting = (await viewer()).focusedRoom;
    await page.waitForTimeout(350);
    await settle();
    now = await viewer();
    check("zoomed in, a single tap acts after a short wait", waiting === null && now.focusedRoom !== null && now.zoom === 1, `opened ${now.focusedRoom ? "a room" : "nothing"}`);
  }

  check("the viewer reported no errors", problems.length === 0, problems.join("; "));
} catch (error) {
  failures += 1;
  console.error("[gestures] failed:", error);
} finally {
  await browser.close();
  server.close();
}
console.log(failures ? `[gestures] ${failures} check(s) FAILED` : "[gestures] all checks passed");
process.exit(failures ? 1 : 0);
