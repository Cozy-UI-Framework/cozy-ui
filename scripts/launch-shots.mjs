#!/usr/bin/env node
// Launch / marketing gallery images, rendered from the kit itself (see .claude/skills/launch-shots/SKILL.md).
//   node scripts/launch-shots.mjs                 render every slide into .launch-shots/slides/*.png (2540x1520)
//   node scripts/launch-shots.mjs --only shop     render the slides whose id contains "shop"
// 1. Starts a Vite dev server and mounts each scene of src/shots/scenes.tsx alone on shots.html, at a fixed size,
//    with the slide's palette and material (real components, real Paper painter), and screenshots it at 2x.
// 2. Composes each slide: headline with a highlighted phrase, subline, a browser frame holding the scene, a floating
//    piece (an item card, the wallet...) and the village path, on the palette's page colour.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
const { createServer } = await import("vite");

const OUT = join(root, ".launch-shots");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;

/** The gallery: Paper first, then 2D, 3D, VR and AR, then the other materials.
 *  scene/palette/material choose what is mounted; actions run before the capture (click a mode by its text, press a
 *  button by its name, wait); float is a cutout scene placed beside the frame; tiles makes a 2x2 hero instead. */
const PAPER = { palette: "village", material: "paper" };
// With Emulated Quest 3 on (the default), choosing VR or AR enters the emulated session at once. Then the headset
// steps closer and the controllers come in, so the panel and the Quest controllers fill the shot (metres, world space).
const POSE = { head: [0, 1.42, -0.3], left: [-0.2, 1.3, -0.58], right: [0.2, 1.3, -0.58] };
const VR = [{ click: "VR" }, { wait: 8000 }, { xr: POSE }, { wait: 1500 }];
// The AR board stands further off: step in closer still.
const AR = [{ click: "AR" }, { wait: 8000 }, { xr: { head: [0, 1.08, -1.05], left: [-0.2, 0.96, -1.32], right: [0.2, 0.96, -1.32] } }, { wait: 1500 }];
const SPATIAL = { w: 1000, h: 800 };
// In a WebXR session IWER draws the headset view on its own canvas: capture that canvas.
const XR_CROP = "xr";
export const SLIDES = [
  { id: "01-everywhere", title: ["One kit for", "2D, 3D, VR and AR."], sub: "143 cozy React components, hand-drawn in Paper, on screens, in 3D scenes and in headsets",
    ...PAPER, tiles: [
      { label: "2D", scene: "character", size: { w: 1000, h: 640 } },
      { label: "3D", scene: "spatial-map", size: SPATIAL },
      { label: "VR", scene: "spatial-panel", size: SPATIAL, actions: VR, crop: XR_CROP, crop: XR_CROP },
      { label: "AR", scene: "spatial-perks", size: SPATIAL, actions: AR, crop: XR_CROP, crop: XR_CROP },
    ] },
  { id: "02-2d", title: ["2D, drawn in", "coloured pencil."], sub: "Every component sketched by hand by the Paper material, no two the same",
    scene: "character", ...PAPER, float: { scene: "card", q: "card=0" } },
  { id: "03-3d", title: ["The same UI,", "now in 3D."], sub: "Cozy Spatial puts the kit on 3D boards and maps with React Three Fiber",
    scene: "spatial-map", size: SPATIAL, ...PAPER, float: { scene: "card", q: "card=2" } },
  { id: "04-vr", title: ["Step inside", "with VR."], sub: "WebXR panels you point at and press with Quest controllers",
    scene: "spatial-panel", size: SPATIAL, actions: VR, crop: XR_CROP, ...PAPER, float: { scene: "wallet" } },
  { id: "05-ar", title: ["Put it in your room", "with AR."], sub: "Place level-up cards and shops on a real table, in WebXR AR",
    scene: "spatial-perks", size: SPATIAL, actions: AR, crop: XR_CROP, ...PAPER, float: { scene: "card", q: "card=1" } },
  { id: "06-shop", title: ["Your in-game shop,", "done."], sub: "Wallets, deals and gem packs players love to tap. You keep the checkout",
    scene: "shop", ...PAPER, float: { scene: "card", q: "card=3" } },
  { id: "07-sound", title: ["Sounds like", "it looks."], sub: "Lofi UI sounds synthesised in code: a pencil, a thock, a drop. No audio files",
    scene: "sound", size: { w: 900, h: 580 }, ...PAPER, float: { scene: "card", q: "card=5" } },
  { id: "08-materials", title: ["More materials:", "Plastic and Liquid Glass."], sub: "Switch one attribute. Five palettes, all WCAG AA",
    scene: "materials", size: { w: 940, h: 600 }, palette: "village", material: "plastic", float: { scene: "card", q: "card=3", material: "glass", palette: "lotus" } },
  { id: "09-install", title: ["One prompt.", "Fully installed."], sub: "Paste it into Claude Code, Cursor or Copilot, then start building",
    scene: "install", size: { w: 1000, h: 640 }, ...PAPER, float: { scene: "card", q: "card=4" } },
];

