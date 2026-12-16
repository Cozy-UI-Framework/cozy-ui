// The store's in-store player (/play/<id>/play): the fullscreen controller (native, CSS fallback, Escape), the routes and meta,
// and the wiring of the page and the Play button, read from source. Runs with nothing installed.
// Run: node --import ./tests/resolve-ts.mjs --test tests/play-player.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createFullscreen } from "../src/play/fullscreen.ts";
import { playerIdOf, playerRoutes, playMeta, playRoutes } from "../src/play/meta.ts";
import { PLAYER_ROUTE, PLAYER_EXCLUSION_REASON, sitemapExclusions } from "../scripts/agent-files.mjs";
import { read, store } from "./store-fixture.mjs";

/** A fake document: requestFullscreen resolves (or rejects, or is missing), and `escape()` is the browser leaving fullscreen. */
function fakeDoc({ api = true, deny = false } = {}) {
  const listeners = new Set();
  const doc = {
    fullscreenElement: null, body: { style: { overflow: "auto" } }, calls: [],
    documentElement: api ? { requestFullscreen: async () => { doc.calls.push("request"); if (deny) throw new Error("denied"); doc.fullscreenElement = doc.documentElement; } } : {},
    exitFullscreen: async () => { doc.calls.push("exit"); doc.fullscreenElement = null; },
    addEventListener: (_t, l) => listeners.add(l), removeEventListener: (_t, l) => listeners.delete(l),
    escape() { doc.fullscreenElement = null; listeners.forEach((l) => l()); },
  };
  return doc;
}

test("fullscreen: enter asks the browser, the toggle leaves it again, and the page scroll is locked only while it is on", async () => {
  const doc = fakeDoc(), fs = createFullscreen(doc), seen = [];
  fs.subscribe(() => seen.push(fs.get()));
  assert.equal(fs.get(), "off");
  assert.equal(await fs.toggle(), "native");
  assert.deepEqual(doc.calls, ["request"]);
  assert.equal(doc.body.style.overflow, "hidden");
  assert.equal(await fs.toggle(), "off");
  assert.deepEqual(doc.calls, ["request", "exit"]);
  assert.equal(doc.body.style.overflow, "auto", "the page's own overflow is restored");
  assert.deepEqual(seen, ["native", "off"]);
  await fs.enter(); await fs.enter();
  assert.deepEqual(doc.calls, ["request", "exit", "request"], "entering twice asks once");
});

test("fullscreen: Escape (the browser leaving on its own) puts the shell back to off, and the toggle works again", async () => {
  const doc = fakeDoc(), fs = createFullscreen(doc);
  await fs.enter();
  doc.escape();
  assert.equal(fs.get(), "off");
  assert.equal(doc.body.style.overflow, "auto");
  assert.equal(await fs.toggle(), "native");
});

test("fullscreen: with no Fullscreen API (iPhone Safari) or a denied request the CSS full-viewport mode takes over, with the same toggle", async () => {
  for (const options of [{ api: false }, { deny: true }]) {
    const doc = fakeDoc(options), fs = createFullscreen(doc);
    assert.equal(await fs.enter(), "css", JSON.stringify(options));
    assert.equal(doc.body.style.overflow, "hidden", "body scroll locked");
    assert.equal(await fs.toggle(), "off");
    assert.equal(doc.body.style.overflow, "auto");
    assert.ok(!doc.calls.includes("exit"), "nothing to exit natively");
  }
});

test("fullscreen: the Play click leaves an intent the player page reads once, and a direct visit has none", async () => {
  const fs = createFullscreen(fakeDoc());
  assert.equal(fs.consumeIntent(), false, "a direct visit shows the Start button");
  const pending = fs.enter();
  assert.equal(fs.consumeIntent(), true, "set synchronously, in the click");
  assert.equal(fs.consumeIntent(), false);
  await pending;
  assert.equal(createFullscreen(null).get(), "off", "no document (server): off");
});

