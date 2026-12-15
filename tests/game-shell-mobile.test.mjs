// GameShell's phone layer: the menu store (merging nested shells' "⋯" menus into one), the additive API, its CSS, and
// the playground demos and the store player that use it, read from source. Runs with nothing installed.
// Run: node --import ./tests/resolve-ts.mjs --test tests/game-shell-mobile.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createMenuRegistry, menuHostIndex, OWN_ENTRY, sortMenuEntries } from "../src/lib/shell-menu.ts";
import { plastic } from "./kit-css.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const shell = read("src/components/ui/game-shell.tsx");

test("menu store: entries are put, replaced and removed, and every change is announced once", () => {
  const reg = createMenuRegistry();
  let calls = 0;
  const off = reg.subscribe(() => calls++);
  reg.set("a", { content: "A", order: 0 });
  reg.set("a", { content: "A2", order: 0 });
  assert.equal(reg.entries.get("a").content, "A2");
  reg.set("a", null);
  reg.set("missing", null);
  assert.equal(calls, 3, "removing what is not there changes nothing");
  assert.equal(reg.version, 3);
  off();
  reg.set("b", { content: "B", order: 0 });
  assert.equal(calls, 3, "an unsubscribed listener hears nothing");
});

test("menu store: a nested menu joins the nearest ancestor that shows one, and none when no ancestor does", () => {
  const player = createMenuRegistry();
  const page = createMenuRegistry();
  assert.equal(menuHostIndex([player, page]), -1, "no menu shown: the game draws its own ⋯");
  page.host(1);
  assert.equal(menuHostIndex([player, page]), 1);
  player.host(1);
  assert.equal(menuHostIndex([player, page]), 0, "the nearest host wins");
  player.host(-1);
  player.host(-1);
  assert.equal(player.hosts, 0, "never below zero");
});

test("menu store: merged groups come first, then the host's own entries, each by order", () => {
  const reg = createMenuRegistry();
  reg.set(OWN_ENTRY, { content: "player", order: 100 });
  reg.set("merged-game", { title: "Tiny Farm", content: "shop", order: 0 });
  reg.set("merged-late", { content: "late", order: 200 });
  assert.deepEqual(sortMenuEntries(reg.entries).map(([id]) => id), ["merged-game", OWN_ENTRY, "merged-late"]);
  const tie = createMenuRegistry();
  tie.set(OWN_ENTRY, { content: "own", order: 0 });
  tie.set("merged-x", { content: "x", order: 0 });
  assert.deepEqual(sortMenuEntries(tie.entries).map(([id]) => id), ["merged-x", OWN_ENTRY], "at equal order a merged group goes first");
});

test("GameShell: the phone API is additive (fill layout, top-left inset, compact and docked HUDs, menu, action bar, strip)", () => {
  assert.match(shell, /layout\?: "container" \| "viewport" \| "fill";/);
  assert.match(shell, /layout = "container"/, "the default is unchanged");
  assert.match(shell, /topLeftInset\?: number \| boolean;/);
  assert.match(shell, /topLeftInset === true \? 72/);
  assert.match(shell, /compact\?: boolean;/);
  assert.match(shell, /docked\?: boolean;/);
  for (const part of ["GameShellActionBar", "GameShellStrip", "GameShellMenu", "GameShellMenuItem", "GameShellMenuLabel", "useGameShellMobile"]) {
    assert.match(shell, new RegExp(`^  ${part},$`, "m"), `${part} is exported`);
  }
  assert.match(shell, /menu: "Game menu"/, "a default label for the ⋯ button");
});

test("GameShellMenu: a real button and a modal dialog in the layer stack, with focus kept inside", () => {
  assert.match(shell, /aria-haspopup="dialog"/);
  assert.match(shell, /aria-expanded=\{open\}/);
  assert.match(shell, /data-slot="game-shell-menu-trigger"/);
  assert.match(shell, /role="dialog"\s+aria-modal="true"\s+aria-labelledby=\{titleId\}/);
  assert.match(shell, /kind: "panel",\s+open,/, "the sheet is a layer: Escape and the backdrop close it, focus returns to the button");
  assert.match(shell, /restoreToOpener: true,/, "closing the menu gives focus back to its button, not the stage");
  assert.match(shell, /if \(e\.key !== "Tab"\) return;/, "Tab cycles inside the sheet");
  assert.match(shell, /aria-pressed=\{pressed\}/, "toggle items say their state");
  assert.match(shell, /closeOnSelect \?\? pressed === undefined/, "toggles keep the menu open; actions close it");
  assert.match(shell, /if \(merged\) return null;/, "a merged menu draws no second button");
});