const FRAME = { w: 1180, h: 760 }; // the default CSS size of a scene; a slide's size makes it smaller, so it reads bigger
const SHOT_W = 820;              // the width the scene takes inside the browser frame (px in the 1270x760 slide)

const server = await createServer({ root, logLevel: "error", server: { port: 5199, strictPort: false } });
await server.listen();
const base = `http://localhost:${server.config.server.port}/cozy-ui/shots.html`;
// swiftshader lets headless Chromium draw the WebGL of the spatial scenes
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function shoot(scene, q, out, { w, h } = {}, actions = [], crop = null) {
  const url = `${base}?scene=${scene}&${q}${w ? `&w=${w}&h=${h}` : ""}`;
  const p = await browser.newPage({ viewport: { width: (w ?? 900) + 40, height: (h ?? 900) + 40 }, deviceScaleFactor: crop ? 3 : 2 });
  p.on("pageerror", (e) => console.warn(`[${scene}] ${e.message}`));
  await p.goto(url, { waitUntil: "networkidle" });
  await p.waitForSelector("body[data-ready]", { timeout: 60_000 });
  for (const a of actions) {
    if (a.click) await p.getByText(a.click, { exact: true }).first().click();
    if (a.button) await p.getByRole("button", { name: a.button }).click();
    if (a.xr) await p.evaluate((pose) => {
      const d = window.__cozyXrDevice();
      d.position.set(...pose.head);
      d.controllers.left.position.set(...pose.left);
      d.controllers.right.position.set(...pose.right);
    }, a.xr);
    if (a.wait) await p.waitForTimeout(a.wait);
  }
  // The docs' "Emulated Quest 3 session" bar floats over the view: not part of the shot.
  await p.addStyleTag({ content: "[data-slot=xr-emulated-bar]{display:none!important}" });
  // The scene's target (the 3D stage), inside its 3px border; else the whole #shot.
  const clip = await p.evaluate((c) => {
    const t = document.body.dataset.target;
    const el = (t && document.querySelector(t)) || document.querySelector("#shot");
    const r = el.getBoundingClientRect(), b = t ? 3 : 0;
    if (c === "xr") {
      // IWER's layer covers the whole viewport: hide the page under it, on the stage's colour, and take its middle.
      const stage = getComputedStyle(el).backgroundColor;
      document.querySelector("#shot").style.visibility = "hidden";
      document.documentElement.style.background = document.body.style.background = stage;
      // From the pose above, the panel stands below the middle of the view: centre the shot on it.
      const w = innerWidth * 0.92, h = w / 1.6, cy = innerHeight * 0.6;
      return { x: (innerWidth - w) / 2, y: Math.min(innerHeight - h, cy - h / 2), width: w, height: h };
    }
    return { x: r.x + b, y: r.y + b, width: r.width - 2 * b, height: r.height - 2 * b };
  }, crop);
  await p.screenshot({ path: out, clip, omitBackground: true, animations: "disabled" });
  await p.close();
}

