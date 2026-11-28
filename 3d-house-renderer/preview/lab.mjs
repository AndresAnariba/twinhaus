// Open the weather lab: the viewer in your browser with a test panel for the sun, the house's
// orientation, every weather condition, wind, clouds, puddles and snow.
//
// Serves the artifacts folder on a local port (127.0.0.1 only) until you press Ctrl+C.
//
// Usage:
//   node lab.mjs --artifacts <folder> [--no-open]
//   node lab.mjs --help

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

import { serveFolder } from "./serve.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};

if (args.includes("--help") || args.includes("-h") || !option("artifacts")) {
  console.log("Usage: node lab.mjs --artifacts <folder> [--no-open]\nServes the folder and opens the viewer with the weather lab panel. Ctrl+C stops it.");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
}

const artifacts = resolve(option("artifacts"));
if (!existsSync(join(artifacts, "viewer", "index.html"))) {
  console.error(`[lab] ${join(artifacts, "viewer", "index.html")} is missing. Run tools/package.py first.`);
  process.exit(2);
}

const server = await serveFolder(artifacts);
const url = `${server.base}/viewer/index.html?manifest=../manifest.json&lab=1&demo=1&rotate=1&nightBackground=%231e2028`;
console.log(`[lab] ${url}`);
console.log("[lab] tap a room to open it, tap a device to switch it; drag to turn, two fingers or the wheel to zoom. Ctrl+C stops the lab.");

if (!args.includes("--no-open")) {
  // The default browser, whatever the system.
  const [command, parameters] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  try {
    spawn(command, parameters, { stdio: "ignore", detached: true }).unref();
  } catch {
    console.log("[lab] could not open a browser; open the address above yourself");
  }
}

process.on("SIGINT", () => {
  server.close();
  process.exit(0);
});
