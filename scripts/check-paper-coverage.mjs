// Paper coverage gate: every component in Paper is drawn by the pencil painter, nothing is left in the plastic look
// or under the old CSS crayon tiles. Loads docs pages in paper (light palette, 1280 px), opens the common interactive
// states, and lists every visible element whose computed style shows
//   (a) the old tile: a background-image from crayon-* / paper-tex
//   (b) plastic leaking: a plastic rim / bevel / specular / well / wall box-shadow, a brightness() filter from plastic
//       hover or press, or a ::before / ::after gloss on a component the painter does not draw
//   (c) a .gz-* component with a visible border, background or shadow that is neither painter-drawn ([data-paper-art])
//       nor on the plain-paper allowlist below
// Prints a per-page count and exits non-zero when anything is found.
// Needs the built site (pnpm build). With no argument it serves dist with vite preview on PAPER_PORT (default 4443).
//   node scripts/check-paper-coverage.mjs [baseUrl]
// Env: PAPER_PAGES=docs/components/card/,docs/game-ui/  (default: every page of the sitemap but the 3D ones)  PAPER_VERBOSE=1
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

/** Plain paper: parts that are not components. A group is a surface the painter draws around them (its cells, rows and
 *  tracks sit flat on it); the rest has no surface of its own. */
export const PLAIN = {
  "gz-separator": "hairline rule", "gz-menu__separator": "hairline rule",
  "gz-table__cell": "cell on the drawn table sheet", "gz-table__row": "row on the drawn table sheet",
  "gz-table__head": "header cell on the drawn table sheet", "gz-table__header": "header group on the drawn table sheet",
  "gz-table__body": "body group on the drawn table sheet", "gz-table__footer": "footer cell on the drawn table sheet",
  "gz-table": "the table inside its drawn wrap", "gz-table__sort": "text button inside a header cell",
  "gz-accordion__trigger": "closed header: flat hover patch on plain paper (the open state is drawn)",
  "gz-calendar__cell": "cell on the drawn calendar", "gz-cal__list": "list on a drawn calendar",
  "gz-ranks__row": "row on the drawn leaderboard", "gz-menu__search-wrap": "sticky strip around the drawn search field", "gz-tcard": "wrapper of a card: its two faces are drawn",
  "gz-map__pin": "map symbol: a pin is a glyph on the map's own art", "gz-map__alert": "map symbol", "gz-map__player-ring": "map symbol",
  "gz-minimap__arrow-icon": "map symbol", "gz-minimap__region": "map region outline on the map's own art",
  "gz-tcard__flavor": "dashed rule above the flavour text on a drawn card", "gz-tcard__ability": "dashed rule between abilities on a drawn card", "gz-tcard__gem": "rarity gem, a glyph",
  "gz-cutin__bg": "the game moment's own scenery (a band of colour)", "gz-charge__bg": "the game moment's own scenery",
  "gz-frame": "a GoozzFrame stage: the picture it holds is the content",
  "gz-map": "the map's own art", "gz-map__chip-icon": "icon on a drawn chip", "gz-map__player-icon": "map symbol", "gz-map__region-name": "label written on the map", "gz-map__scale-bar": "map symbol",
  "gz-plot__grid": "the soil bed: scenery under the drawn plot tiles", "gz-plot__furrows": "soil lines, scenery", "gz-plot__crop": "a crop on a plot: an illustration",
  "gz-skill__viewport": "the pannable canvas the skill nodes sit on", "gz-confetti__bit": "a particle of the confetti effect",
  "gz-gameshell": "the game shell is the stage a game draws in; its panels and HUD are drawn", "gz-gameshell__panel-head": "ruled head of a drawn panel", "gz-orders__reward": "dashed rule above the reward on a drawn note",
  "gz-status__spin": "the spinner's ring, a glyph",
};

let server = null, base = process.argv[2];
if (!base) {
  const port = Number(process.env.PAPER_PORT || 4443), { preview } = await import("vite");
  server = await preview({ root: new URL("..", import.meta.url).pathname, preview: { port, strictPort: true, host: "127.0.0.1" }, logLevel: "error" });
  base = `http://127.0.0.1:${port}/goozz-ui`;
}
base = base.replace(/\/$/, "");

