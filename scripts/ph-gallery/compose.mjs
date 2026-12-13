// Part 2 of the Product Hunt gallery generator: lays out the 9 slides (2540x1520) and the thumbnail (480x480)
// from the real component shots that capture.mjs takes.
// Run through run.mjs (pnpm ph:gallery), or alone on shots already taken: node scripts/ph-gallery/compose.mjs <shotsDir> <outDir>
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
let shots, out;
const f = (w) => `file://${root}/src/fonts/GoozzPaper-${w}.woff2`;
const img = (n) => `file://${shots}/${n}.png`;

const CSS = `
@font-face{font-family:GP;font-weight:400;src:url(${f("Regular")})}
@font-face{font-family:GP;font-weight:500;src:url(${f("Medium")})}
@font-face{font-family:GP;font-weight:700;src:url(${f("Bold")})}
@font-face{font-family:GP;font-weight:800;src:url(${f("ExtraBold")})}
*{box-sizing:border-box;margin:0}
body{width:1270px;height:760px;overflow:hidden;font-family:GP;color:#3a2a20;position:relative;
 background:linear-gradient(#c9e1ea 0%,#dfe6dc 38%,#eee3c9 62%,#efe2c4 100%)}
.scene{position:absolute;inset:0}
h1{position:absolute;top:40px;left:0;right:0;text-align:center;font-weight:800;font-size:40px;letter-spacing:-.2px;line-height:1.1}
h1 mark{background:linear-gradient(transparent 58%,#e8b94a 58%,#e8b94a 92%,transparent 92%);color:inherit;padding:0 4px}
.sub{position:absolute;top:100px;left:0;right:0;text-align:center;font-size:17px;color:#6d5c4d;font-weight:500}
.frame{position:absolute;left:118px;top:172px;width:840px;height:640px;border:3px solid #4a3426;border-radius:16px;background:#f4e7cd;
 box-shadow:0 6px 0 #c9ab80,0 20px 40px rgba(70,45,20,.18);overflow:hidden}
.bar{height:30px;border-bottom:2px solid #c8b08a;display:flex;align-items:center;gap:7px;padding:0 12px;background:#f7ecd6}
.dot{width:10px;height:10px;border-radius:50%;border:2px solid #4a3426}
.url{margin-left:12px;flex:1;height:18px;border:1.5px solid #c8b08a;border-radius:9px;font-size:11px;color:#7d6a58;display:flex;align-items:center;padding-left:12px;background:#fbf3e3}
.view{position:absolute;top:30px;left:0;right:0;bottom:0;overflow:hidden;background:#f1e3c6}
.view img.fill{width:100%;display:block}
.card{position:absolute;width:178px;transform:rotate(7deg);filter:drop-shadow(0 10px 14px rgba(70,45,20,.25))}
`;
const back = () => `<svg class="scene" viewBox="0 0 1270 760" preserveAspectRatio="none">
 <path d="M0 520 C 220 470 420 560 640 520 S 1050 470 1270 515 L1270 760 L0 760Z" fill="#ead9b8"/>
 <path d="M0 505 C 220 455 420 545 640 505 S 1050 455 1270 500 L1270 548 C1050 505 860 585 640 552 S 220 505 0 555Z" fill="#8a6443"/>
 <path d="M0 430 C 120 400 160 470 260 440" fill="none" stroke="#8a7a66" stroke-width="2" stroke-dasharray="3 7"/>
 <path d="M1110 470 C 1170 430 1220 470 1270 440" fill="none" stroke="#8a7a66" stroke-width="2" stroke-dasharray="3 7"/>
 ${tree(48, 495)}${lantern(1232, 520)}
</svg>`;
function tree(x, y) {
  return `<g transform="translate(${x} ${y})" stroke="#4a3426" stroke-width="3.5" stroke-linejoin="round">
  <rect x="-5" y="-6" width="10" height="34" rx="3" fill="#8a5a36"/>
  <circle cx="0" cy="-28" r="27" fill="#6f9a3e"/><circle cx="-12" cy="-36" r="8" fill="#96bf5a" stroke="none"/>
  <circle cx="10" cy="-20" r="4" fill="#c0583a" stroke-width="2"/></g>`;
}
function lantern(x, y) {
  return `<g transform="translate(${x} ${y})" stroke="#4a3426" stroke-width="3" stroke-linejoin="round">
  <line x1="0" y1="-40" x2="0" y2="-26"/><rect x="-9" y="-27" width="18" height="7" rx="2" fill="#e0a83a"/>
  <ellipse cx="0" cy="0" rx="20" ry="22" fill="#d8452e"/><ellipse cx="-6" cy="-8" rx="5" ry="7" fill="#f08a5d" stroke="none"/>
  <rect x="-9" y="20" width="18" height="7" rx="2" fill="#e0a83a"/><line x1="0" y1="27" x2="0" y2="38"/></g>`;
}
const frame = (inner, url = "framework.solo.engineer/goozz-ui") =>
  `<div class="frame"><div class="bar"><span class="dot" style="background:#e06a4f"></span><span class="dot" style="background:#e8b94a"></span><span class="dot" style="background:#86b25a"></span><div class="url">${url}</div></div><div class="view">${inner}</div></div>`;
