// Check the lamps and the day and night change of the packaged viewer (headless Chromium, Playwright).
//
// - Switching lamps on and off in many combinations builds no new shaders (a phone runs out
//   of memory or stalls when every combination compiles its own).
// - A tap beside a lamp still means the lamp.
// - With all lamps off again the picture is the starting picture.
// - A ceiling lamp is hidden in the home view, also while it is on, and shown in its room.
// - A heating radiator, a playing speaker and a cleaning robot move, and stop where they started.
// - Night and day fade and come back to the same picture.
// - The picture comes back after the graphics context was lost.
//
// Usage:
//   node lamp_check.mjs --artifacts <folder> [--width 448] [--height 920]
//   node lamp_check.mjs --help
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
  console.log("Usage: node lamp_check.mjs --artifacts <folder> [--width 448] [--height 920]\nChecks lamp switching, ceiling lamps, day and night, and recovery from a lost graphics context.");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
}

const artifacts = resolve(option("artifacts"));
const width = Number(option("width", 448));
const height = Number(option("height", 920));
const NIGHT = "#1e2028";
if (!existsSync(join(artifacts, "viewer", "index.html"))) {
  console.error(`[lamps] ${join(artifacts, "viewer", "index.html")} is missing. Run tools/package.py first.`);
  process.exit(2);
}

const manifest = JSON.parse(await readFile(join(artifacts, "manifest.json"), "utf8"));
const lamps = manifest.devices.filter((device) => device.type === "light");
const ceiling = lamps.filter((device) => device.mount === "ceiling");
const server = await serveFolder(artifacts);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let failures = 0;

