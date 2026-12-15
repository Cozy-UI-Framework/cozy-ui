#!/usr/bin/env node
// Launch, store and README images, rendered from the kit itself (see .claude/skills/launch-shots/SKILL.md). No image model.
//   node scripts/launch-shots.mjs                 every gallery slide into .launch-shots/slides/*.png (2540x1520)
//   node scripts/launch-shots.mjs --only shop     the slides whose id contains "shop"
//   node scripts/launch-shots.mjs --store         the Goozz Play art: capsules and heroes into public/play/art/ (+ manifest)
//   node scripts/launch-shots.mjs --store --only tiny-farm
//   node scripts/launch-shots.mjs --readme        the README images into .github/readme/
//   node scripts/launch-shots.mjs --og            public/og.png (1200x630 social card)
// 1. Starts a Vite dev server and mounts each scene of src/shots/scenes.tsx alone on shots.html, at a fixed size,
//    with the palette and material asked for (real components, real Paper painter), plays it with actions, and
//    screenshots it at 2x (3D scenes through swiftshader WebGL).
// 2. Composes each image: a headline with one highlighted phrase, a browser frame holding the screenshot, a floating real
//    kit piece and the village path, on the palette's page colour. Films use real frames of the films (ffmpeg on
//    public/media/goozz-ui-paper.mp4, Remotion stills of video/ for the launch film, the owner's YouTube thumbnail for Aegon).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }
const { createServer } = await import("vite");

const OUT = join(root, ".launch-shots");
const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const only = arg("--only");
const MODE = process.argv.includes("--store") ? "store" : process.argv.includes("--readme") ? "readme" : process.argv.includes("--og") ? "og" : "gallery";
const pick = (id) => !only || id.includes(only);

// ---- what to shoot

const PAPER = { palette: "village", material: "paper" };
const PLASTIC = { palette: "village", material: "plastic" };
// With Emulated Quest 3 on (the default), choosing VR or AR enters the emulated session at once. Then the headset
// steps closer and the controllers come in, so the panel and the Quest controllers fill the shot (metres, world space).
const POSE = { head: [0, 1.42, -0.3], left: [-0.2, 1.3, -0.58], right: [0.2, 1.3, -0.58] };
const VR = [{ click: "VR" }, { wait: 8000 }, { xr: POSE }, { wait: 1500 }];
// The AR board stands further off: step in closer still.
const AR = [{ click: "AR" }, { wait: 8000 }, { xr: { head: [0, 1.08, -1.05], left: [-0.2, 0.96, -1.32], right: [0.2, 0.96, -1.32] } }, { wait: 1500 }];
const SPATIAL = { w: 1000, h: 800 };
// In a WebXR session IWER draws the headset view on its own canvas: capture that canvas.
const XR_CROP = "xr";

