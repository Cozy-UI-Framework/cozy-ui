// Renders public/og.png (1200x630 social card) and public/apple-touch-icon.png with the kit's own CSS.
// Needs Playwright with Chromium (dev only). Run: node scripts/make-og.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
const css = readFileSync(join(root, "public/r/cozy.css"), "utf8");
const font = (w) => `data:font/ttf;base64,${readFileSync(join(root, `scripts/fonts/CozyPaper-${w}.ttf`)).toString("base64")}`;
const wordmark = readFileSync(join(root, "public/logo-wordmark.svg"), "utf8");
const mark = readFileSync(join(root, "public/logo.svg"), "utf8");

const og = `<!doctype html><html><head><style>
@font-face{font-family:"Cozy Paper";src:url(${font("Regular")});font-weight:400}
@font-face{font-family:"Cozy Paper";src:url(${font("ExtraLight")});font-weight:200}
${css}
*{box-sizing:border-box}html,body{margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:var(--cz-font-family);color:var(--cz-text);
background:radial-gradient(circle,color-mix(in srgb,var(--cz-outline) 12%,transparent) 1.4px,transparent 1.8px) 0 0/22px 22px,linear-gradient(180deg,var(--cz-page-sky),var(--cz-page) 70%)}
.wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;height:100%;padding:64px 64px 56px}
.wm svg{height:64px;width:auto}
h1{margin:34px 0 18px;font-weight:100;font-size:72px;line-height:1.02;letter-spacing:-.02em}
p{margin:0;font-size:24px;white-space:nowrap;color:var(--cz-text-muted)}
.right{display:grid;align-content:center;gap:26px}
.row{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}
.cz-button{font-size:22px;min-height:58px;padding:0 26px}
.cz-switch{scale:1.3;transform-origin:left center;margin-right:18px}
.cz-badge{font-size:18px}
.cz-progress{height:28px}
</style></head><body><div class="wrap">
<div><div class="wm">${wordmark}</div><h1>Cozy UI for 2D, 3D, VR &amp; AR</h1><p>63 components · game UI · MIT</p></div>
<div class="right">
 <div class="row"><button class="cz-button cz-button--primary">Harvest</button><button class="cz-button cz-button--secondary">Later</button><button class="cz-button cz-button--success">Done</button></div>
 <div class="row" style="align-items:center"><span class="cz-switch" data-state="checked"><span class="cz-switch__thumb"></span></span><span class="cz-badge">+120 coins</span><span class="cz-badge cz-badge--success">Ripe</span><span class="cz-badge cz-badge--info">Rain</span></div>
 <div class="cz-progress"><div class="cz-progress__fill" style="transform:translateX(-28%);animation:none"></div></div>
 <div class="cz-card" style="padding:18px 22px;gap:6px"><div style="font-size:22px">Rice paddy · level 2</div><div style="color:var(--cz-text-muted);font-size:17px">Ready to harvest in 12 minutes.</div></div>
</div></div></body></html>`;

const icon = `<!doctype html><html><body style="margin:0;width:180px;height:180px;display:grid;place-items:center;background:#F3E7C9">
<div style="width:150px;height:150px">${mark.replace("<svg ", '<svg width="150" height="150" ')}</div></body></html>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(og, { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: join(root, "public/og.png") });
const q = await b.newPage({ viewport: { width: 180, height: 180 } });
await q.setContent(icon);
await q.screenshot({ path: join(root, "public/apple-touch-icon.png") });
await b.close();
console.log("wrote public/og.png, public/apple-touch-icon.png");
