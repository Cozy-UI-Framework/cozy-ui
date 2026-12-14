// Renders public/apple-touch-icon.png (the logo on the app-icon background). Needs Playwright with Chromium (dev only).
// Run: node scripts/make-og.mjs
// The social card public/og.png is made from real screenshots by the launch-shots harness: node scripts/launch-shots.mjs --og
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
const mark = readFileSync(join(root, "public/logo.svg"), "utf8");

const icon = `<!doctype html><html><body style="margin:0;width:180px;height:180px;display:grid;place-items:center;background:#F3E7C9">
<div style="width:150px;height:150px">${mark.replace("<svg ", '<svg width="150" height="150" ')}</div></body></html>`;

const b = await chromium.launch();
const q = await b.newPage({ viewport: { width: 180, height: 180 } });
await q.setContent(icon);
await q.screenshot({ path: join(root, "public/apple-touch-icon.png") });
await b.close();
console.log("wrote public/apple-touch-icon.png");