test("the player routes: one per game or app, noindex-excluded from the sitemap with a reason, never in the indexable routes", () => {
  const players = playerRoutes(store);
  assert.deepEqual(players.sort(), ["/bloomguard/play", "/bop-the-mole/play", "/duck-siege/play", "/honeyhill/play", "/last-vesper/play", "/memory-match/play", "/mochi-moon/play", "/pump-station/play", "/tiny-farm/play"]);
  for (const r of players) assert.ok(!playRoutes(store).includes(r), r);
  assert.equal(playerIdOf("/tiny-farm/play"), "tiny-farm");
  assert.equal(playerIdOf("/tiny-farm"), null);
  assert.equal(playerIdOf("/how-to"), null);
  for (const r of players) {
    const m = playMeta(r, store);
    assert.match(m.title, /^Play .+ · Goozz Play$/);
    assert.ok(m.description.length >= 40 && m.title.length <= 70, r);
  }
  assert.match(playMeta("/launch-film/play", store).title, /Not found/, "a film has no player");
  const excluded = sitemapExclusions(players.map((r) => `/play${r}`));
  for (const r of players) assert.equal(excluded[`/play${r}`], PLAYER_EXCLUSION_REASON);
  assert.ok(PLAYER_ROUTE.test("/play/tiny-farm/play") && !PLAYER_ROUTE.test("/play/tiny-farm") && !PLAYER_ROUTE.test("/play/collection"));
});

test("the Play button of a game or app opens the player and asks for fullscreen from the click; films stay on their page", () => {
  for (const g of store.filter((i) => i.game)) assert.equal(g.play.to, `/${g.id}/play`);
  for (const f of store.filter((i) => i.category === "films")) assert.ok(!f.game && f.play.to === `/${f.id}`, f.id);
  const button = read("src/play/components/PlayButton.tsx");
  assert.match(button, /item\.game\) void playerFullscreen\.enter\(\)/, "fullscreen is asked inside the click handler");
  assert.match(button, /progress\.open\(item\.id\)/, "opening counts toward the collection");
  assert.doesNotMatch(button, /docsUrl/, "no more sending players to the docs");
});

test("the player page: a GameShell with Back, the title, sound, fullscreen and the collection chip; the game is the docs example, loaded on start", () => {
  const page = read("src/play/pages/PlayerPage.tsx");
  assert.match(page, /<GameShell layout="container"/);
  assert.match(page, /<GameShellStage /);
  for (const needle of ["Back", "pl-player__title", "Turn sound on", "Enter fullscreen", "Exit fullscreen", "pl-player__chip", "Open your collection"]) assert.ok(page.includes(needle), needle);
  assert.match(page, /gameComponent\(item\.game\.example\)/, "the docs example, one source");
  assert.match(page, /\{started \? \(/, "nothing of the game is rendered before it starts (the 3D scene loads only when opened)");
  assert.match(page, /playerFullscreen\.consumeIntent\(\)/);
  assert.match(page, /Start/);
  assert.match(page, /focus\(\{ preventScroll: true \}\)/, "focus moves into the game on start");
  assert.match(page, /void playerFullscreen\.exit\(\)/, "leaving the player leaves fullscreen");
  assert.match(read("src/play/data/source.ts"), /example\(exampleId\)\.Component/);
  const app = read("src/play/PlayApp.tsx");
  assert.match(app, /lazy\(\(\) => import\("\.\/pages\/PlayerPage"\)/, "the player is its own chunk");
  assert.match(app, /\{!player && <TopBar \/>\}/);
  const css = read("src/play/play.css");
  assert.match(css, /\.pl-player\[data-fullscreen\] \{[^}]*position: fixed; inset: 0/, "the CSS full-viewport mode");
  const pump = read("src/docs/examples/demo-pump-station.tsx");
  assert.match(pump, /useOptionalGoozzSound\(\)/, "the pump station uses the shell's sound provider when there is one");
});