test("GameShell CSS: fill, docked rows, one-row compact HUD with safe areas and inset, thumb-zone bar, 48 px menu rows", () => {
  plastic.declares(".gz-gameshell--fill", "height: 100%", "min-height: 0", "border: 0", "box-shadow: none");
  plastic.declares(".gz-gameshell__hud--docked", "position: relative");
  plastic.declares(".gz-gameshell__hud--compact", "flex-wrap: nowrap", "overflow-x: auto");
  assert.match(plastic.declaration(".gz-gameshell__hud--compact", "padding"), /env\(safe-area-inset-top/);
  assert.match(read("src/styles/components.css"), /\[data-inset-tl\][^{]*\{\s*padding-left: max\(var\(--gz-gameshell-inset-tl, 72px\)/);
  assert.match(plastic.declaration(".gz-gameshell__actionbar", "padding"), /env\(safe-area-inset-bottom/);
  plastic.declares(".gz-gameshell__strip", "overflow-x: auto");
  plastic.declares(".gz-gameshell__menu-item", "min-height: 48px");
});

test("the playground's games, scenes and screens have a phone layout built on GameShell", () => {
  const phone = ["demo-farm", "demo-memory", "demo-mole", "demo-pump-station", "demo-parallax", "block-village-hud", "block-village-shop", "block-character-screen", "game-shell-demo"];
  for (const id of phone) {
    const src = read(`src/docs/examples/${id}.tsx`);
    assert.match(src, /useGameShellMobile\(\)/, id);
    assert.match(src, /layout=(?:"fill"|\{phone \? "fill")/, id);
    assert.match(src, /data-phone-layout/, id);
  }
  for (const id of ["demo-farm", "demo-memory", "demo-mole", "demo-pump-station", "demo-parallax", "block-village-hud", "block-character-screen", "game-shell-demo"]) {
    assert.match(read(`src/docs/examples/${id}.tsx`), /<GameShellMenu /, `${id}: secondary actions in the ⋯ menu`);
  }
  assert.match(read("src/docs/examples/demo-farm.tsx"), /<GameShellActionBar>\s*<GameShellStrip>/, "seeds scroll in the thumb zone next to Harvest");
  assert.match(read("src/docs/examples/demo-mole.tsx"), /<GameShellActionBar>/);
  assert.match(read("src/docs/examples/demo-spatial-parallax.tsx"), /phoneLayout/);
  assert.match(read("src/docs/spatial/demo-stage.tsx"), /function SpatialPhoneFrame/);
});

test("the pump station on a phone: the stage is the screen, the 3D panel gives way to the inspector sheet, the camera backs off in portrait", () => {
  const pump = read("src/docs/examples/demo-pump-station.tsx");
  assert.match(pump, /spatialPanelOpen=\{!phone && spatialPanelOpen\}/);
  assert.match(pump, /if \(phone\) setInspectorOpen\(false\)/, "the inspector opens when a valve is picked");
  assert.match(pump, /aria-label=\{`Camera: \$\{CAMERA_NAME\[cameraPreset\]\}\. Next view`\}/, "one camera-cycle button stays over the stage");
  const scene = read("src/docs/spatial/pump-station-scene.tsx");
  assert.match(scene, /export function framedCameraPosition/);
  assert.match(scene, /<FramedOrbitControls preset=/);
});

test("the store player on a phone: the title and one ⋯ menu with back, sound, fullscreen, collection and how to play", () => {
  const page = read("src/play/pages/PlayerPage.tsx");
  assert.match(page, /<GameShellMenu title=/);
  for (const needle of ["Back to {item.title}", "Sound", "Enter fullscreen", "Collection", "How to play", 'to="/how-to"']) assert.ok(page.includes(needle), needle);
  assert.match(page, /isMobile \? \(/, "desktop keeps its full bar");
  const css = read("src/play/play.css");
  assert.match(css, /\.pl-player\[data-fullscreen\] \.pl-player__bar\[data-compact\] \{ padding-left: max\(72px/, "iOS's fullscreen close keeps its corner");
});

test("the host viewport drives both the shell and pre-render layout hook", () => {
  assert.match(shell, /export function GameShellViewport/);
  assert.match(shell, /return width > 0 \? width < breakpoint : mobile/);
  const preview = read("src/docs/site/Preview.tsx");
  assert.match(preview, /<GameShellViewport width=\{width\}>/);
  assert.match(preview, /sheet\.showModal\(\)/);
  assert.match(preview, /sheet\.show\(\)/);
  assert.equal(preview.match(/<Comp key=/g)?.length, 1);
});

test("game rewards are owned by the running stage, not the store header", () => {
  const page = read("src/play/pages/PlayerPage.tsx");
  assert.match(page, /open\(item\.id, setReward\)/);
  assert.match(page, /<PlayerBar active=\{started\}/);
  assert.match(page, /role="status" className="pl-player__reward"/);
  assert.match(read("src/play/components/PlayButton.tsx"), /if \(item.game\) void playerFullscreen.enter\(\); else progress.open/);
  const css = read("src/play/play.css");
  assert.match(css, /\.pl-player__bar\[data-running\]\[data-compact\]/);
  assert.doesNotMatch(css, /data-wide-phone\]\) \[data-sonner-toaster\]/);
});