const b64 = (file) => readFileSync(file).toString("base64");
const font = (f) => `data:font/ttf;base64,${b64(join(root, f))}`;
const css = readFileSync(join(root, "public/r/cozy.css"), "utf8");

function slideHtml(s, sceneFile, floatFile, treeFile, lanternFile, tileFiles = []) {
  return `<!doctype html><html data-palette="${s.palette}"><head><style>
@font-face{font-family:"NunitoX";src:url(${font("scripts/fonts/Nunito-ExtraBold.ttf")});font-weight:800}
@font-face{font-family:"Nunito";src:url(${font("src/fonts/Nunito-Regular.ttf")});font-weight:400}
${css}
*{box-sizing:border-box}html,body{margin:0}
body{width:1270px;height:760px;overflow:hidden;position:relative;font-family:"Nunito",sans-serif;color:var(--cz-text);
 background:radial-gradient(60% 50% at 30% 0%,color-mix(in srgb,var(--cz-reward) 22%,transparent),transparent 70%),
 radial-gradient(50% 45% at 85% 55%,color-mix(in srgb,var(--cz-primary) 10%,transparent),transparent 70%),
 linear-gradient(180deg,var(--cz-page-sky),var(--cz-page) 60%)}
h1{position:absolute;top:34px;left:0;right:0;margin:0;text-align:center;font-family:"NunitoX";font-weight:800;font-size:54px;letter-spacing:-.01em;color:var(--cz-text)}
h1 em{font-style:normal;background:linear-gradient(transparent 62%,color-mix(in srgb,var(--cz-reward) 75%,transparent) 62%,color-mix(in srgb,var(--cz-reward) 75%,transparent) 92%,transparent 92%);padding:0 4px}
p.sub{position:absolute;top:110px;left:0;right:0;margin:0;text-align:center;font-size:21px;color:var(--cz-text-muted)}
svg.path{position:absolute;left:0;top:0;width:1270px;height:760px}
.frame{position:absolute;left:130px;top:186px;width:${SHOT_W + 16}px;border:3px solid var(--cz-outline);border-radius:18px 18px 0 0;background:var(--cz-surface);
 box-shadow:0 8px 0 var(--cz-surface-wall),0 8px 0 3px var(--cz-outline),0 30px 50px -20px var(--cz-contact);transform:rotate(-1.2deg);padding:0 8px 8px}
.bar{display:flex;align-items:center;gap:7px;height:34px;padding:0 6px}
.bar i{width:11px;height:11px;border-radius:50%;border:2px solid var(--cz-outline);display:block}
.bar i:nth-child(1){background:#e2735a}.bar i:nth-child(2){background:#f2c25a}.bar i:nth-child(3){background:#8fbf6a}
.bar span{margin-left:12px;flex:1;height:20px;border-radius:10px;border:2px solid color-mix(in srgb,var(--cz-outline) 40%,transparent);background:var(--cz-surface-sunken);font-size:11px;line-height:16px;padding-left:10px;color:var(--cz-text-muted)}
.shot{display:block;width:${SHOT_W}px;border-radius:10px;border:2px solid color-mix(in srgb,var(--cz-outline) 35%,transparent)}
.float{position:absolute;left:${130 + SHOT_W + 52}px;top:290px;width:210px;transform:rotate(7deg);filter:drop-shadow(0 18px 22px var(--cz-contact))}
.tree{position:absolute;left:-14px;top:440px;width:120px}
.lantern{position:absolute;right:-10px;top:520px;width:96px}
.tiles{position:absolute;left:0;right:0;top:168px;display:grid;grid-template-columns:repeat(2,452px);gap:22px 34px;justify-content:center}
.tile{position:relative;border:3px solid var(--cz-outline);border-radius:16px;background:var(--cz-surface);padding:6px;
 box-shadow:0 6px 0 var(--cz-surface-wall),0 6px 0 3px var(--cz-outline),0 24px 40px -18px var(--cz-contact)}
.tile:nth-child(odd){transform:rotate(-1deg)}.tile:nth-child(even){transform:rotate(1deg)}
.tile img{display:block;width:100%;height:262px;object-fit:cover;border-radius:10px}
.tile b{position:absolute;left:-12px;top:-14px;font-family:"NunitoX";font-weight:800;font-size:22px;padding:2px 14px;border-radius:12px;
 border:3px solid var(--cz-outline);background:var(--cz-reward);color:var(--cz-reward-text);transform:rotate(-4deg)}
</style></head><body>
<svg class="path" viewBox="0 0 1270 760" aria-hidden="true">
 <path d="M-20 560 C 200 470, 380 620, 640 560 S 1050 470, 1300 540" fill="none" stroke="var(--cz-surface-wall)" stroke-width="44" stroke-linecap="round"/>
 <path d="M-20 560 C 200 470, 380 620, 640 560 S 1050 470, 1300 540" fill="none" stroke="var(--cz-outline)" stroke-opacity=".25" stroke-width="48" stroke-linecap="round" style="mix-blend-mode:multiply"/>
 <path d="M-20 440 C 260 380, 520 520, 900 420 S 1180 380, 1300 420" fill="none" stroke="var(--cz-info)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" opacity=".7"/>
</svg>
<img class="tree" src="data:image/png;base64,${b64(treeFile)}">
<img class="lantern" src="data:image/png;base64,${b64(lanternFile)}">
<h1>${s.title[0]} <em>${s.title[1]}</em></h1>
<p class="sub">${s.sub}</p>
${tileFiles.length
  ? `<div class="tiles">${s.tiles.map((t, i) => `<div class="tile"><img src="data:image/png;base64,${b64(tileFiles[i])}"><b>${t.label}</b></div>`).join("")}</div>`
  : `<div class="frame"><div class="bar"><i></i><i></i><i></i><span>framework.solo.engineer/cozy-ui</span></div><img class="shot" src="data:image/png;base64,${b64(sceneFile)}"></div>
<img class="float" src="data:image/png;base64,${b64(floatFile)}">`}
</body></html>`;
}

