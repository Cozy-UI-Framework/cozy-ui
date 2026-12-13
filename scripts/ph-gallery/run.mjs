// Product Hunt gallery generator: 9 slides (2540x1520 PNG) and a 480x480 thumbnail, from the REAL components.
//   pnpm build && node scripts/ph-gallery/run.mjs [outDir]      (default: ph-gallery-out/)
// 1. serves dist/ at /goozz-ui/, 2. capture.mjs screenshots the components (Paper material, XR emulator for VR/AR),
// 3. compose.mjs lays out each slide (headline, backdrop, browser frame, floating item card) in Goozz Paper.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, resolve, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { capture } from "./capture.mjs";
import { compose } from "./compose.mjs";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const dist = join(root, "dist");
const out = resolve(process.argv[2] ?? join(root, "ph-gallery-out"));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".json": "application/json", ".mp4": "video/mp4", ".glb": "model/gltf-binary", ".wasm": "application/wasm" };

const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!url.startsWith("/goozz-ui/")) { res.writeHead(404).end(); return; }
  let file = join(dist, url.slice("/goozz-ui/".length));
  try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); } catch { file = join(dist, "404.html"); }
  try { res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  const shots = join(out, "shots");
  await capture(browser, base, shots);
  await compose(shots, out);
  console.log(`done: ${out}`);
} finally {
  await browser.close();
  server.close();
}
