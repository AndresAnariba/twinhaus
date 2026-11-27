// Serve an artifacts folder on a local port, for the Playwright scripts in this folder.
// Listens on 127.0.0.1 only and never caches, so a rebuilt viewer is picked up at once.

import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".glb": "model/gltf-binary", ".png": "image/png", ".md": "text/markdown" };

/** Returns { base, close }: the URL the folder is served under, and a function that stops the server. */
export async function serveFolder(folder) {
  const server = createServer((request, response) => {
    const path = normalize(join(folder, decodeURIComponent(new URL(request.url, "http://localhost").pathname)));
    if (!path.startsWith(folder + sep) || !existsSync(path) || !statSync(path).isFile()) {
      response.writeHead(404).end("not found");
      return;
    }
    response.writeHead(200, { "Content-Type": MIME[extname(path)] || "application/octet-stream", "Cache-Control": "no-store" });
    createReadStream(path).pipe(response);
  });
  await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