try {
  mkdirSync(join(OUT, "raw"), { recursive: true });
  mkdirSync(join(OUT, "slides"), { recursive: true });
  const deco = {};
  for (const name of ["tree", "lantern"]) { deco[name] = join(OUT, "raw", `${name}.png`); await shoot(name, "palette=village", deco[name]); }
  // The launch thumbnail: the logo's C as a Paper button, square.
  if (!only || "thumb".includes(only)) {
    await shoot("thumb", "palette=village&material=paper", join(OUT, "slides", "thumb.png"), { w: 240, h: 240 });
    console.log("thumb");
  }
  for (const s of SLIDES.filter((x) => !only || x.id.includes(only))) {
    const html = join(OUT, `${s.id}.html`);
    if (s.tiles) {
      const files = [];
      for (const [i, t] of s.tiles.entries()) {
        const f = join(OUT, "raw", `${s.id}-tile${i}.png`);
        await shoot(t.scene, `palette=${t.palette ?? s.palette}&material=${t.material ?? s.material}`, f, t.size ?? FRAME, t.actions, t.crop);
        files.push(f);
      }
      writeFileSync(html, slideHtml(s, null, null, deco.tree, deco.lantern, files));
    } else {
      const sceneFile = join(OUT, "raw", `${s.id}-scene.png`), floatFile = join(OUT, "raw", `${s.id}-float.png`);
      await shoot(s.scene, `palette=${s.palette}&material=${s.material}`, sceneFile, s.size ?? FRAME, s.actions, s.crop);
      const f = s.float;
      await shoot(f.scene, `palette=${f.palette ?? s.palette}&material=${f.material ?? s.material}&${f.q ?? ""}`, floatFile);
      writeFileSync(html, slideHtml(s, sceneFile, floatFile, deco.tree, deco.lantern));
    }
    const p = await browser.newPage({ viewport: { width: 1270, height: 760 }, deviceScaleFactor: 2 });
    await p.goto(`file://${html}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: join(OUT, "slides", `${s.id}.png`) });
    await p.close();
    console.log(`slide ${s.id}`);
  }
} finally {
  await browser.close();
  await server.close();
}
