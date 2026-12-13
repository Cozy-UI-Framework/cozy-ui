// Pixel contrast gate for Paper (the analytic model in check-contrast.mjs cannot see the grain, so this renders it).
// Renders paper pages in Playwright (chromium), hides the text, and measures the real pixels under every text run on
// painted components against that text's own colour. Fails when the 5th-percentile contrast is under 4.5 (AA).
// Needs the built site (pnpm build or vite build). With no argument it serves dist with vite preview on PAPER_PORT (default 4442)
// and stops it; pass a base URL (http://localhost:4441/goozz-ui) to use a server you already run.   node scripts/check-paper-pixels.mjs [baseUrl]
// Env: PAPER_PALETTES=lantern,village  PAPER_PAGES=docs/materials/,docs/components/card/  PAPER_MIN=4.5  PAPER_P=5
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

let server = null, base = process.argv[2];
if (!base) {
  const port = Number(process.env.PAPER_PORT || 4442), { preview } = await import("vite");
  server = await preview({ root: new URL("..", import.meta.url).pathname, preview: { port, strictPort: true, host: "127.0.0.1" }, logLevel: "error" });
  base = `http://127.0.0.1:${port}/goozz-ui`;
}
base = base.replace(/\/$/, "");
const palettes = (process.env.PAPER_PALETTES || "village,lantern").split(",");
const pages = (process.env.PAPER_PAGES || "docs/materials/,docs/components/card/,docs/components/button/,docs/components/badge/").split(",");
const MIN = Number(process.env.PAPER_MIN || 4.5), PCT = Number(process.env.PAPER_P || 5);

const browser = await chromium.launch();
let bad = 0;
for (const palette of palettes) for (const page of pages) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
  await ctx.addInitScript((p) => document.addEventListener("DOMContentLoaded", () => { document.documentElement.dataset.material = "paper"; document.documentElement.dataset.palette = p; }), palette);
  const pg = await ctx.newPage();
  await pg.goto(`${base}/${page}`, { waitUntil: "networkidle" });
  await pg.waitForTimeout(2500);
  // text runs (rect in page px + own colour) on painted components, measured before the text is hidden
  const runs = await pg.evaluate(() => {
    const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement; if (!el || !n.textContent.trim()) continue;
      const art = el.closest("[data-paper-art]"); if (!art) continue;
      const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.opacity === "0") continue;
      const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(cs.color); if (!m) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 3 && q.height > 3) out.push({ x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height, c: [+m[1], +m[2], +m[3]], kind: art.className.split(" ")[0] });
    }
    return out;
  });
  await pg.addStyleTag({ content: "*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}" });
  const shot = (await pg.screenshot({ fullPage: true })).toString("base64");
  const dec = await ctx.newPage();   // decode in the browser: no PNG library needed
  const vals = [], per = {};
  const pix = await dec.evaluate(async ({ shot, runs }) => {
    const img = new Image(); img.src = "data:image/png;base64," + shot; await img.decode();
    const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height;
    const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const Lm = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
    const out = [];
    for (const r of runs) {
      const x0 = Math.max(0, Math.floor(r.x)), y0 = Math.max(0, Math.floor(r.y)), x1 = Math.min(img.width, Math.ceil(r.x + r.w)), y1 = Math.min(img.height, Math.ceil(r.y + r.h));
      if (x1 <= x0 || y1 <= y0) continue;
      const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data, fl = Lm(...r.c), cs = [];
      for (let i = 0; i < d.length; i += 4) { const l = Lm(d[i], d[i + 1], d[i + 2]); cs.push((Math.max(fl, l) + 0.05) / (Math.min(fl, l) + 0.05)); }
      out.push([r.kind, cs]);
    }
    return out;
  }, { shot, runs });
  await dec.close();
  for (const [kind, cs] of pix) for (const c of cs) { vals.push(c); (per[kind] ||= []).push(c); }
  const stat = (a) => { a.sort((p, q) => p - q); return { n: a.length, p: a[Math.floor(a.length * PCT / 100)], med: a[a.length >> 1], below: a.filter((v) => v < MIN).length / a.length }; };
  if (!vals.length) { console.log(`FAIL ${palette} ${page}: no painted text found`); bad++; await ctx.close(); continue; }
  const s = stat(vals), fail = s.p < MIN; if (fail) bad++;
  console.log(`${fail ? "FAIL" : "ok  "} ${palette.padEnd(8)} ${page.padEnd(26)} p${PCT} ${s.p.toFixed(2)}  median ${s.med.toFixed(2)}  <${MIN}: ${(s.below * 100).toFixed(1)}%  (${runs.length} runs, ${s.n} px)`);
  for (const [k, a] of Object.entries(per)) { const t = stat(a); console.log(`       ${k.padEnd(18)} p${PCT} ${t.p.toFixed(2)}  median ${t.med.toFixed(2)}  <${MIN}: ${(t.below * 100).toFixed(1)}%`); }
  await ctx.close();
}
await browser.close();
await server?.close();
process.exit(bad ? 1 : 0);
