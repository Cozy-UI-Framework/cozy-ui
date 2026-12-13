// The game shell's state (src/spatial/game-shell-state.ts) held against the rule that draws it (.gz-gameshell in
// components.css, glass.css) and the 2D component it copies (src/components/ui/game-shell.tsx, src/lib/layer-stack.ts):
// the declarations of the panels, the overlays and the HUD, the numbers of the layers, the layer stack, Escape and
// the return of focus to the stage.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-game-shell.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  GAME_SHELL,
  GAME_SHELL_GLASS,
  GAME_SHELL_LABELS,
  GAME_SHELL_RULE,
  escapeAction,
  layerDepth,
  overlayWidth,
  panelSide,
  popEscapeLayer,
  pushLayer,
  removeLayer,
  stageFocusAfter,
  syncLayerOrder,
  topLayer,
} from "../src/spatial/game-shell-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/game-shell.tsx");
const stack = source("../src/lib/layer-stack.ts");
const css = source("../src/styles/components.css");

/** The text of one exported function, from its `export function` line to its closing brace at column 0. */
function functionText(text, name) {
  const start = text.indexOf(`export function ${name}(`);
  assert.ok(start >= 0, `${name} is not exported`);
  const end = text.indexOf("\n}\n", start);
  return text.slice(start, end + 2);
}

/** A base token of tokens.json, by group and key: base.space["3"].value. */
const tokenValue = (group, key) => JSON.parse(source("../src/tokens/tokens.json")).base[group][key].value;

const shellStateSource = source("../src/spatial/game-shell-state.ts");

test("the board of the shell and its panels and overlays are drawn with the declarations of .gz-gameshell", () => {
  plastic.declares(".gz-gameshell", ...GAME_SHELL_RULE.root);
  plastic.declares(".gz-gameshell__hud", ...GAME_SHELL_RULE.hud);
  plastic.declares(".gz-gameshell__backdrop", ...GAME_SHELL_RULE.backdrop);
  plastic.declares(".gz-gameshell__panel--right", ...GAME_SHELL_RULE.panelRight);
  plastic.declares(".gz-gameshell__panel--left", ...GAME_SHELL_RULE.panelLeft);
  plastic.declares(".gz-gameshell__panel--bottom", ...GAME_SHELL_RULE.panelBottom);
  plastic.declares(".gz-gameshell__grab", ...GAME_SHELL_RULE.grab);
  plastic.declares(".gz-gameshell__panel-head", ...GAME_SHELL_RULE.head);
  plastic.declares(".gz-gameshell__overlay-head", ...GAME_SHELL_RULE.head);
  plastic.declares(".gz-gameshell__panel-title", ...GAME_SHELL_RULE.title);
  plastic.declares(".gz-gameshell__overlay-title", ...GAME_SHELL_RULE.title);
  plastic.declares(".gz-gameshell__panel-desc", ...GAME_SHELL_RULE.desc);
  plastic.declares(".gz-gameshell__panel-body", ...GAME_SHELL_RULE.body);
  plastic.declares(".gz-gameshell__overlay-body", ...GAME_SHELL_RULE.body);
  plastic.declares(".gz-gameshell__overlay", ...GAME_SHELL_RULE.overlay);
  plastic.declares(".gz-gameshell__overlay--sm", GAME_SHELL_RULE.overlaySm);
  plastic.declares(".gz-gameshell__overlay--md", GAME_SHELL_RULE.overlayMd);
  plastic.declares(".gz-gameshell__overlay--lg", GAME_SHELL_RULE.overlayLg);
});

test("under Liquid Glass the panels and overlays lose their border and take the glass rim", () => {
  glass.declares(".gz-gameshell__panel", ...GAME_SHELL_GLASS.board);
  glass.declares(".gz-gameshell__overlay", ...GAME_SHELL_GLASS.board);
});

test("the numbers are the rule's own, in design px", () => {
  assert.equal(GAME_SHELL.minHeight, 520);
  assert.equal(GAME_SHELL.panelInset, 12);
  assert.equal(GAME_SHELL.panelWidth, 380);
  assert.equal(GAME_SHELL.bottomMaxHeightRatio, 0.82);
  assert.equal(GAME_SHELL.grabWidth, 44);
  assert.equal(GAME_SHELL.grabHeight, 5);
  assert.equal(GAME_SHELL.grabTop, 8);
  assert.equal(GAME_SHELL.headPadTop, 16);
  assert.equal(GAME_SHELL.headPadBottom, 12);
  assert.equal(GAME_SHELL.bodyPad, 16);
  assert.equal(GAME_SHELL.titleSize, 20);
  assert.equal(GAME_SHELL.descSize, 14);
  assert.equal(GAME_SHELL.backdropBlur, 3);
  assert.equal(GAME_SHELL.hudPad, 12);
  assert.equal(GAME_SHELL.hudGap, 8);
  assert.equal(GAME_SHELL.mobileBreakpoint, 768);
  assert.deepEqual(GAME_SHELL.overlayWidth, { sm: 360, md: 480, lg: 660 });
  assert.equal(overlayWidth("sm"), 360);
  assert.equal(overlayWidth(), 480);
  assert.equal(overlayWidth("lg"), 660);
});

