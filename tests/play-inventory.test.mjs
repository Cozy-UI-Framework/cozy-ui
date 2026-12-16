// Goozz Play: the catalogue is derived from the repo's real routes and data, and every item points at something that
// exists (a route, a source path, a package export, an art file). Dependency-free: content.ts is read as text.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { AEGON_VIDEO, STORE_DEMOS, buildInventory, groupsOf, LIBRARY_GROUPS, libraryItems, storeItems, LAUNCH_VIDEO, PAPER_VIDEO, SHELVES, sourceUrl } from "../src/play/data/inventory.ts";
import { docsUrl, isPlayPath, PLAY_BASE, playHref, playUrl, stripPlayBase } from "../src/play/config.ts";
import { playMeta, playRoutes } from "../src/play/meta.ts";
import { FONT_FAMILIES, blocks, content, counts, demos, items, library, read, root, sections, spatialDemos, store } from "./store-fixture.mjs";

test("the demos, blocks and fonts are read from content.ts and fonts.ts (not typed here): the store keeps only the complete products, the Playground keeps everything", () => {
  assert.ok(demos.length >= 6 && blocks.length >= 3, `${demos.length} demos, ${blocks.length} blocks`);
  // the store: the eight games and the 3D control room, each played in the store's own player
  assert.deepEqual([...STORE_DEMOS], ["mochi-moon", "honeyhill", "bloomguard", "last-vesper", "duck-siege", "tiny-farm", "memory-match", "bop-the-mole", "pump-station"]);
  for (const slug of STORE_DEMOS) {
    const d = demos.find((x) => x.slug === slug);
    const e = items.find((x) => x.id === slug);
    assert.ok(d && e, slug);
    assert.deepEqual(e.play, { to: `/${slug}/play`, label: slug === "pump-station" ? "Launch" : "Play", store: true }, `${slug} plays in the store`);
    assert.deepEqual(e.game, { example: d.example, flush: spatialDemos.has(slug) || slug === "mochi-moon" || slug === "honeyhill" || slug === "last-vesper" || slug === "duck-siege" || slug === "bloomguard" }, `${slug} is the docs example itself (one source)`);
    assert.ok(existsSync(new URL(`src/docs/examples/${d.example}.tsx`, root)), `${slug}: the example file`);
  }
  // not in the store: demo scenes and game screens
  for (const gone of ["village-shop", "character-screen", "village-hud", "parallax", "spatial-parallax", "village-scene"]) assert.ok(!store.some((e) => e.id === gone), `${gone} is not in the store`);
  for (const f of FONT_FAMILIES) assert.ok(items.some((e) => e.id === f.slug && e.play.to === `/docs/fonts/${f.slug}`), f.slug);
});

