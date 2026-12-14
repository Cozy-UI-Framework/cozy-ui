// "Made with Goozz": the inventory is derived from the repo's real routes and data, and every entry points at something
// that exists. Dependency-free: content.ts is read as text, so this runs with no node_modules.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { buildInventory, CATEGORIES, CATEGORY_RARITY, groupsOf, LAUNCH_VIDEO, PAPER_VIDEO, sourceUrl } from "../src/docs/made/inventory.ts";
import { FONT_FAMILIES } from "../src/docs/fonts.ts";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const content = read("src/docs/content.ts");

const rows = (start, end) => {
  const block = content.slice(content.indexOf(start), content.indexOf(end));
  return [...block.matchAll(/\{ slug: "([^"]+)", title: "([^"]+)", example: "([^"]+)", description: "((?:[^"\\]|\\.)*)" \}/g)].map((m) => ({ slug: m[1], title: m[2], example: m[3], description: m[4] }));
};
const demos = rows("export const demos = [", "/** The playground demos");
const blocks = rows("export const blocks = [", "/** The published package");
const spatialDemos = new Set(["pump-station", "spatial-parallax"]);
const counts = { components: 100, gameComponents: 40, spatialComponents: 72, icons: 160, palettes: 5, materials: 3 };
const entries = buildInventory({ demos, blocks, spatialDemos, fonts: FONT_FAMILIES, counts });

test("the demos and blocks are read from content.ts (not typed here) and all appear", () => {
  assert.ok(demos.length >= 6 && blocks.length >= 3, `${demos.length} demos, ${blocks.length} blocks`);
  for (const d of demos) assert.ok(entries.some((e) => e.try?.to === `/demos/${d.slug}`), d.slug);
  for (const b of blocks) assert.ok(entries.some((e) => e.try?.to === `/blocks/${b.slug}`), b.slug);
  for (const f of FONT_FAMILIES) assert.ok(entries.some((e) => e.try?.to === `/docs/fonts/${f.slug}`), f.slug);
  assert.deepEqual(entries.filter((e) => e.category === "spatial").map((e) => e.id).sort(), ["demo-pump-station", "demo-spatial-parallax", "spatial"]);
});

test("every entry is complete, unique and in a known category", () => {
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
  const cats = new Set(CATEGORIES.map((c) => c.id));
  for (const e of entries) {
    assert.ok(cats.has(e.category), e.id);
    assert.ok(e.title && e.tagline && e.summary && e.source, e.id);
    assert.ok(e.tagline.length <= 30, `${e.id}: the card line fits (${e.tagline.length})`);
    assert.ok(e.summary.length <= 200, e.id);
    assert.ok(e.try || e.docs || e.external, `${e.id} has somewhere to go`);
  }
  for (const c of CATEGORIES) assert.ok(CATEGORY_RARITY[c.id], c.id);
  for (const [cat, ids] of Object.entries(groupsOf(entries))) assert.ok(ids.length > 0 || cat === "none", `category ${cat} is not empty`);
});

test("every source path exists in the repo", () => {
  for (const e of entries) assert.ok(existsSync(new URL(e.source, root)), `${e.id}: ${e.source}`);
  assert.match(sourceUrl("skills/goozz-ui"), /\/tree\/main\/skills\/goozz-ui$/);
  assert.match(sourceUrl("src/docs/agent-prompt.ts"), /\/blob\/main\/src\/docs\/agent-prompt\.ts$/);
});

test("every internal link is a real route of the site", () => {
  const gs = [...content.matchAll(/\bgs\("([a-z-]+)"/g)].map((m) => (m[1] === "introduction" ? "/docs" : `/docs/${m[1]}`));
  const literal = [...content.matchAll(/path: "(\/[^"]*)"/g)].map((m) => m[1]);
  const routes = new Set([...gs, ...literal, "/made-with-goozz", ...demos.map((d) => `/demos/${d.slug}`), ...blocks.map((b) => `/blocks/${b.slug}`), ...FONT_FAMILIES.map((f) => `/docs/fonts/${f.slug}`)]);
  for (const e of entries) {
    for (const link of [e.try, e.docs]) {
      if (!link) continue;
      const path = link.to.split("#")[0];
      assert.ok(routes.has(path), `${e.id}: ${link.to}`);
    }
  }
});

test("the videos are real: the YouTube id is the launch video's and the Paper video is a file served from public/", () => {
  assert.equal(LAUNCH_VIDEO.id, "eufvzhyC2jE");
  assert.equal(LAUNCH_VIDEO.url, "https://youtu.be/eufvzhyC2jE");
  assert.equal(LAUNCH_VIDEO.embed, "https://www.youtube-nocookie.com/embed/eufvzhyC2jE", "privacy-friendly host");
  assert.ok(existsSync(new URL(`public${PAPER_VIDEO.mp4}`, root)) && existsSync(new URL(`public${PAPER_VIDEO.poster}`, root)));
  const readme = read("video/README.md");
  assert.match(readme, /37 s, 1920×1080/);
  assert.match(readme, /GoozzPaper/);
  assert.ok(existsSync(new URL("video/src/GoozzLaunch.tsx", root)));
});

test("card art that names an art file exists for every material", () => {
  for (const e of entries) {
    if (!("art" in e.art)) continue;
    for (const m of ["plastic", "glass", "paper"]) assert.ok(existsSync(new URL(`public/art/${m}/${e.art.art}.webp`, root)), `${e.id}: public/art/${m}/${e.art.art}.webp`);
  }
});

test("nothing is invented: no third-party entry, no testimonial", () => {
  for (const e of entries) {
    assert.ok(!e.external || e.external.href === LAUNCH_VIDEO.url, e.id);
    assert.doesNotMatch(`${e.title} ${e.summary}`, /testimonial|customer|trusted by|case study/i);
  }
});