function pagesToCheck() {
  if (process.env.PAPER_PAGES) return process.env.PAPER_PAGES.split(",");
  const xml = readFileSync(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
  return [...xml.matchAll(/<loc>[^<]*\/goozz-ui\/([^<]*)<\/loc>/g)].map((m) => m[1]).filter((p) => !/spatial|xr|unity|mcp/.test(p));
}

/** Runs in the page: what is still wrong now. */
function scan(plain) {
  const PLASTIC_SHADOW = /rgba\(255, 255, 255, 0\.(65|72|36)\)|rgba\(0, 0, 0, 0\.1[48]\)/;   // rim, specular, bevel tokens
  const found = [];
  const name = (el) => el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const wall = (v) => v.split(/,(?![^(]*\))/).some((l) => !/inset/.test(l) && +(/\s0px\s(\d+)px\s0px(\s|$)/.exec(l)?.[1] ?? 0) >= 3);
  for (const el of document.body.querySelectorAll("*")) {
    if (el.closest('[data-material="plastic"],[data-material="glass"],svg,canvas,[data-radix-focus-guard]')) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || cs.opacity === "0") continue;
    const cls = typeof el.className === "string" ? el.className.split(/\s+/).filter((c) => c.startsWith("gz-")) : [];
    const painted = el.hasAttribute("data-paper-art");
    if (/crayon-|paper-tex/.test(cs.backgroundImage)) found.push(["a", name(el)]);
    if (!painted && (/brightness/.test(cs.filter) || PLASTIC_SHADOW.test(cs.boxShadow) || (cls.length && wall(cs.boxShadow)))) found.push(["b", name(el)]);
    if (cls.length && !painted) for (const pseudo of ["::before", "::after"]) {
      const p = getComputedStyle(el, pseudo);
      if (p.content !== "none" && p.content !== "normal" && p.display !== "none" && (/gradient|url/.test(p.backgroundImage) || (p.boxShadow !== "none" && PLASTIC_SHADOW.test(p.boxShadow)))) found.push(["b", name(el) + pseudo]);
    }
    if (cls.length && !painted && !cls.some((c) => c in plain) && !el.closest("[data-paper-art] svg")) {
      const bw = ["Top", "Right", "Bottom", "Left"].some((s) => parseFloat(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none" && !/rgba\([^)]*, 0\)$/.test(cs["border" + s + "Color"]));
      const bg = !/rgba\([^)]*, 0\)$/.test(cs.backgroundColor) && cs.backgroundColor !== "transparent";
      if (bw || bg || cs.backgroundImage !== "none" || cs.boxShadow !== "none") found.push(["c", name(el) + " [" + [bw && "border", bg && "background", cs.backgroundImage !== "none" && "image", cs.boxShadow !== "none" && "shadow"].filter(Boolean).join(" ") + "]"]);
    }
  }
  return found;
}

/** Click what opens: selects, menus, accordions, inactive tabs, toggles. Each click is tried once; failures are ignored. */
async function openStates(pg) {
  const sels = ['.gz-select', '[aria-haspopup="menu"]', '.gz-accordion__trigger', '.gz-tabs__trigger[data-state="inactive"]', '.gz-toggle', '[role="combobox"]'];
  const found = [];
  for (const sel of sels) {
    const el = pg.locator(sel).first();
    try {
      if (!(await el.count())) continue;
      await el.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await el.click({ timeout: 1500 });
      await pg.waitForTimeout(900);
      found.push(...(await pg.evaluate(scan, PLAIN)));
      await pg.keyboard.press("Escape");
      await pg.waitForTimeout(250);
    } catch { /* not clickable here */ }
  }
  return found;
}

const browser = await chromium.launch();
const total = new Map(), perPage = [];
for (const page of pagesToCheck()) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "no-preference" });
  await ctx.addInitScript(() => { try { localStorage.setItem("gz-paper-motion", "off"); } catch { /* */ } document.addEventListener("DOMContentLoaded", () => { document.documentElement.dataset.material = "paper"; document.documentElement.dataset.theme = "light"; }); });
  const pg = await ctx.newPage();
  try {
    await pg.goto(`${base}/${page}`, { waitUntil: "networkidle", timeout: 45000 });
    // lazy previews mount when scrolled to: walk the whole page once
    for (let y = 0, h = await pg.evaluate(() => document.body.scrollHeight); y < h; y += 700) { await pg.evaluate((v) => scrollTo(0, v), y); await pg.waitForTimeout(120); h = await pg.evaluate(() => document.body.scrollHeight); }
    await pg.evaluate(() => scrollTo(0, 0));
    let last = -1;   // the painter works a few elements a frame: wait until the count of drawn ones stops growing
    for (let i = 0; i < 60; i++) { await pg.waitForTimeout(500); const n = await pg.evaluate(() => document.querySelectorAll("[data-paper-art]").length); if (n === last && i > 3) break; last = n; }
    const all = [...(await pg.evaluate(scan, PLAIN)), ...(await openStates(pg))];
    const counts = { a: 0, b: 0, c: 0 }, seen = new Set();
    for (const [k, n] of all) { const key = k + n; if (seen.has(key)) continue; seen.add(key); counts[k]++; const t = total.get(key) ?? { k, n, pages: [] }; t.pages.push(page); total.set(key, t); }
    perPage.push([page, counts]);
    console.log(`${page.padEnd(44)} tile ${counts.a}  plastic ${counts.b}  undrawn ${counts.c}`);
  } catch (e) { console.log(`${page.padEnd(44)} ERROR ${String(e.message).split("\n")[0]}`); perPage.push([page, { a: 0, b: 0, c: 0, err: 1 }]); }
  await ctx.close();
}
await browser.close();
await server?.close();

const rows = [...total.values()].sort((x, y) => y.pages.length - x.pages.length);
const label = { a: "tile", b: "plastic", c: "undrawn" };
for (const t of rows.slice(0, process.env.PAPER_VERBOSE ? rows.length : 60)) console.log(`  ${label[t.k].padEnd(8)} ${t.n}  (${t.pages.length} page${t.pages.length > 1 ? "s" : ""}: ${t.pages.slice(0, 2).join(", ")})`);
const sum = perPage.reduce((s, [, c]) => s + c.a + c.b + c.c + (c.err ?? 0), 0);
console.log(`\npaper coverage: ${perPage.length} pages, ${rows.length} distinct findings, ${sum ? "FAIL" : "ok"}`);
process.exit(sum ? 1 : 0);
