// Bundle the viewer into a self-contained folder: index.html + viewer.js (three.js included).
// The bundle is a classic script (no ES modules, no network), so it loads in Android WebView
// and iOS WKWebView from app assets.
//
// Usage:
//   node build_viewer.mjs --out <folder>      default: ../artifacts/viewer
//   node build_viewer.mjs --help

import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: node build_viewer.mjs [--out <folder>] [--no-minify]\nBundles preview/viewer into <folder>/index.html and <folder>/viewer.js.\nDefault output: ../artifacts/viewer");
  process.exit(0);
}

const outIndex = args.indexOf("--out");
const outDir = resolve(outIndex >= 0 ? args[outIndex + 1] : resolve(here, "..", "artifacts", "viewer"));

await mkdir(outDir, { recursive: true });
await build({
  entryPoints: [resolve(here, "viewer", "src", "main.js")],
  bundle: true,
  format: "iife",
  target: ["es2020"],
  minify: !args.includes("--no-minify"),
  legalComments: "none",
  outfile: resolve(outDir, "viewer.js"),
  logLevel: "warning",
});
await copyFile(resolve(here, "viewer", "index.html"), resolve(outDir, "index.html"));
await copyFile(resolve(here, "viewer", "BRIDGE.md"), resolve(outDir, "BRIDGE.md"));
console.log(`[viewer] bundled to ${outDir}`);