test("the numbers the state keeps are the ones the stylesheet writes", () => {
  // .gz-gameshell__panel--right: width min(380px, calc(100% - var(--gz-space-6)))
  assert.ok(css.includes("width: min(380px, calc(100% - var(--gz-space-6)))"));
  // --gz-space-3 is 12px, --gz-space-6 24px (tokens.json): the inset of a panel from the view's edge
  assert.equal(tokenValue("space", "3"), "12px");
  assert.equal(tokenValue("space", "6"), "24px");
  // .gz-gameshell__grab { width: 44px; height: 5px }
  assert.ok(css.includes("width: 44px;\n    height: 5px;"));
  // .gz-gameshell__overlay--sm / --md / --lg
  assert.ok(css.includes(".gz-gameshell__overlay--sm { max-width: 360px; }"));
  assert.ok(css.includes(".gz-gameshell__overlay--md { max-width: 480px; }"));
  assert.ok(css.includes(".gz-gameshell__overlay--lg { max-width: 660px; }"));
  // .gz-gameshell__panel-body { padding: var(--gz-space-4) } and the head's top and bottom
  assert.ok(css.includes("padding: var(--gz-space-4) var(--gz-space-4) var(--gz-space-3);"));
  // .gz-gameshell__backdrop { backdrop-filter: blur(3px) }
  assert.ok(css.includes("backdrop-filter: blur(3px);"));
  // .gz-gameshell__panel--bottom { max-height: 82% }
  assert.ok(css.includes("max-height: 82%;"));
  assert.equal(GAME_SHELL_LABELS.close, "Close");
  assert.equal(GAME_SHELL_LABELS.stageLabel, "Playable viewport");
});

test("the layer stack is the 2D shell's: each function is the 2D one, word for word", () => {
  for (const name of ["pushLayer", "removeLayer", "topLayer", "popEscapeLayer", "layerDepth"]) {
    assert.equal(functionText(shellStateSource, name), functionText(stack, name), `${name} is not the 2D one`);
  }
});

test("the 2D shell keeps the same panel, overlay and stage rules the state copies", () => {
  assert.ok(twoD.includes("if (e.key !== \"Escape\" || e.defaultPrevented) return;") || twoD.includes('e.key === "Escape"'));
  assert.ok(twoD.includes("const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);"));
  assert.ok(twoD.includes('onStageFocusRef.current?.();'));
  assert.ok(twoD.includes('const zIndex = 30 + depth * 10;'));
});

test("layers stack last in, first out, and a layer that is open keeps its place", () => {
  const panel = { id: "bag", kind: "panel", closeOnEscape: true, closeOnBackdrop: false };
  const dialog = { id: "pause", kind: "overlay", closeOnEscape: true, closeOnBackdrop: true };
  const locked = { id: "quit", kind: "overlay", closeOnEscape: false, closeOnBackdrop: true };
  let s = pushLayer([], panel);
  s = pushLayer(s, dialog);
  assert.deepEqual(s.map((l) => l.id), ["bag", "pause"]);
  assert.equal(topLayer(s).id, "pause");
  assert.equal(layerDepth(s, "bag"), 0);
  // pushing one that is already there moves it to the top, not twice
  s = pushLayer(s, panel);
  assert.deepEqual(s.map((l) => l.id), ["pause", "bag"]);
  assert.equal(removeLayer(s, "pause").length, 1);
  assert.equal(layerDepth(s, "nothing"), -1);
  assert.equal(topLayer([]), undefined);
  // Escape pops the top only when it allows it
  assert.equal(popEscapeLayer(pushLayer([], locked)).closed, undefined);
  assert.equal(popEscapeLayer(s).closed.id, "bag");
  assert.deepEqual(popEscapeLayer(s).next.map((l) => l.id), ["pause"]);
});

test("the order of open layers: a layer that was open keeps its place, a new one goes on top", () => {
  assert.deepEqual(syncLayerOrder([], ["a", "b"]), ["a", "b"]);
  assert.deepEqual(syncLayerOrder(["a", "b"], ["a", "b", "c"]), ["a", "b", "c"]);
  assert.deepEqual(syncLayerOrder(["b", "a"], ["a", "b"]), ["b", "a"]);
  assert.deepEqual(syncLayerOrder(["a", "b", "c"], ["a", "c"]), ["a", "c"]);
  assert.deepEqual(syncLayerOrder(["a", "b"], []), []);
});

test("Escape closes the top layer, holds a layer that keeps it, and does nothing under a popup or a grab", () => {
  const panel = { id: "bag", kind: "panel", closeOnEscape: true, closeOnBackdrop: false };
  const locked = { id: "quit", kind: "overlay", closeOnEscape: false, closeOnBackdrop: true };
  const none = { popupOpen: false, grabbed: false };
  assert.deepEqual(escapeAction([], none), { type: "none" });
  assert.deepEqual(escapeAction([panel], none), { type: "close", id: "bag" });
  assert.deepEqual(escapeAction([panel, locked], none), { type: "hold", id: "quit" });
  assert.deepEqual(escapeAction([panel], { popupOpen: true, grabbed: false }), { type: "none" });
  assert.deepEqual(escapeAction([panel], { popupOpen: false, grabbed: true }), { type: "none" });
});

test("focus goes back to the stage when the last layer closes, and not otherwise", () => {
  assert.equal(stageFocusAfter(1, 0), true);
  assert.equal(stageFocusAfter(2, 1), false);
  assert.equal(stageFocusAfter(0, 0), false);
  assert.equal(stageFocusAfter(0, 1), false);
});

test("a panel is a bottom sheet under the mobile breakpoint, else the side it asks for", () => {
  assert.equal(panelSide("right", 1280), "right");
  assert.equal(panelSide("left", 1280), "left");
  assert.equal(panelSide("right", 390), "bottom");
  assert.equal(panelSide("left", 768), "left");
  assert.equal(panelSide("left", 767, 800), "bottom");
});