/** The gallery: Paper first, then 2D, 3D, VR and AR, then the other materials. */
export const SLIDES = [
  { id: "01-everywhere", title: ["One kit for", "2D, 3D, VR and AR."], sub: "Playful React components, hand-drawn in Paper, on screens, in 3D scenes and in headsets",
    ...PAPER, tiles: [
      { label: "2D", scene: "character", size: { w: 1000, h: 640 } },
      { label: "3D", scene: "spatial-map", size: SPATIAL },
      { label: "VR", scene: "spatial-panel", size: SPATIAL, actions: VR, crop: XR_CROP },
      { label: "AR", scene: "spatial-perks", size: SPATIAL, actions: AR, crop: XR_CROP },
    ] },
  { id: "02-2d", title: ["2D, drawn in", "coloured pencil."], sub: "Every component sketched by hand by the Paper material, no two the same",
    scene: "character", ...PAPER, float: { scene: "card", q: "card=0" } },
  { id: "03-3d", title: ["The same UI,", "now in 3D."], sub: "Goozz Spatial puts the kit on 3D boards and maps with React Three Fiber",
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

// The store's games, played before the shot so it is mid-game. Memory Match deals its first board with seed 7
// (demo-memory.tsx): the same shuffle here tells which cards are pairs.
function memoryDeal(pairs, seed) {
  let s = seed % 2147483647 || 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const kinds = [...Array(pairs).keys()].flatMap((k) => [k, k]);
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  return kinds;
}
const memoryPairs = (() => {
  // Card numbers (1-based) of each pair, for the first three kinds that show up on the board.
  const kinds = memoryDeal(6, 7), at = (k) => kinds.flatMap((x, i) => (x === k ? [i + 1] : []));
  return [...new Set(kinds)].slice(0, 3).map(at);
})();
const card = (n) => ({ button: new RegExp(`^Card ${n}:`) });
const plot = (n) => ({ button: new RegExp(`^Plot ${n}:`) });
const ACT = {
  // Plant rice on all six plots, let it ripen, sell three, plant corn on two: ripe rice, young corn and coins earned.
  farm: [...[1, 2, 3, 4, 5, 6].map(plot), { wait: 4600 }, plot(1), plot(2), plot(3), { radio: /Corn/ }, plot(1), plot(2), { wait: 2600 }, { mouse: [5, 5] }],
  // Two pairs found, then one card of a third pair turned up.
  memory: [card(memoryPairs[0][0]), card(memoryPairs[0][1]), { wait: 700 }, card(memoryPairs[1][0]), card(memoryPairs[1][1]), { wait: 1500 },
    card(memoryPairs[2][0]), { wait: 600 }, { mouse: [5, 5] }],
  // A Hard round: bop every mole for a few seconds, then wait until two are up at once.
  mole: [{ radio: /^hard$/i }, { button: /^Start$/ }, { bop: 6500 }, { until: "[aria-label$='mole! Bop it']", count: 2 }],
  // Let the 3D scene build and settle (swiftshader is slow).
  pump: [{ wait: 9000 }, { button: /^Front$/ }, { wait: 3000 }, { mouse: [5, 5] }],
};

/** The Goozz Play art: one capsule (616x353, written at 1x, 2x and 3x) and, for the featured items, one hero backdrop
 *  (1920x620, at 1x and 2x, in `heroPalette`). `scene` is a harness scene, played with `actions`; `frames` are real frames of a film. */
const STORE = [
  { id: "honeyhill", title: ["Goozz", "Grand Prix."], scene: "honeyhill", size: { w: 1180, h: 720 }, actions: [{ button: "Start race" }, { mouse: [5,5] }, { wait: 5100 }], ...PLASTIC, float: { scene: "score", q: "text=3 laps" }, alt: "Eight toy karts race through Honeyhill Village." },
  { id: "bloomguard", title: ["Guard", "the Vale."], scene: "bloomguard", size: { w: 1180, h: 800 }, actions: [{ button: "Enter battle" }, { mouse: [5,5] }, { wait: 850 }], ...PLASTIC,
    float: { scene: "score", q: "text=5v5" }, alt: "Bloomguard heroes and minions clash on the bridge in Lantern Vale." },
  { id: "last-vesper", title: ["The Last", "Vesper."], scene: "last-vesper", size: { w: 1180, h: 720 }, actions: [{ button: "Begin story" }, { button: "Enter duel" }, { wait: 600 }], ...PAPER, float: { scene: "score", q: "text=I" }, alt: "Agnes faces Corvin under an eclipse in The Last Vesper." },
  { id: "duck-siege", title: ["Defend", "Lotus Gate."], scene: "duck-siege", size: { w: 1180, h: 800 }, actions: [{ click: "Frost" }, { button: "Bend 4" }, { button: "Start wave 1" }, { mouse: [5,5] }, { wait: 4800 }], ...PLASTIC,
    float: { scene: "score", q: "text=Wave 1" }, alt: "Duck Siege in play with machines defending the winding path to Lotus Gate." },
  { id: "tiny-farm", heroPalette: "meadow", title: ["Grow a", "tiny farm."], scene: "tiny-farm", size: { w: 1100, h: 720 }, actions: ACT.farm, ...PLASTIC,
    float: { scene: "card", q: "card=7" }, hero: true, alt: "Tiny Farm mid-game: ripe rice ready to harvest, young corn growing and the coin count, under the words Grow a tiny farm." },
  { id: "memory-match", title: ["Flip and", "match."], scene: "memory-match", size: { w: 1000, h: 760 }, actions: ACT.memory, ...PLASTIC,
    float: { scene: "card", q: "card=0" }, alt: "Memory Match mid-game: two pairs found and one card turned up, under the words Flip and match." },
  { id: "bop-the-mole", title: ["Bop the", "mole!"], scene: "bop-the-mole", size: { w: 1000, h: 820 }, actions: ACT.mole, ...PLASTIC,
    float: { scene: "score", q: "text=Bop!" }, alt: "Bop the Mole mid-round: a mole up in its burrow, the score and the timer bar, under the words Bop the mole." },
  { id: "pump-station", heroPalette: "river", title: ["A 3D", "control room."], scene: "pump-station", size: { w: 1680, h: 980 }, actions: ACT.pump, ...PLASTIC,
    cover: true, shotBox: "inset(0% 24% 0% 2%)", hero: true, alt: "The Pump Station app: the 3D pump with valves and gauges, the 2D schematic and the Inspector with a pressure chart." },
  { id: "launch-film", heroPalette: "lotus", title: ["Made with", "the kit."], frames: "launch", frame: 7, ...PLASTIC,
    hero: true, alt: "A frame of the launch film: the Rice field card in five palettes, under the words Made with the kit." },
  { id: "paper-film", title: ["Drawn in", "pencil."], frames: "paper", frame: 6, ...PAPER,
    alt: "A frame of the Paper film: the same card drawn three ways in coloured pencil, under the words Drawn in pencil." },
  { id: "aegon-film", title: ["A story", "told in Goozz."], frames: "aegon", maxH: 238, ...PAPER,
    hero: true, alt: "The film's own thumbnail, a coloured-pencil card titled The Targaryen Conquest, under the words A story told in Goozz." },
];

/** README images: the 2D/3D/VR/AR hero, and one card per game or screen in the store's capsule style. */
const README = [
  { id: "hero-2d-3d-vr-ar", slide: "01-everywhere", file: "hero-2d-3d-vr-ar.jpg", width: 1640 },
  { id: "tiny-farm", store: "tiny-farm", file: "tiny-farm.jpg" },
  { id: "memory-match", store: "memory-match", file: "memory-match.jpg" },
  { id: "bop-the-mole", store: "bop-the-mole", file: "bop-the-mole.jpg" },
  { id: "village-hud", file: "village-hud.jpg", title: ["A HUD for", "your village."], scene: "hud", size: { w: 1100, h: 760 }, ...PLASTIC, float: { scene: "card", q: "card=3" } },
];

const FRAME = { w: 1180, h: 760 }; // the default CSS size of a scene; a slide's size makes it smaller, so it reads bigger
const SHOT_W = 820;              // the width the scene takes inside the browser frame (px in the 1270x760 slide)

// ---- capture

const server = await createServer({ root, logLevel: "error", server: { port: 5198, strictPort: false } });
await server.listen();
const base = `http://localhost:${server.config.server.port}/shots.html`;
// swiftshader lets headless Chromium draw the WebGL of the spatial scenes
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

async function act(p, a) {
  if (a.click) await p.getByText(a.click, { exact: true }).first().click();
  if (a.button) await p.getByRole("button", { name: a.button }).first().click({ force: true });
  if (a.radio) await p.getByRole("radio", { name: a.radio }).first().click({ force: true });
  if (a.mouse) await p.mouse.move(...a.mouse);
  if (a.xr) await p.evaluate((pose) => {
    const d = window.__goozzXrDevice();
    d.position.set(...pose.head);
    d.controllers.left.position.set(...pose.left);
    d.controllers.right.position.set(...pose.right);
  }, a.xr);
  // Bop the Mole: press every mole that is up, for a.bop ms.
  if (a.bop) {
    const end = Date.now() + a.bop;
    while (Date.now() < end) {
      const up = p.locator("[aria-label$='mole! Bop it']");
      if (await up.count()) await up.first().dispatchEvent("pointerdown").catch(() => {});
      await p.waitForTimeout(120);
    }
  }
  // Wait until `count` (default 1) elements match.
  if (a.until) await p.waitForFunction(([sel, n]) => document.querySelectorAll(sel).length >= n, [a.until, a.count ?? 1], { timeout: 10_000 });
  if (a.wait) await p.waitForTimeout(a.wait);
}

async function shoot(scene, q, out, { w, h } = {}, actions = [], crop = null, dsf = 2) {
  const url = `${base}?scene=${scene}&${q}${w ? `&w=${w}&h=${h}` : ""}`;
  const p = await browser.newPage({ viewport: { width: (w ?? 900) + 40, height: (h ?? 900) + 40 }, deviceScaleFactor: crop ? 3 : dsf });
  p.on("pageerror", (e) => console.warn(`[${scene}] ${e.message}`));
  await p.goto(url, { waitUntil: "networkidle" });
  await p.waitForSelector("body[data-ready]", { timeout: 60_000 });
  for (const a of actions) await act(p, a);
  // The docs' "Emulated Quest 3 session" bar floats over the view, and toasts pop over the games: not part of the shot.
  await p.addStyleTag({ content: "[data-slot=xr-emulated-bar],[data-sonner-toaster]{display:none!important}" });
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

// ---- film frames (real frames, never drawn)

/** Frames of a film, as PNG files: ffmpeg on the Paper film served by the site, Remotion stills of the launch film's
 *  composition (video/, needs `npm install` there), and the Aegon film's own YouTube thumbnail (stored as its poster). */
function filmFrames(kind) {
  const dir = join(OUT, "frames", kind);
  mkdirSync(dir, { recursive: true });
  // Aegon: the thumbnail's coloured-pencil card (its left square), cropped, nothing redrawn.
  if (kind === "aegon") {
    const card = join(dir, "card.png");
    if (!existsSync(card)) execFileSync("convert", [join(root, "public/play/art/aegon-film-poster.jpg"), "-crop", "684x684+18+18", "+repage", card]);
    return [card];
  }
  if (kind === "paper") {
    if (!existsSync(join(dir, "f01.png"))) execFileSync("ffmpeg", ["-loglevel", "error", "-i", join(root, "public/media/goozz-ui-paper.mp4"), "-vf", "fps=1/2", join(dir, "f%02d.png")]);
    return Array.from({ length: 20 }, (_, i) => join(dir, `f${String(i + 1).padStart(2, "0")}.png`));
  }
  // The launch film: one still every 45 frames (1.5 s) of the GoozzLaunch composition, muted.
  if (!existsSync(join(dir, "element-00.png"))) {
    const shell = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
    if (!existsSync(join(root, "video/node_modules"))) throw new Error("The launch film's frames come from video/: run `npm install` in video/ first.");
    execFileSync("npx", ["remotion", "render", "src/index.ts", "GoozzLaunch", dir, "--sequence", "--muted", "--image-format=png", "--every-nth-frame=45",
      ...(existsSync(shell) ? ["--browser-executable", shell] : [])], { cwd: join(root, "video"), stdio: "inherit" });
  }
  return Array.from({ length: 25 }, (_, i) => join(dir, `element-${String(i).padStart(2, "0")}.png`));
}

// ---- compose

const b64 = (file) => readFileSync(file).toString("base64");
const img = (file) => `data:image/${file.endsWith(".jpg") ? "jpeg" : "png"};base64,${b64(file)}`;
const woff = (f) => `data:font/woff2;base64,${b64(join(root, "src/fonts", f))}`;
const css = readFileSync(join(root, "public/r/goozz.css"), "utf8");
const HEAD = `@font-face{font-family:"GzDisplay";src:url(${woff("GoozzSansDisplay-ExtraBold.woff2")});font-weight:800}
@font-face{font-family:"GzText";src:url(${woff("GoozzSansText-Regular.woff2")});font-weight:400}
${css}
*{box-sizing:border-box}html,body{margin:0}
body{overflow:hidden;position:relative;font-family:"GzText",sans-serif;color:var(--gz-text);
 background:radial-gradient(60% 50% at 30% 0%,color-mix(in srgb,var(--gz-reward) 22%,transparent),transparent 70%),
 radial-gradient(50% 45% at 85% 55%,color-mix(in srgb,var(--gz-primary) 10%,transparent),transparent 70%),
 linear-gradient(180deg,var(--gz-page-sky),var(--gz-page) 60%)}
h1{position:absolute;left:0;right:0;margin:0;text-align:center;font-family:"GzDisplay";font-weight:800;letter-spacing:-.01em;color:var(--gz-text);white-space:nowrap}
h1 em{font-style:normal;background:linear-gradient(transparent 60%,color-mix(in srgb,var(--gz-reward) 75%,transparent) 60%,color-mix(in srgb,var(--gz-reward) 75%,transparent) 92%,transparent 92%);padding:0 .08em}
svg.path{position:absolute;left:0;top:0;width:100%;height:100%}
.frame{position:absolute;border:3px solid var(--gz-outline);border-radius:18px 18px 12px 12px;background:var(--gz-surface);
 box-shadow:0 8px 0 var(--gz-surface-wall),0 8px 0 3px var(--gz-outline),0 30px 50px -20px var(--gz-contact)}
.bar{display:flex;align-items:center;gap:7px;height:34px;padding:0 6px}
.bar i{width:11px;height:11px;border-radius:50%;border:2px solid var(--gz-outline);display:block}
.bar i:nth-child(1){background:#e2735a}.bar i:nth-child(2){background:#f2c25a}.bar i:nth-child(3){background:#8fbf6a}
.bar span{margin-left:12px;flex:1;height:20px;border-radius:10px;border:2px solid color-mix(in srgb,var(--gz-outline) 40%,transparent);background:var(--gz-surface-sunken);font-size:11px;line-height:16px;padding-left:10px;color:var(--gz-text-muted)}
.shot{display:block;width:100%;border-radius:10px;border:2px solid color-mix(in srgb,var(--gz-outline) 35%,transparent)}
.deco,.float{position:absolute;display:block}
.float{filter:drop-shadow(0 14px 18px var(--gz-contact))}`;
const PATH = (W, H) => `<svg class="path" viewBox="0 0 1270 760" preserveAspectRatio="none" aria-hidden="true">
 <path d="M-20 560 C 200 470, 380 620, 640 560 S 1050 470, 1300 540" fill="none" stroke="var(--gz-surface-wall)" stroke-width="${44 * 760 / H}" stroke-linecap="round"/>
 <path d="M-20 560 C 200 470, 380 620, 640 560 S 1050 470, 1300 540" fill="none" stroke="var(--gz-outline)" stroke-opacity=".25" stroke-width="${48 * 760 / H}" stroke-linecap="round" style="mix-blend-mode:multiply"/>
 <path d="M-20 440 C 260 380, 520 520, 900 420 S 1180 380, 1300 420" fill="none" stroke="var(--gz-info)" stroke-width="${3 * 760 / H}" stroke-dasharray="${2 * 760 / H} ${10 * 760 / H}" stroke-linecap="round" opacity=".7"/>
</svg>`;
const page = (palette, material, W, H, body, extra = "") => `<!doctype html><html data-palette="${palette}"${material && material !== "plastic" ? ` data-material="${material}"` : ""}><head><style>
${HEAD}
body{width:${W}px;height:${H}px}
${extra}
</style></head><body>${PATH(W, H)}${body}</body></html>`;
const bar = (url = "www.goozz.io/play") => `<div class="bar"><i></i><i></i><i></i><span>${url}</span></div>`;

function slideHtml(s, sceneFile, floatFile, deco, tileFiles = []) {
  return page(s.palette, null, 1270, 760, `
<img class="deco" style="left:-14px;top:440px;width:120px" src="${img(deco.tree)}">
<img class="deco" style="right:-10px;top:520px;width:96px" src="${img(deco.lantern)}">
<h1 style="top:34px;font-size:54px">${s.title[0]} <em>${s.title[1]}</em></h1>
<p class="sub">${s.sub}</p>
${tileFiles.length
  ? `<div class="tiles">${s.tiles.map((t, i) => `<div class="tile"><img src="${img(tileFiles[i])}"><b>${t.label}</b></div>`).join("")}</div>`
  : `<div class="frame" style="left:130px;top:186px;width:${SHOT_W + 16}px;transform:rotate(-1.2deg);padding:0 8px 8px">${bar("www.goozz.io")}<img class="shot" src="${img(sceneFile)}"></div>
<img class="float" style="left:${130 + SHOT_W + 52}px;top:290px;width:210px;transform:rotate(7deg)" src="${img(floatFile)}">`}`,
  `p.sub{position:absolute;top:110px;left:0;right:0;margin:0;text-align:center;font-size:21px;color:var(--gz-text-muted)}
.tiles{position:absolute;left:0;right:0;top:168px;display:grid;grid-template-columns:repeat(2,452px);gap:22px 34px;justify-content:center}
.tile{position:relative;border:3px solid var(--gz-outline);border-radius:16px;background:var(--gz-surface);padding:6px;
 box-shadow:0 6px 0 var(--gz-surface-wall),0 6px 0 3px var(--gz-outline),0 24px 40px -18px var(--gz-contact)}
.tile:nth-child(odd){transform:rotate(-1deg)}.tile:nth-child(even){transform:rotate(1deg)}
.tile img{display:block;width:100%;height:262px;object-fit:cover;border-radius:10px}
.tile b{position:absolute;left:-12px;top:-14px;font-family:"GzDisplay";font-weight:800;font-size:22px;padding:2px 14px;border-radius:12px;
 border:3px solid var(--gz-outline);background:var(--gz-reward);color:var(--gz-reward-text);transform:rotate(-4deg)}`);
}

/** The store capsule, 616x353 CSS: headline on top, the real screenshot in a browser frame running off the bottom edge,
 *  a floating kit piece at the right, the tree at the left. `shotPos` is the object-position of the screenshot in its frame. */
const dims = (file) => execFileSync("identify", ["-format", "%w %h", file], { encoding: "utf8" }).split(" ").map(Number);
function capsuleHtml(s, shotFile, floatFile, deco) {
  // The frame fits the screenshot: as wide as 430px allows, at most 300px of picture high (a tall game gets a narrower frame).
  // `cover` keeps the 430x300 frame and crops the screenshot instead, at `shotPos`, or to `shotBox` (CSS object-view-box):
  // a wide scene whose subject is one part.
  const [iw, ih] = dims(shotFile), aspect = iw / ih, maxH = s.maxH ?? 300;
  const fw = s.frameW ?? (s.cover ? 430 : Math.round(Math.min(430, maxH * aspect + 16))), frameH = s.cover ? maxH : Math.round(Math.min(maxH, (fw - 16) / aspect));
  return page(s.palette, s.material, 616, 353, `
<img class="deco" style="left:-18px;top:206px;width:92px" src="${img(deco.tree)}">
<h1 style="top:16px;font-size:37px">${s.title[0]} <em>${s.title[1]}</em></h1>
<div class="frame" style="left:${(616 - fw) / 2 - 6}px;top:76px;width:${fw}px;transform:rotate(-1.4deg);padding:0 6px 6px">${bar()}
 <div class="crop" style="height:${frameH}px"><img class="shot" style="object-position:${s.shotPos ?? "50% 0%"};${s.shotBox ? `object-view-box:${s.shotBox}` : ""}" src="${img(shotFile)}"></div></div>
${floatFile ? `<img class="float" style="right:${s.floatRight ?? 14}px;top:${s.floatTop ?? 168}px;width:${s.floatW ?? 132}px;transform:rotate(7deg)" src="${img(floatFile)}">` : ""}`,
  `.bar{height:22px;gap:5px;padding:0 4px}.bar i{width:8px;height:8px;border-width:1.5px}.bar span{height:13px;font-size:7.5px;line-height:10px;padding-left:7px;margin-left:8px}
.crop{overflow:hidden;border-radius:9px}.crop .shot{height:100%;object-fit:cover}`);
}

/** The featured backdrop, 1920x620 CSS, drawn at 1x and 2x. On the store home the title card covers its left and the capsule
 *  (which carries the headline and the screenshot) its right, so a second screenshot here only fights with the capsule:
 *  the backdrop is the slide's scenery alone, in the item's palette: the sky, the village path, the tree, the lantern, the
 *  sun and the item's real floating kit piece at the right edge. No text. */
function heroHtml(s, floatFile, deco) {
  return page(s.heroPalette ?? s.palette, s.material, 1920, 620, `
<img class="deco" style="left:-30px;top:330px;width:230px" src="${img(deco.tree)}">
<img class="deco" style="left:150px;top:400px;width:150px" src="${img(deco.tree)}">
<img class="deco" style="right:40px;top:380px;width:150px" src="${img(deco.lantern)}">
<img class="deco" style="right:110px;top:-50px;width:200px;opacity:.95" src="${img(deco.sun)}">
${floatFile ? `<img class="float" style="right:150px;top:150px;width:${s.floatW ? s.floatW * 1.4 : 190}px;transform:rotate(9deg)" src="${img(floatFile)}">` : ""}`);
}

/** The social card, 1200x630: wordmark and headline on the left, the gallery's 2D / 3D / VR / AR shots in a 2x2 grid on the right. */
function ogHtml(tileFiles, deco) {
  const wordmark = readFileSync(join(root, "public/logo-wordmark.svg"), "utf8");
  const labels = ["2D", "3D", "VR", "AR"];
  return page("village", null, 1200, 630, `
<img class="deco" style="left:-20px;top:440px;width:120px" src="${img(deco.tree)}">
<div class="copy"><div class="wm">${wordmark}</div>
<h2>One kit for <em>2D, 3D, VR and AR.</em></h2>
<p>Playful React components for games and apps, on screens, in 3D scenes and in headsets.</p></div>
<div class="tiles">${tileFiles.map((f, i) => `<div class="tile"><img src="${img(f)}"><b>${labels[i]}</b></div>`).join("")}</div>`,
  `svg.path path:last-child{display:none}
.copy{position:absolute;left:64px;top:70px;width:390px}.wm svg{height:46px;width:auto}
h2{margin:30px 0 18px;font-family:"GzDisplay";font-weight:800;font-size:54px;line-height:1.08;letter-spacing:-.01em}
h2 em{font-style:normal;background:linear-gradient(transparent 60%,color-mix(in srgb,var(--gz-reward) 75%,transparent) 60%,color-mix(in srgb,var(--gz-reward) 75%,transparent) 92%,transparent 92%)}
p{margin:0;font-size:21px;line-height:1.4;color:var(--gz-text-muted)}
.tiles{position:absolute;left:500px;top:54px;display:grid;grid-template-columns:repeat(2,318px);gap:30px 26px}
.tile{position:relative;border:3px solid var(--gz-outline);border-radius:14px;background:var(--gz-surface);padding:5px;
 box-shadow:0 6px 0 var(--gz-surface-wall),0 6px 0 3px var(--gz-outline),0 24px 40px -18px var(--gz-contact)}
.tile:nth-child(odd){transform:rotate(-1.2deg)}.tile:nth-child(even){transform:rotate(1.2deg)}
.tile img{display:block;width:100%;height:225px;object-fit:cover;border-radius:9px}
.tile b{position:absolute;left:-12px;top:-14px;font-family:"GzDisplay";font-weight:800;font-size:22px;padding:2px 14px;border-radius:12px;
 border:3px solid var(--gz-outline);background:var(--gz-reward);color:var(--gz-reward-text);transform:rotate(-4deg)}`);
}

/** Renders an HTML file at the given device scale factor into a PNG. */
async function render(htmlFile, out, W, H, dsf) {
  const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dsf });
  await p.goto(`file://${htmlFile}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out });
  await p.close();
}
const convert = (from, to, q = 88, resize = null) =>
  execFileSync("convert", [from, ...(resize ? ["-resize", resize] : []), "-strip", "-quality", String(q), ...(to.endsWith(".webp") ? ["-define", "webp:method=6"] : []), to]);

// ---- run

const RAW = join(OUT, "raw"), HTML = join(OUT, "html");
try {
  for (const d of [RAW, HTML, join(OUT, "slides"), join(OUT, "store"), join(OUT, "readme")]) mkdirSync(d, { recursive: true });
  const deco = {};
  for (const name of ["tree", "lantern", "sun"]) { deco[name] = join(RAW, `${name}.png`); await shoot(name, "palette=village", deco[name]); }

  /** A store or README capsule: shoot (or take a film frame), compose, render at 1x, 2x and 3x. */
  const sceneFile = async (s, key) => {
    if (s.frames) {
      const frames = filmFrames(s.frames);
      return frames[s.frame ?? 0];
    }
    const f = join(RAW, `${key}-scene.png`);
    await shoot(s.scene, `palette=${s.palette}&material=${s.material}`, f, s.size ?? FRAME, s.actions);
    return f;
  };
  const floatFile = async (s, key) => {
    if (!s.float) return null;
    const f = join(RAW, `${key}-float.png`);
    await shoot(s.float.scene, `palette=${s.float.palette ?? s.palette}&material=${s.float.material ?? s.material}&${s.float.q ?? ""}`, f);
    return f;
  };

  if (MODE === "gallery") {
    for (const s of SLIDES.filter((x) => pick(x.id))) {
      const html = join(HTML, `${s.id}.html`);
      if (s.tiles) {
        const files = [];
        for (const [i, t] of s.tiles.entries()) {
          const f = join(RAW, `${s.id}-tile${i}.png`);
          await shoot(t.scene, `palette=${t.palette ?? s.palette}&material=${t.material ?? s.material}`, f, t.size ?? FRAME, t.actions, t.crop);
          files.push(f);
        }
        writeFileSync(html, slideHtml(s, null, null, deco, files));
      } else {
        const sf = join(RAW, `${s.id}-scene.png`);
        await shoot(s.scene, `palette=${s.palette}&material=${s.material}`, sf, s.size ?? FRAME, s.actions, s.crop);
        writeFileSync(html, slideHtml(s, sf, await floatFile(s, s.id), deco));
      }
      await render(html, join(OUT, "slides", `${s.id}.png`), 1270, 760, 2);
      console.log(`slide ${s.id}`);
    }
  }

  if (MODE === "store") {
    const art = join(root, "public/play/art"), manifestFile = join(root, "src/play/art/manifest.json");
    const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
    for (const s of STORE.filter((x) => pick(x.id))) {
      const shot = await sceneFile(s, s.id), fl = await floatFile(s, s.id);
      const capHtml = join(HTML, `${s.id}-capsule.html`);
      writeFileSync(capHtml, capsuleHtml(s, shot, fl, deco));
      for (const [dsf, suffix] of [[1, ""], [2, "@2x"], [3, "@3x"]]) {
        const png = join(OUT, "store", `${s.id}${suffix}.png`);
        await render(capHtml, png, 616, 353, dsf);
        convert(png, join(art, `${s.id}${suffix}.webp`), dsf === 1 ? 90 : 86);
      }
      manifest.capsules[s.id] = { file: `${s.id}.webp`, file2x: `${s.id}@2x.webp`, file3x: `${s.id}@3x.webp`, alt: s.alt };
      if (s.hero) {
        const heroFile = join(HTML, `${s.id}-hero.html`);
        writeFileSync(heroFile, heroHtml(s, fl, deco));
        for (const [dsf, suffix] of [[1, ""], [2, "@2x"]]) {
          const png = join(OUT, "store", `${s.id}-hero${suffix}.png`);
          await render(heroFile, png, 1920, 620, dsf);
          convert(png, join(art, `${s.id}-hero${suffix}.webp`), 84);
        }
        manifest.heroes[s.id] = { file: `${s.id}-hero.webp`, file2x: `${s.id}-hero@2x.webp`, alt: "The featured slide's backdrop: a sky over the village path, with a tree, a lantern and the sun of the kit's art." };
      }
      console.log(`store ${s.id}`);
    }
    writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  }

  if (MODE === "readme") {
    const dir = join(root, ".github/readme");
    for (const r of README.filter((x) => pick(x.id))) {
      const png = join(OUT, "readme", `${r.id}.png`);
      if (r.slide) {
        const s = SLIDES.find((x) => x.id === r.slide);
        const files = [];
        for (const [i, t] of s.tiles.entries()) {
          const f = join(RAW, `${s.id}-tile${i}.png`);
          if (!existsSync(f)) await shoot(t.scene, `palette=${t.palette ?? s.palette}&material=${t.material ?? s.material}`, f, t.size ?? FRAME, t.actions, t.crop);
          files.push(f);
        }
        const html = join(HTML, `${s.id}.html`);
        writeFileSync(html, slideHtml(s, null, null, deco, files));
        await render(html, png, 1270, 760, 2);
        convert(png, join(dir, r.file), 86, `${r.width}x`);
      } else {
        const s = r.store ? STORE.find((x) => x.id === r.store) : r;
        const shot = await sceneFile(s, `readme-${r.id}`), fl = await floatFile(s, `readme-${r.id}`);
        const html = join(HTML, `readme-${r.id}.html`);
        writeFileSync(html, capsuleHtml(s, shot, fl, deco));
        await render(html, png, 616, 353, 2);
        convert(png, join(dir, r.file), 88);
      }
      console.log(`readme ${r.file}`);
    }
  }

  if (MODE === "og") {
    const s = SLIDES[0], files = [];
    for (const [i, t] of s.tiles.entries()) {
      const f = join(RAW, `${s.id}-tile${i}.png`);
      if (!existsSync(f)) await shoot(t.scene, `palette=${t.palette ?? s.palette}&material=${t.material ?? s.material}`, f, t.size ?? FRAME, t.actions, t.crop);
      files.push(f);
    }
    const html = join(HTML, "og.html");
    writeFileSync(html, ogHtml(files, deco));
    const png = join(OUT, "og@2x.png");
    await render(html, png, 1200, 630, 2);
    // 1200x630, as the pages' og:image:width/height say; drawn at 2x and scaled down so it stays sharp.
    convert(png, join(root, "public/og.png"), 92, "1200x630");
    console.log("og public/og.png");
  }
} finally {
  await browser.close();
  await server.close();
}