test("everything removed from the store is in the Playground (/playground, /demos/*, /blocks/*), and the showcase points there", () => {
  const playground = read("src/docs/pages/Playground.tsx");
  // the page lists every demo and every block of content.ts, linking each route
  assert.match(playground, /spatialDemos\.map\(\(d\) =>[\s\S]*?to=\{`\/demos\/\$\{d\.slug\}`\}/);
  assert.match(playground, /motionDemos\.map\(\(d\) =>[\s\S]*?to=\{`\/demos\/\$\{d\.slug\}`\}/);
  assert.match(playground, /gameDemos\.filter\(\(d\) => d\.slug !== "parallax"\)\.map\(\(d\) =>[\s\S]*?to=\{`\/demos\/\$\{d\.slug\}`\}/);
  assert.match(playground, /blocks\.map\(\(b\) =>[\s\S]*?to=\{`\/blocks\/\$\{b\.slug\}`\}/);
  const slugs = (list) => list.map((x) => x.slug);
  for (const slug of ["parallax", "spatial-parallax", "pump-station"]) assert.ok(slugs(demos).includes(slug), `${slug} is a demo`);
  for (const slug of ["village-shop", "character-screen", "village-hud"]) assert.ok(slugs(blocks).includes(slug), `${slug} is a block`);
  // the three groups of demos on the page cover every demo exactly once
  const spatialSet = [...spatialDemos];
  const motion = demos.filter((d) => d.slug === "parallax").map((d) => d.slug);
  const games = demos.filter((d) => !spatialSet.includes(d.slug) && d.slug !== "parallax").map((d) => d.slug);
  assert.deepEqual([...spatialSet, ...motion, ...games].sort(), slugs(demos).sort());
  // the village-scene illustration, in all three materials
  assert.match(playground, /village-scene\.webp/);
  for (const m of ["plastic", "glass", "paper"]) assert.ok(existsSync(new URL(`public/art/${m}/village-scene.webp`, root)), `${m} village scene`);
  assert.match(playground, /id="illustrations"/);
  // the docs routes exist for each
  assert.match(read("src/docs/App.tsx"), /\/demos\/\$\{d\.slug\}|demos\.some/);
  assert.match(read("src/docs/pages/Showcase.tsx"), /to="\/playground"/);
  assert.match(read("src/docs/pages/Showcase.tsx"), /Playground/);
});

test("every item is complete, unique, in a known shelf, and the shelves are the owner's list", () => {
  assert.deepEqual(SHELVES.map((s) => s.id), ["games", "apps", "films"]);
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
    assert.ok(!e.play.store || e.game || ["films"].includes(e.category) , `${e.id}: a store item plays in the player or is a film`);
    assert.ok(e.art.icon && e.art.tone, e.id);
  }
  for (const shelf of SHELVES) assert.ok(groupsOf(store)[shelf.id].length > 0, `shelf ${shelf.id} is not empty`);
  assert.deepEqual(groupsOf(store).games.sort(), ["bloomguard", "bop-the-mole", "duck-siege", "honeyhill", "last-vesper", "memory-match", "mochi-moon", "tiny-farm"]);
  assert.deepEqual(groupsOf(store).apps.sort(), ["pump-station"]);
  assert.deepEqual(groupsOf(store).films.sort(), ["aegon-film", "launch-film", "paper-film"]);
});

test("the store sells only complete products (games, apps, films); the library pieces go to the docs showcase", () => {
  assert.equal(store.length, 12);
  assert.deepEqual(library.map((e) => e.id).sort(), ["agent-prompt", "game-kit", "goozz-paper", "goozz-sans", "icons", "materials", "mcp", "palettes", "playground", "skills", "sound", "spatial", "unity"]);
  for (const g of LIBRARY_GROUPS) assert.ok(library.some((e) => e.category === g.id), g.id);
  assert.equal(store.length + library.length, items.length);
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
      if (link.store) { assert.ok(items.some((i) => `/${i.id}` === link.to || (i.game && `/${i.id}/play` === link.to)), `${e.id}: store page ${link.to}`); continue; }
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
  assert.equal(AEGON_VIDEO.id, "aN1HLmfZhbU");
  assert.equal(AEGON_VIDEO.url, "https://www.youtube.com/watch?v=aN1HLmfZhbU");
  assert.equal(AEGON_VIDEO.embed, "https://www.youtube-nocookie.com/embed/aN1HLmfZhbU", "privacy-friendly host");
  assert.ok(existsSync(new URL(`public${AEGON_VIDEO.poster}`, root)), "its poster is served from this site");
  assert.ok(!("seconds" in AEGON_VIDEO) && !("uploaded" in AEGON_VIDEO), "the length and the upload date are not known, so they are not stored");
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

test("the art pipeline: every store item has a capsule (1x, 2x, 3x) with alt text, the featured ones a hero (1x, 2x); no image model", () => {
  const manifest = JSON.parse(read("src/play/art/manifest.json"));
  // Width and height of a WebP file, from its header (VP8X extended, VP8 lossy or VP8L lossless).
  const size = (f) => {
    const b = readFileSync(new URL(`public/play/art/${f}`, root)), kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8L") { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
    return null;
  };
  for (const e of store) {
    const c = manifest.capsules[e.id];
    assert.ok(c?.alt && c.alt.length <= 140, `${e.id} has a capsule with short alt text`);
    for (const [k, w] of [["file", 616], ["file2x", 1232], ["file3x", 1848]]) {
      assert.ok(existsSync(new URL(`public/play/art/${c[k]}`, root)), `${e.id}: ${c[k]}`);
      assert.equal(size(c[k])?.[0], w, `${c[k]} is ${w} px wide`);
    }
  }
  for (const id of ["launch-film", "tiny-farm", "aegon-film", "pump-station"]) {
    const h = manifest.heroes[id];
    assert.ok(h?.alt && existsSync(new URL(`public/play/art/${h.file}`, root)) && existsSync(new URL(`public/play/art/${h.file2x}`, root)), `hero ${id}`);
  }
  for (const group of ["capsules", "heroes"]) for (const [id, e] of Object.entries(manifest[group])) {
    assert.ok(existsSync(new URL(`public/play/art/${e.file}`, root)), `${group}/${id}: ${e.file}`);
    assert.ok(e.alt, `${id} has alt text`);
  }
  // The art is made from the real products by the launch-shots harness; the old image-model pipeline is gone.
  assert.ok(!existsSync(new URL("scripts/play-art.mjs", root)) && !existsSync(new URL("src/play/art/prompts.json", root)));
  assert.match(read("scripts/launch-shots.mjs"), /--store/);
  assert.doesNotMatch(read("THIRD_PARTY_NOTICES.md") + read("src/play/README.md"), /AI-generated|gpt-image/);
});

test("nothing is invented: no third-party entry, no rating, no download count", () => {
  for (const e of items) {
    assert.ok(!e.external || [LAUNCH_VIDEO.url, AEGON_VIDEO.url].includes(e.external.href), e.id);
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