const card = (n, x = 1000, y = 250, r = 7) => `<img class="card" src="${img("card-" + n)}" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">`;
const head = (h, sub) => `<h1>${h}</h1><div class="sub">${sub}</div>`;
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${back()}${body}</body></html>`;

const tile = (label, src, x, y, w, h, pos = "top") => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:3px solid #4a3426;border-radius:14px;overflow:hidden;background:#f1e3c6;box-shadow:0 5px 0 #c9ab80,0 14px 26px rgba(70,45,20,.16)">
 <img src="${img(src)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}"></div>
 <div style="position:absolute;left:${x - 10}px;top:${y - 14}px;background:#e8b94a;border:3px solid #4a3426;border-radius:9px;padding:1px 10px;font-weight:800;font-size:17px">${label}</div>`;

const slides = () => [
  ["01-one-kit", head("One kit for <mark>2D, 3D, VR and AR.</mark>", "143 playful React components, hand-drawn in Paper, on screens, in 3D scenes and in headsets")
    + tile("2D", "char", 150, 160, 470, 280) + tile("3D", "map3d", 650, 160, 470, 280, "center")
    + tile("VR", "vr", 150, 462, 470, 268, "center") + tile("AR", "ar", 650, 462, 470, 268, "center")],
  ["02-paper", head("2D, drawn in <mark>coloured pencil.</mark>", "Every component sketched by hand by the Paper material, no two the same")
    + frame(`<img class="fill" src="${img("char")}">`) + card("carp", 1000, 260)],
  ["03-3d", head("The same UI, <mark>now in 3D.</mark>", "Goozz Spatial puts the kit on 3D boards and maps with React Three Fiber")
    + frame(`<img src="${img("map3d")}" style="width:100%;height:100%;object-fit:cover">`) + card("lantern", 1000, 250)],
  ["04-vr", head("Step inside <mark>with VR.</mark>", "WebXR panels you point at and press with Quest controllers")
    + frame(`<img src="${img("vr")}" style="width:100%;height:100%;object-fit:cover">`)
    + `<img src="${img("chip-coin")}" style="position:absolute;left:975px;top:300px;width:130px;border-radius:999px;transform:rotate(-4deg)"><img src="${img("chip-gem")}" style="position:absolute;left:1112px;top:318px;width:112px;border-radius:999px;transform:rotate(5deg)">`],
  ["05-ar", head("Put it in your room <mark>with AR.</mark>", "Place perk cards and shops on a real table, in WebXR AR")
    + frame(`<img src="${img("ar")}" style="width:100%;height:100%;object-fit:cover">`) + card("pumpkin", 1000, 260)],
  ["06-shop", head("Your in-game shop, <mark>done.</mark>", "Wallets, deals and gem packs players love to tap. You keep the checkout")
    + frame(`<img class="fill" src="${img("shop")}">`) + card("gem", 1000, 250)],
  ["07-sound", head("Sounds like <mark>it looks.</mark>", "Lofi UI sounds synthesised in code: a pencil, a thock, a drop. No audio files")
    + frame(`<img src="${img("sound")}" style="width:100%;margin-top:18px">`) + card("teapot", 1000, 270)],
  ["08-materials", head("More materials: <mark>Plastic and Liquid Glass.</mark>", "Switch one attribute. Five palettes, all WCAG AA")
    + frame(`<img src="${img("materials")}" style="width:100%;margin-top:18px">`) + card("gem", 1000, 260, 6)],
  ["09-install", head("One prompt. <mark>Fully installed.</mark>", "Paste it into Claude Code, Cursor or Copilot, then start building")
    + frame(`<div style="padding:18px 22px"><div style="height:400px;overflow:hidden;border-radius:10px"><img src="${img("install-prompt")}" style="width:100%;display:block"></div><img src="${img("install-npm")}" style="width:100%;display:block;margin-top:10px"></div>`) + card("sprout", 990, 260)],
];

export async function compose(shotsDir, outDir, log = console.log) {
shots = resolve(shotsDir); out = resolve(outDir);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1270, height: 760 }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
for (const [name, body] of slides()) {
  const file = join(out, `${name}.html`);
  writeFileSync(file, page(body));
  await p.goto(`file://${file}`, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(out, `${name}.png`) });
  log("slide", name);
}
// thumbnail: the goose mark on the brand cream
const fav = readFileSync(join(root, "public/favicon.svg"), "utf8");
const t = await browser.newContext({ viewport: { width: 240, height: 240 }, deviceScaleFactor: 2 });
const tp = await t.newPage();
await tp.setContent(`<body style="margin:0;width:240px;height:240px;background:#f6ead2;display:grid;place-items:center"><div style="width:240px;height:240px">${fav.replace("<svg", '<svg width="240" height="240"')}</div></body>`);
await tp.screenshot({ path: join(out, "thumb.png") });
log("thumb");
await browser.close();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await compose(process.argv[2] ?? "ph-shots", process.argv[3] ?? "ph-gallery-out");
