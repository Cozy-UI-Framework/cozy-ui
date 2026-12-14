// Goozz Play: the catalogue is derived from the repo's real routes and data, and every item points at something that
// exists (a route, a source path, a package export, an art file). Dependency-free: content.ts is read as text.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { buildInventory, groupsOf, LIBRARY_GROUPS, libraryItems, storeItems, LAUNCH_VIDEO, PAPER_VIDEO, SHELVES, sourceUrl } from "../src/play/data/inventory.ts";
import { docsUrl, isPlayPath, PLAY_BASE, playHref, playUrl, stripPlayBase } from "../src/play/config.ts";
import { playMeta, playRoutes } from "../src/play/meta.ts";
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
const sections = (name) => {
  const src = content.slice(content.indexOf(`export const ${name}`));
  return [...src.slice(0, src.indexOf("];")).matchAll(/\["([^"]+)", \[([^\]]*)\]\]/g)].map((m) => [m[1], [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1])]);
};
const counts = { components: 100, gameComponents: 34, spatialComponents: 75, icons: 160 };
const items = buildInventory({
  demos, blocks, spatialDemos, fonts: FONT_FAMILIES, gameSections: sections("GAME_SECTIONS"), spatialSections: [["Controls", ["spatial-button"]]],
  palettes: ["village", "meadow", "lotus", "river", "lantern"], materials: ["plastic", "glass", "paper"], counts,
});

const store = storeItems(items), library = libraryItems(items);

test("the demos, blocks and fonts are read from content.ts and fonts.ts (not typed here) and all appear", () => {
  assert.ok(demos.length >= 6 && blocks.length >= 3, `${demos.length} demos, ${blocks.length} blocks`);
  for (const d of demos) assert.ok(items.some((e) => e.id === d.slug && e.play.to === `/demos/${d.slug}`), d.slug);
  for (const b of blocks) assert.ok(items.some((e) => e.id === b.slug && e.play.to === `/blocks/${b.slug}`), b.slug);
  for (const f of FONT_FAMILIES) assert.ok(items.some((e) => e.id === f.slug && e.play.to === `/docs/fonts/${f.slug}`), f.slug);
  assert.deepEqual(items.filter((e) => e.category === "spatial").map((e) => e.id).sort(), ["parallax", "spatial-parallax"]);
});

test("every item is complete, unique, in a known shelf, and the shelves are the owner's list", () => {
  assert.deepEqual(SHELVES.map((s) => s.id), ["games", "apps", "spatial", "films", "art"]);
  assert.equal(new Set(items.map((e) => e.id)).size, items.length);
  const cats = new Set([...SHELVES.map((c) => c.id), ...LIBRARY_GROUPS.map((c) => c.id)]);
  for (const e of items) {
    assert.ok(cats.has(e.category), e.id);
    assert.match(e.id, /^[a-z0-9-]+$/, `${e.id} is a URL slug`);
    assert.ok(!["how-to", "collection", "catalog"].includes(e.id), `${e.id} does not shadow a store page`);
    assert.ok(e.title && e.tagline && e.pitch && e.description && e.source && e.inside.length >= 2 && e.tags.length >= 2, e.id);
    assert.ok(e.tagline.length <= 34, `${e.id}: the capsule line fits (${e.tagline.length})`);
    assert.ok(e.pitch.length <= 160, `${e.id}: ${e.pitch.length}`);
    assert.ok(e.play.to.startsWith("/"), e.id);
    assert.ok(e.art.icon && e.art.tone, e.id);
  }
  for (const shelf of SHELVES) assert.ok(groupsOf(store)[shelf.id].length > 0, `shelf ${shelf.id} is not empty`);
  assert.deepEqual(groupsOf(store).games.sort(), ["bop-the-mole", "memory-match", "tiny-farm"]);
  assert.deepEqual(groupsOf(store).apps.sort(), ["character-screen", "pump-station", "village-hud", "village-shop"]);
  assert.deepEqual(groupsOf(store).spatial.sort(), ["parallax", "spatial-parallax"]);
  assert.deepEqual(groupsOf(store).films.sort(), ["launch-film", "paper-film"]);
  assert.deepEqual(groupsOf(store).art, ["village-scene"]);
});

test("the store sells only finished games, apps, scenes, films and artworks; the library pieces go to the docs showcase", () => {
  assert.equal(store.length, 12);
  assert.deepEqual(library.map((e) => e.id).sort(), ["agent-prompt", "game-kit", "goozz-paper", "goozz-sans", "icons", "materials", "mcp", "palettes", "playground", "skills", "sound", "spatial", "unity"]);
  for (const g of LIBRARY_GROUPS) assert.ok(library.some((e) => e.category === g.id), g.id);
  assert.equal(store.length + library.length, items.length);
  assert.ok(existsSync(new URL("public/art/plastic/village-scene.webp", root)), "the artwork is a real file");
});

test("every source path exists in the repo", () => {
  for (const e of items) assert.ok(existsSync(new URL(e.source, root)), `${e.id}: ${e.source}`);
  assert.match(sourceUrl("skills/goozz-ui"), /\/tree\/main\/skills\/goozz-ui$/);
  assert.match(sourceUrl("src/docs/agent-prompt.ts"), /\/blob\/main\/src\/docs\/agent-prompt\.ts$/);
});

test("every link of an item is a real route of the docs site or of the store", () => {
  const gs = [...content.matchAll(/\bgs\("([a-z-]+)"/g)].map((m) => (m[1] === "introduction" ? "/docs" : `/docs/${m[1]}`));
  const literal = [...content.matchAll(/path: "(\/[^"]*)"/g)].map((m) => m[1]);
  const routes = new Set([...gs, ...literal, ...demos.map((d) => `/demos/${d.slug}`), ...blocks.map((b) => `/blocks/${b.slug}`), ...FONT_FAMILIES.map((f) => `/docs/fonts/${f.slug}`)]);
  for (const e of items) {
    for (const link of [e.play, e.docs]) {
      if (!link) continue;
      if (link.store) { assert.ok(items.some((i) => `/${i.id}` === link.to), `${e.id}: store page ${link.to}`); continue; }
      assert.ok(routes.has(link.to.split("#")[0]), `${e.id}: ${link.to}`);
    }
  }
});

test("the parts of a demo or block are in its source and exported by the package", () => {
  const index = read("src/index.ts");
  const ui = [...index.matchAll(/export \* from "\.\/(components\/ui\/[^"]+)"/g)].map((m) => read(`src/${m[1]}.tsx`)).join("\n");
  const spatial = read("src/spatial/index.ts") + "\n" + readdirSync(new URL("src/spatial/components/", root)).filter((f) => /\.tsx?$/.test(f)).map((f) => read(`src/spatial/components/${f}`)).join("\n");
  const exported = (n) => new RegExp(`export (?:async )?(?:function|const|type|interface) ${n}\\b|export (?:type )?\\{[^}]*\\b${n}\\b[^}]*\\}`).test(n.startsWith("Spatial") ? spatial : ui);
  for (const e of items.filter((i) => i.parts)) {
    const src = read(e.source);
    for (const part of e.parts) {
      assert.ok(src.includes(part), `${e.id}: ${part} appears in ${e.source}`);
      assert.ok(exported(part), `${e.id}: ${part} is exported`);
    }
  }
});

test("the Get samples are checked: imports are real exports, the commands are real packages", () => {
  const index = read("src/index.ts");
  const ui = [...index.matchAll(/export \* from "\.\/(components\/ui\/[^"]+)"/g)].map((m) => read(`src/${m[1]}.tsx`)).join("\n");
  const spatial = read("src/spatial/index.ts") + "\n" + readdirSync(new URL("src/spatial/components/", root)).filter((f) => /\.tsx?$/.test(f)).map((f) => read(`src/spatial/components/${f}`)).join("\n");
  const icons = read("packages/goozz-ui-icons/src/react/index.ts");
  const names = (code, pkg) => [...code.matchAll(new RegExp(`import \\{([^}]+)\\} from "${pkg}"`, "g"))].flatMap((m) => m[1].split(",").map((x) => x.trim().replace(/^type /, "")).filter(Boolean));
  const has = (src, n) => new RegExp(`export (?:async )?(?:function|const|type|interface) ${n}\\b|export (?:type )?\\{[^}]*\\b${n}\\b[^}]*\\}`).test(src);
  for (const e of items) {
    for (const s of e.get.samples) {
      for (const n of names(s.code, "@goozz-ui/ui")) assert.ok(has(ui, n), `${e.id}: ${n} from @goozz-ui/ui`);
      for (const n of names(s.code, "@goozz-ui/ui/spatial")) assert.ok(has(spatial, n), `${e.id}: ${n} from @goozz-ui/ui/spatial`);
      for (const n of names(s.code, "@goozz-ui/icons")) assert.match(icons, new RegExp(`export \\{ ${n},`), `${e.id}: ${n}`);
    }
    if (e.get.install) assert.match(e.get.install, /^(npm install @goozz-ui\/(ui|icons)( three @react-three\/fiber @react-three\/xr)?|claude mcp add goozz-ui -- npx -y @goozz-ui\/mcp)$/, e.id);
  }
  const sound = read("src/lib/sound-engine.ts");
  assert.match(sound, /\| "press"/, "the sound sample's cue exists");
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

test("kit art that a capsule names exists for every material", () => {
  for (const e of items) {
    if (!e.art.kit) continue;
    for (const m of ["plastic", "glass", "paper"]) assert.ok(existsSync(new URL(`public/art/${m}/${e.art.kit}.webp`, root)), `${e.id}: public/art/${m}/${e.art.kit}.webp`);
  }
});

test("the art pipeline: every item and featured hero has a prompt with alt text; the manifest lists only files that exist", () => {
  const prompts = JSON.parse(read("src/play/art/prompts.json"));
  const manifest = JSON.parse(read("src/play/art/manifest.json"));
  for (const e of store.filter((x) => x.category !== "art")) { // an artwork is its own cover: no generated capsule
    const p = prompts.items[e.id];
    assert.ok(p?.subject && p.alt, `${e.id} has a prompt and alt text`);
    assert.ok(p.alt.length <= 125, `${e.id}: alt text is short`);
  }
  for (const id of Object.keys(prompts.items)) assert.ok(store.some((e) => e.id === id), `prompt ${id} is a store item`);
  for (const id of ["launch-film", "tiny-farm", "spatial-parallax"]) assert.ok(prompts.heroes[id]?.alt, `hero ${id}`);
  assert.deepEqual(prompts.capsule.size, [616, 353]);
  assert.deepEqual(prompts.hero.size, [1920, 620]);
  assert.match(prompts.style, /No text/);
  for (const group of ["capsules", "heroes"]) for (const [id, e] of Object.entries(manifest[group])) {
    assert.ok(existsSync(new URL(`public/play/art/${e.file}`, root)), `${group}/${id}: ${e.file}`);
    assert.ok(e.alt, `${id} has alt text`);
  }
  assert.match(read("scripts/play-art.mjs"), /OPENAI_API_KEY/);
});

test("nothing is invented: no third-party entry, no rating, no download count", () => {
  for (const e of items) {
    assert.ok(!e.external || e.external.href === LAUNCH_VIDEO.url, e.id);
    assert.doesNotMatch(`${e.title} ${e.pitch} ${e.description} ${e.inside.join(" ")}`, /testimonial|customer|trusted by|case study|\b\d+k?\s+(downloads|reviews|ratings|stars)\b|★/i);
  }
});

test("the store moves with one constant: every helper builds from PLAY_BASE and the docs links are absolute", () => {
  assert.equal(PLAY_BASE, "/play");
  assert.equal(playHref("/"), "/play/");
  assert.equal(playHref("/tiny-farm"), "/play/tiny-farm/");
  assert.equal(playUrl("/collection"), "https://www.goozz.io/play/collection/");
  assert.equal(docsUrl("/docs/installation#npm"), "https://www.goozz.io/docs/installation/#npm");
  assert.equal(docsUrl("/playground"), "https://www.goozz.io/playground/");
  assert.ok(isPlayPath("/play") && isPlayPath("/play/x") && !isPlayPath("/playground") && !isPlayPath("/docs"));
  assert.equal(stripPlayBase("/play"), "/");
  assert.equal(stripPlayBase("/play/tiny-farm"), "/tiny-farm");
  assert.equal(stripPlayBase("/play/collection/"), "/collection");
  // no store file spells the prefix or the docs host
  for (const f of ["PlayApp.tsx", "router.tsx", "meta.ts", "art.ts", "components/TopBar.tsx", "components/Tile.tsx", "components/Hero.tsx", "pages/ItemPage.tsx", "pages/StorePage.tsx", "pages/HowToPage.tsx", "pages/CollectionPage.tsx"]) {
    const src = read(`src/play/${f}`);
    assert.doesNotMatch(src, /["'`]\/play[\/"'`]/, `${f} hard-codes /play`);
    assert.doesNotMatch(src, /https:\/\/www\.goozz\.io/, `${f} hard-codes the docs host`);
  }
});

test("the store's routes and meta", () => {
  const routes = playRoutes(store);
  assert.deepEqual(routes.slice(0, 3), ["/", "/how-to", "/collection"]);
  assert.equal(routes.length, store.length + 3);
  for (const r of routes) {
    const m = playMeta(r, store);
    assert.ok(m.title.length <= 70 && m.description.length >= 40 && m.description.length <= 330, `${r}: ${m.title.length}/${m.description.length}`);
  }
  assert.match(playMeta("/nope", store).title, /Not found/);
});