function check(name, passed, detail = "") {
  if (!passed) failures += 1;
  console.log(`[lamps] ${passed ? "ok  " : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
}

try {
  if (!lamps.length) {
    console.log("[lamps] this house has no lamps; nothing to check");
  } else {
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
    const picture = () => page.evaluate(() => document.getElementById("twinhaus-canvas").toDataURL());
    const settle = async () => {
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      await page.evaluate(() => window.twinhaus.whenIdle());
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    };
    const switchLamp = (id, on) => page.evaluate(([lamp, state]) => window.twinhaus.setDeviceState(lamp, { on: state, brightness: 255 }), [id, on]);
    const allOff = async () => {
      for (const lamp of lamps) await switchLamp(lamp.id, false);
      await settle();
    };

    // Go through everything once, so every kind of material has been drawn before counting.
    for (const lamp of lamps) await switchLamp(lamp.id, true);
    await page.evaluate((room) => window.twinhaus.focusRoom(room, { animate: false }), (ceiling[0] ?? lamps[0]).roomId);
    await settle();
    await page.evaluate(() => {
      window.twinhaus.focusRoom(null, { animate: false });
      window.twinhaus.setDaylight(0, { animate: false });
    });
    await settle();
    await page.evaluate(() => window.twinhaus.setDaylight(1, { animate: false }));
    await allOff();
    const start = await viewer();
    const startPicture = await picture();
    const unbaked = lamps.filter((lamp) => lamp.emitter?.castsLight && !lamp.emitter.baked).length;
    check("lamps with baked light need no lights at runtime", start.lampLights === Math.min(unbaked, 8), `${lamps.length - unbaked} of ${lamps.length} lamp(s) baked, ${start.lampLights} runtime light(s)`);

    // --- many combinations
    const on = new Set();
    let seed = 7;
    for (let step = 0; step < 48; step += 1) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const lamp = lamps[seed % lamps.length];
      if (on.has(lamp.id)) on.delete(lamp.id);
      else on.add(lamp.id);
      await switchLamp(lamp.id, on.has(lamp.id));
      if (step % 6 === 5) await settle();
    }
    await settle();
    const after = await viewer();
    check("switching lamps on and off builds no new shaders", after.shaderPrograms === start.shaderPrograms, `${start.shaderPrograms} before, ${after.shaderPrograms} after 48 switches`);
    await allOff();
    check("with all lamps off again the picture is the starting picture", (await picture()) === startPicture);

    // --- ceiling lamps
    if (ceiling.length) {
      const lamp = ceiling[0];
      const hiddenAtHome = (await viewer()).hiddenDevices;
      check("ceiling lamps are hidden in the home view", ceiling.every((device) => hiddenAtHome.includes(device.id)), `${ceiling.length} ceiling lamp(s)`);
      await switchLamp(lamp.id, true);
      await settle();
      const lit = await viewer();
      check("a ceiling lamp that is on stays hidden, and its light shows", lit.hiddenDevices.includes(lamp.id) && (await picture()) !== startPicture);
      await page.evaluate((room) => window.twinhaus.focusRoom(room), lamp.roomId);
      await settle();
      check("in its room the ceiling lamp is shown", !(await viewer()).hiddenDevices.includes(lamp.id));
      await page.evaluate(() => window.twinhaus.focusRoom(null));
      await settle();
      check("back in the home view it is hidden again", (await viewer()).hiddenDevices.includes(lamp.id));
      await allOff();
      check("after the visit the picture is the starting picture", (await picture()) === startPicture);
    } else {
      console.log("[lamps] no ceiling lamp in this house; skipping those checks");
    }

    // --- a tap beside a lamp still means the lamp, and does not leave the room
    {
      const lamp = lamps[0];
      await page.evaluate((room) => {
        window.tapped = [];
        window.twinhaus.onDeviceTapped = (payload) => window.tapped.push(payload.deviceId);
        window.twinhaus.focusRoom(room, { animate: false });
      }, lamp.roomId);
      await settle();
      const at = await page.evaluate((id) => window.twinhaus.getScreenPosition(id), lamp.id);
      await page.mouse.click(at.x + 26, at.y + 10);
      await settle();
      const result = await page.evaluate(() => ({ tapped: window.tapped, room: window.twinhaus.getState().focusedRoom }));
      check("a tap beside a lamp means the lamp and stays in the room", result.tapped[0] === lamp.id && result.room === lamp.roomId, `tapped ${result.tapped[0] ?? "nothing"}`);
      await page.evaluate(() => window.twinhaus.focusRoom(null, { animate: false }));
      await allOff();
      check("after the tap test the picture is the starting picture", (await picture()) === startPicture);
    }

    // --- radiators, speakers and the robot: the animation runs while they work, and leaves nothing behind
    {
      const WORKING = { climate: { hvacAction: "heating" }, media_player: { state: "playing" }, vacuum: { state: "cleaning" } };
      const RESTING = { climate: { hvacAction: "idle" }, media_player: { state: "idle" }, vacuum: { state: "docked" } };
      const workers = manifest.devices.filter((device) => WORKING[device.type]);
      for (const device of workers) {
        await page.evaluate(([id, state]) => window.twinhaus.setDeviceState(id, state), [device.id, WORKING[device.type]]);
        await settle();
        const running = (await viewer()).animating.includes(device.id);
        const first = await picture();
        await page.waitForTimeout(400);
        const moved = (await picture()) !== first;
        check(`${device.id} (${device.type}) shows that it is working, and the picture moves`, running && moved, running && moved ? "" : running ? "the picture stands still" : "no animation");
        await page.evaluate(([id, state]) => window.twinhaus.setDeviceState(id, state), [device.id, RESTING[device.type]]);
        await settle();
        const state = await viewer();
        check(`${device.id} at rest: nothing moves and the picture is the starting picture`, state.animating.length === 0 && (await picture()) === startPicture);
      }
      if (!workers.length) console.log("[lamps] no radiator, speaker or robot in this house; skipping those checks");
    }

    // --- day and night
    const corner = () =>
      page.evaluate(() => {
        const source = document.getElementById("twinhaus-canvas");
        const copy = document.createElement("canvas");
        copy.width = copy.height = 1;
        const context = copy.getContext("2d");
        context.drawImage(source, 3, 3, 1, 1, 0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      });
    const dayCorner = await corner();
    await page.evaluate(() => window.twinhaus.setDaylight(0));
    await settle();
    const night = await viewer();
    const nightCorner = await corner();
    // The corner of the screen is garden or, beyond its edge, the page background: either way
    // it must get dark. The page background itself is what the viewer reports.
    const wanted = [1, 3, 5].map((index) => parseInt(NIGHT.slice(index, index + 2), 16));
    const cleared = (night.background ?? "").match(/[0-9a-f]{2}/g)?.map((hex) => parseInt(hex, 16)) ?? nightCorner;
    const close = cleared.every((value, index) => Math.abs(value - wanted[index]) <= 3);
    const sum = (color) => color.reduce((total, value) => total + value, 0);
    const darker = sum(nightCorner) < 0.5 * sum(dayCorner);
    check("night: the house and its surroundings darken and the background takes the night color", night.daylight === 0 && close && darker && (await picture()) !== startPicture, `corner ${dayCorner.join(",")} -> ${nightCorner.join(",")}, background ${night.background}`);
    await page.evaluate(() => window.twinhaus.setDaylight(1));
    await settle();
    check("day again: the picture is the starting picture", (await picture()) === startPicture);

    // --- the graphics context is taken away and given back
    await page.evaluate(() => {
      window.contextTest = document.getElementById("twinhaus-canvas").getContext("webgl2").getExtension("WEBGL_lose_context");
      window.contextTest.loseContext();
    });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.contextTest.restoreContext());
    await page.waitForTimeout(600);
    await page.evaluate((id) => window.twinhaus.setDeviceState(id, { on: true }), lamps[0].id);
    await settle();
    await allOff();
    check("after a lost graphics context the picture comes back", (await picture()) === startPicture);

    const expected = problems.filter((text) => !/context lost|CONTEXT_LOST/i.test(text));
    check("the viewer reported no errors", expected.length === 0, expected.join("; "));
  }
} catch (error) {
  failures += 1;
  console.error("[lamps] failed:", error);
} finally {
  await browser.close();
  server.close();
}
console.log(failures ? `[lamps] ${failures} check(s) FAILED` : "[lamps] all checks passed");
process.exit(failures ? 1 : 0);
