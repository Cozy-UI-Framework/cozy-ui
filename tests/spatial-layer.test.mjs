// The floating layer of Goozz Spatial: when it is on stage, where it goes, how it moves, and the numbers of its
// boards, held against components.css, glass.css and the 2D components the layer mirrors.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSpatialOpenState, reduceSpatialOpen, spatialLayerMounted } from "../src/spatial/open-state.ts";
import { keepInside, placeSpatialLayer, placeSpatialLayerInView } from "../src/spatial/layer-layout.ts";
import { LAYER_LOOK, LAYER_ORIGIN, LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { layerMarkOf, layersFirst } from "../src/spatial/layer-order.ts";
import { SPATIAL_EASE_IN, SPATIAL_REST, resolveSpatialKeyframes, resolveSpatialLayerMotion, resolveSpatialShade } from "../src/spatial/material.ts";
import { SPATIAL_EASINGS } from "../src/spatial/motion.ts";
import { SPATIAL_DEFAULT_PALETTE, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = source("../src/styles/components.css");
const glass = source("../src/styles/glass.css");

/** The body of the rule whose selector starts a line of the stylesheet, exactly as written. */
function rule(text, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const at = text.search(new RegExp(`\\n\\s+${escaped} \\{`));
  assert.ok(at >= 0, `${selector} { is not a rule of the stylesheet`);
  return text.slice(text.indexOf("{", at) + 1, text.indexOf("}", at));
}

/** How an animation is written in a test: its stops, how long it takes, on what easing. */
const named = (animation) => `${animation.keys.length} keys, ${animation.durationMs}ms, ${animation.ease.join(",")}`;

/** What a rule declares, checked one declaration at a time. */
function declares(text, selector, ...declarations) {
  const body = rule(text, selector);
  for (const declaration of declarations) assert.ok(body.includes(declaration), `${selector} no longer says "${declaration}". It says:${body}`);
}

/**
 * The @keyframes of components.css, each stop as the share of the run it stands at and what it declares. A stop
 * written for two moments ("0%, 100%") is two stops; from and to are 0 and 1. A run that says nothing about its
 * first or its last moment gets a stop there that declares nothing: a browser makes one from the element's own
 * values, which for the pose is rest.
 */
function keyframes(name) {
  const at = css.indexOf(`@keyframes ${name} {`);
  assert.ok(at >= 0, `components.css has no @keyframes ${name}`);
  const end = css.indexOf("\n", at);
  const stops = [];
  for (const [, selectors, declarations] of css.slice(at, end < 0 ? undefined : end).matchAll(/([\d.]+%(?:\s*,\s*[\d.]+%)*|from|to)\s*\{([^}]*)\}/g)) {
    for (const selector of selectors.split(",")) {
      const moment = selector.trim();
      stops.push({ at: moment === "from" ? 0 : moment === "to" ? 1 : Number(moment.replace("%", "")) / 100, declarations });
    }
  }
  for (const moment of [0, 1]) if (!stops.some((stop) => stop.at === moment)) stops.push({ at: moment, declarations: "" });
  return stops.sort((a, b) => a.at - b.at);
}

/** One CSS stop as the pose it holds: CSS rotate is clockwise and CSS translate runs down, as the pose's turn and y are. */
function poseAt(stop) {
  const d = stop.declarations;
  const number = (property) => d.match(new RegExp(`(?:^|;)\\s*${property}:\\s*(-?[\\d.]+)`))?.[1];
  const pose = { ...SPATIAL_REST, at: stop.at };
  if (number("opacity") !== undefined) pose.opacity = Number(number("opacity"));
  const scale = d.match(/scale:\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/);
  if (scale) {
    pose.scaleX = Number(scale[1]);
    pose.scaleY = scale[2] === undefined ? Number(scale[1]) : Number(scale[2]);
  }
  if (number("rotate") !== undefined) pose.turn = Number(number("rotate"));
  // CSS leaves the unit off a zero: "translate: -6px 0".
  const translate = d.match(/translate:\s*(-?[\d.]+)px\s+(-?[\d.]+)(?:px)?/);
  if (translate) {
    pose.x = Number(translate[1]);
    pose.y = 0 - Number(translate[2]);
  }
  return pose;
}

/** A keyframe with every part filled in from rest, to compare with a CSS stop. */
const whole = (key) => ({ ...SPATIAL_REST, ...key });

/* ------------------------------------------------------------------ on stage */

const timing = { enterMs: 220, exitMs: 140 };

test("a layer is on stage from the moment it is told to open until its exit has run", () => {
  const closed = createSpatialOpenState(false, timing);
  assert.deepEqual(closed, { open: false, phase: "closed", elapsed: 0 });
  assert.equal(spatialLayerMounted(closed), false, "a layer that starts closed is not there");

  let state = createSpatialOpenState(true, timing);
  assert.deepEqual(state, { open: true, phase: "enter", elapsed: 0 });
  assert.equal(spatialLayerMounted(state), true);
  state = reduceSpatialOpen(state, { type: "tick", ms: 100 }, timing);
  assert.equal(state.phase, "enter", "still coming in");
  assert.equal(state.elapsed, 100);
  state = reduceSpatialOpen(state, { type: "tick", ms: 200 }, timing);
  assert.deepEqual(state, { open: true, phase: "open", elapsed: 0 }, "open once the entrance has run");
  assert.equal(reduceSpatialOpen(state, { type: "tick", ms: 500 }, timing), state, "an open layer is not moved by time");

  state = reduceSpatialOpen(state, { type: "set", open: false }, timing);
  assert.deepEqual(state, { open: false, phase: "exit", elapsed: 0 });
  assert.equal(spatialLayerMounted(state), true, "on stage while it goes out");
  state = reduceSpatialOpen(state, { type: "tick", ms: 139 }, timing);
  assert.equal(state.phase, "exit");
  state = reduceSpatialOpen(state, { type: "tick", ms: 1 }, timing);
  assert.deepEqual(state, { open: false, phase: "closed", elapsed: 0 });
  assert.equal(spatialLayerMounted(state), false);
});

test("a layer told the way it is already going is left alone, and one told the other way turns around at once", () => {
  const open = reduceSpatialOpen(createSpatialOpenState(true, timing), { type: "set", open: true }, timing);
  assert.deepEqual(open, { open: true, phase: "enter", elapsed: 0 });
  let closing = reduceSpatialOpen({ open: false, phase: "exit", elapsed: 60 }, { type: "set", open: true }, timing);
  assert.deepEqual(closing, { open: true, phase: "enter", elapsed: 0 }, "a quick tap closes a popover that is still closing: it opens again from the start");
  closing = reduceSpatialOpen(closing, { type: "set", open: false }, timing);
  assert.deepEqual(closing, { open: false, phase: "exit", elapsed: 0 });
  const gone = { open: false, phase: "closed", elapsed: 0 };
  assert.equal(reduceSpatialOpen(gone, { type: "set", open: false }, timing), gone, "a closed layer stays closed");
  assert.equal(reduceSpatialOpen(gone, { type: "tick", ms: 1000 }, timing), gone);
});

test("nothing moves for someone who asked for less motion: a duration of 0 ends the animation at once", () => {
  const still = { enterMs: 0, exitMs: 0 };
  assert.deepEqual(createSpatialOpenState(true, still), { open: true, phase: "open", elapsed: 0 });
  assert.deepEqual(reduceSpatialOpen({ open: true, phase: "open", elapsed: 0 }, { type: "set", open: false }, still), { open: false, phase: "closed", elapsed: 0 });
});

/* ------------------------------------------------------------------ where it goes */

const frame = { x: 0, y: 0, width: 800, height: 600 };

test("a layer stands on the side asked for, an offset away, lined up with its anchor as align says", () => {
  const anchor = { x: 100, y: 100, width: 50, height: 20 };
  const size = { width: 100, height: 40 };
  assert.deepEqual(placeSpatialLayer(anchor, size, frame), { side: "bottom", box: { x: 75, y: 60, width: 100, height: 40 } });
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { side: "top", sideOffset: 6 }), { side: "top", box: { x: 75, y: 126, width: 100, height: 40 } });
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { side: "left" }), { side: "left", box: { x: 0, y: 90, width: 100, height: 40 } });
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { side: "right", sideOffset: 8 }), { side: "right", box: { x: 158, y: 90, width: 100, height: 40 } });
  // start is the anchor's left edge above and below it, its top edge beside it; end the other one.
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { align: "start" }).box.x, 100);
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { align: "end" }).box.x, 50);
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { side: "right", align: "start" }).box.y, 80);
  assert.deepEqual(placeSpatialLayer(anchor, size, frame, { side: "right", align: "end" }).box.y, 100);
});

test("a layer that would leave the frame moves to the other side when it fits there, and is then slid inside the padding", () => {
  const nearFloor = { x: 300, y: 10, width: 50, height: 20 };
  const size = { width: 100, height: 40 };
  const flipped = placeSpatialLayer(nearFloor, size, frame);
  assert.equal(flipped.side, "top");
  assert.deepEqual(flipped.box, { x: 275, y: 30, width: 100, height: 40 });
  // A menu lined up with its trigger at the right edge of the view is slid left, as far as the padding allows.
  const atEdge = placeSpatialLayer({ x: 750, y: 300, width: 40, height: 20 }, { width: 200, height: 60 }, frame, { align: "start", collisionPadding: 8 });
  assert.equal(atEdge.side, "bottom");
  assert.equal(atEdge.box.x, 800 - 8 - 200);
  assert.equal(atEdge.box.y, 300 - 60);
});

test("with no room on either side the layer keeps its side and is held inside the frame; with collisions allowed it stays where it was put", () => {
  const lowCeiling = { x: 0, y: 0, width: 800, height: 50 };
  const anchor = { x: 300, y: 20, width: 50, height: 10 };
  const size = { width: 100, height: 40 };
  const squeezed = placeSpatialLayer(anchor, size, lowCeiling);
  assert.equal(squeezed.side, "bottom");
  assert.deepEqual(squeezed.box, { x: 275, y: 0, width: 100, height: 40 });
  const loose = placeSpatialLayer(anchor, size, lowCeiling, { avoidCollisions: false });
  assert.deepEqual(loose, { side: "bottom", box: { x: 275, y: -20, width: 100, height: 40 } });
});

test("a layer larger than the room is centred on it, on the axis it is too long for", () => {
  const room = { x: 100, y: 100, width: 200, height: 100 };
  assert.deepEqual(keepInside({ x: 0, y: 0, width: 300, height: 40 }, room), { x: 50, y: 100, width: 300, height: 40 });
  assert.deepEqual(keepInside({ x: 150, y: 140, width: 50, height: 40 }, room), { x: 150, y: 140, width: 50, height: 40 }, "a layer already inside does not move");
});

/* ------------------------------------------------------------------ what the pointer reaches */

/** A stand-in for an object of the scene: the mark of its layer is on the nearest group above it that has one. */
const node = (mark, parent = null) => ({ parent, userData: mark ? { spatialLayer: mark } : {} });
const names = (hits) => hits.map((hit) => hit.name);

test("the pointer reaches the layer drawn last first, whatever stands nearest along its way, and nothing that a layer holds out of reach", () => {
  const scene = node(null);
  const trigger = node(null, scene);
  const popover = node({ order: 100, solid: true });
  const scrim = node({ order: 100, solid: false });
  const item = node(null, popover);
  // A popover over its own trigger: the trigger is the nearer of the two, and is under the board.
  const overTrigger = layersFirst([
    { name: "trigger", distance: 0.8, object: trigger },
    { name: "item", distance: 0.9, object: item },
    { name: "board", distance: 1, object: popover },
  ]);
  assert.deepEqual(names(overTrigger), ["item", "board"]);
  assert.deepEqual(layerMarkOf(item), { order: 100, solid: true }, "what stands in a layer has the mark of the layer");
  assert.equal(layerMarkOf(trigger), null, "and what stands outside every layer has none");
  // Inside one layer the hits keep the order they came in (the nearest first); the trigger they were over is
  // held back like the board it all stands on: the pointer cannot be on a board's content without being over its board.
  const farther = node(null, popover);
  assert.deepEqual(names(layersFirst([{ name: "trigger", distance: 0.8, object: trigger }, { name: "item", distance: 0.9, object: item }, { name: "farther", distance: 1.2, object: farther }])), ["item", "farther"]);

  // A modal dialog opened from the popover, and a tooltip over the dialog: the tooltip is what the pointer is
  // on, so it is all that is left: the dialog's scrim, the popover and the scene are under it.
  const dialog = node({ order: 300, solid: true });
  const tooltip = node({ order: 500, solid: true });
  assert.deepEqual(names(layersFirst([{ name: "dialog scrim", distance: -300, object: dialog }, { name: "trigger", distance: 0.8, object: trigger }, { name: "item", distance: 0.9, object: item }, { name: "tooltip", distance: 1, object: tooltip }])), ["tooltip"]);
  // The scrim of a modal dialog alone holds the scene back, and is reached first.
  assert.deepEqual(names(layersFirst([{ name: "dialog scrim", distance: -300, object: dialog }, { name: "trigger", distance: 0.8, object: trigger }, { name: "item", distance: 0.9, object: item }])), ["dialog scrim"]);

  // The scrim of a layer that is not modal holds nothing back: the scene under it is still reached, after the
  // layer, and in the order it came.
  const wall = node(null, scene);
  assert.deepEqual(names(layersFirst([{ name: "trigger", distance: 0.8, object: trigger }, { name: "scrim", distance: 0.9, object: scrim }, { name: "wall", distance: 2, object: wall }])), ["scrim", "trigger", "wall"]);
  // With no layer in what was hit, the hits come back in the order they came.
  assert.deepEqual(names(layersFirst([{ name: "trigger", distance: 0.8, object: trigger }, { name: "wall", distance: 2, object: wall }])), ["trigger", "wall"]);
});

test("a layer of the view stands in the middle, or along an edge, inside the margins its rule leaves", () => {
  const margin = { top: 24, right: 16, bottom: 24, left: 16 };
  // .gz-dialog: width calc(100% - 32px), max-width 440px, max-height calc(100dvh - 48px)
  const wide = { x: 0, y: 0, width: 1200, height: 900 };
  assert.deepEqual(placeSpatialLayerInView({ width: 440, height: 300 }, wide, { view: "center", margin }), { x: 380, y: 300, width: 440, height: 300 });
  const narrow = { x: 0, y: 0, width: 300, height: 100 };
  assert.deepEqual(placeSpatialLayerInView({ width: 440, height: 300 }, narrow, { view: "center", margin }), { x: 16, y: 24, width: 268, height: 52 }, "cut down to the room");
  // .gz-sheet--right: top 8px, right 8px, bottom 8px, width min(400px, calc(100vw - 16px))
  const edge = { top: 8, right: 8, bottom: 8, left: 8 };
  assert.deepEqual(placeSpatialLayerInView({ width: 400, height: 0 }, wide, { view: "right", margin: edge, stretch: true }), { x: 792, y: 8, width: 400, height: 884 });
  assert.deepEqual(placeSpatialLayerInView({ width: 400, height: 0 }, narrow, { view: "left", margin: edge, stretch: true }), { x: 8, y: 8, width: 284, height: 84 });
  // A toast keeps its own size: at the bottom, toward the right (.gz-toast: width min(360px, calc(100vw - 32px))).
  const toast = { top: 16, right: 16, bottom: 16, left: 16 };
  assert.deepEqual(placeSpatialLayerInView({ width: 360, height: 60 }, wide, { view: "bottom", margin: toast, align: "end" }), { x: 824, y: 16, width: 360, height: 60 });
  assert.deepEqual(placeSpatialLayerInView({ width: 360, height: 60 }, wide, { view: "top", margin: toast, align: "start" }), { x: 16, y: 824, width: 360, height: 60 });
});

/* ------------------------------------------------------------------ how it moves */

const CSS_NAME = { jelly: "gz-jelly", squish: "gz-squish", stamp: "gz-stamp", shake: "gz-shake", pop: "gz-pop", "bounce-in": "gz-bounce-in", "drop-out": "gz-drop-out", "fade-in": "gz-fade-in", "fade-out": "gz-fade-out", swing: "gz-swing" };

test("every animation of a layer is the keyframes components.css defines, stop for stop", () => {
  for (const [name, cssName] of Object.entries(CSS_NAME)) {
    assert.deepEqual(resolveSpatialKeyframes(name).keys.map(whole), keyframes(cssName).map(poseAt), `${name} is not @keyframes ${cssName}`);
  }
});

test("each animation takes the duration and the easing of the rule that first plays it", () => {
  const m = tokens.motion;
  const timingOf = (name) => {
    const { durationMs, ease } = resolveSpatialKeyframes(name);
    return `${durationMs}:${ease.join(",")}`;
  };
  assert.equal(timingOf("pop"), `${m.base}:${m.easeOut.join(",")}`, ".gz-popover, .gz-menu");
  assert.equal(timingOf("bounce-in"), `${m.slow}:${m.easeOut.join(",")}`, ".gz-dialog");
  assert.equal(timingOf("drop-out"), `${m.base}:${SPATIAL_EASE_IN.join(",")}`, ".gz-dialog[data-state=\"closed\"]");
  // .gz-overlay says ease-out, the keyword: cubic-bezier(0, 0, 0.58, 1), which is not the kit's --gz-motion-ease-out.
  assert.equal(timingOf("fade-in"), `${m.base}:${SPATIAL_EASINGS["ease-out"].join(",")}`, ".gz-overlay");
  assert.notDeepEqual(SPATIAL_EASINGS["ease-out"], m.easeOut);
  assert.equal(timingOf("fade-out"), `${m.fast}:${SPATIAL_EASE_IN.join(",")}`, ".gz-popover[data-state=\"closed\"]");
  assert.equal(timingOf("swing"), `${m.slow}:${m.easeOut.join(",")}`, ".gz-tooltip");
  // The CSS keyword ease-in, which the kit's close animations are timed with, is cubic-bezier(0.42, 0, 1, 1).
  assert.deepEqual(SPATIAL_EASE_IN, [0.42, 0, 1, 1]);
});

test("a layer comes in and goes out as its 2D rule plays it", () => {
  const m = tokens.motion;
  const popover = resolveSpatialLayerMotion("popover");
  assert.equal(named(popover.enter), `${keyframes("gz-pop").length} keys, ${m.base}ms, ${m.easeOut.join(",")}`);
  assert.equal(named(popover.exit), `${keyframes("gz-fade-out").length} keys, ${m.fast}ms, ${SPATIAL_EASE_IN.join(",")}`);
  const dialog = resolveSpatialLayerMotion("dialog");
  assert.equal(named(dialog.enter), `${keyframes("gz-bounce-in").length} keys, ${m.slow}ms, ${m.easeOut.join(",")}`);
  assert.equal(named(dialog.exit), `${keyframes("gz-drop-out").length} keys, ${m.base}ms, ${SPATIAL_EASE_IN.join(",")}`);
  const tooltip = resolveSpatialLayerMotion("tooltip");
  assert.equal(named(tooltip.enter), `${keyframes("gz-swing").length} keys, ${m.slow}ms, ${m.easeOut.join(",")}`);
  const overlay = resolveSpatialLayerMotion("overlay");
  assert.equal(named(overlay.enter), `${keyframes("gz-fade-in").length} keys, ${m.base}ms, ${SPATIAL_EASINGS["ease-out"].join(",")}`);
  assert.equal(named(overlay.exit), `${keyframes("gz-fade-out").length} keys, ${m.base}ms, ${SPATIAL_EASE_IN.join(",")}`, "the overlay closes on --gz-motion-base, a popover on --gz-motion-fast");
  // A toast comes in on gz-pop at the slow duration.
  assert.equal(named(resolveSpatialLayerMotion("toast").enter), `${keyframes("gz-pop").length} keys, ${m.slow}ms, ${m.easeOut.join(",")}`);
  // Every closing rule plays its animation forwards, and no opening rule does: a layer keeps what its exit ends
  // on until it is gone.
  for (const kind of ["popover", "menu", "tooltip", "dialog", "overlay", "toast", "sheet-top", "sheet-right", "sheet-bottom", "sheet-left"]) {
    const { enter, exit } = resolveSpatialLayerMotion(kind);
    assert.equal(exit.fill, "forwards", `${kind} closes forwards`);
    assert.equal(enter.fill, undefined, `${kind} opens without a fill`);
  }
  declares(css, '.gz-popover[data-state="closed"], .gz-menu[data-state="closed"]', "animation: gz-fade-out var(--gz-motion-fast) ease-in forwards;");
  declares(css, ".gz-dialog[data-state=\"closed\"]", "animation: gz-drop-out var(--gz-motion-base) ease-in forwards;");
});

test("a sheet slides in from its own edge, 110% of its own size, and out the same way", () => {
  const m = tokens.motion;
  const size = { width: 400, height: 300 };
  const right = resolveSpatialLayerMotion("sheet-right", tokens, size);
  assert.deepEqual(right.enter.keys.map(whole), [{ ...SPATIAL_REST, at: 0, x: 440 }, { ...SPATIAL_REST, at: 1 }], "gz-slide-r: from translate 110% 0");
  assert.deepEqual(right.exit.keys.map(whole), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 1, x: 440 }], "gz-slide-r-out: to translate 110% 0");
  assert.equal(named(right.enter), `2 keys, ${m.slow}ms, ${m.easeBounce.join(",")}`);
  assert.equal(named(right.exit), `2 keys, ${m.base}ms, ${SPATIAL_EASE_IN.join(",")}`);
  const top = resolveSpatialLayerMotion("sheet-top", tokens, size);
  assert.deepEqual(top.enter.keys.map(whole), [{ ...SPATIAL_REST, at: 0, y: 330 }, { ...SPATIAL_REST, at: 1 }], "gz-slide-t: from translate 0 -110%, which is up");
  assert.equal(resolveSpatialLayerMotion("sheet-bottom", tokens, size).enter.keys[0].y, -330);
  assert.equal(resolveSpatialLayerMotion("sheet-left", tokens, size).enter.keys[0].x, -440);
});

/* ------------------------------------------------------------------ the boards */

const palette = SPATIAL_DEFAULT_PALETTE;

test("the faces of the boards are the gradients their rules paint", () => {
  // .gz-popover, .gz-menu: linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface) 50%, var(--gz-surface-bottom))
  assert.deepEqual(resolveSpatialShade(palette, "popover"), { angle: 180, stops: [{ at: 0, color: palette.surfaceTop }, { at: 0.5, color: palette.surface }, { at: 1, color: palette.surfaceBottom }] });
  // .gz-dialog: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 52%, var(--gz-surface-bottom) 100%)
  assert.deepEqual(resolveSpatialShade(palette, "dialog"), { angle: 180, stops: [{ at: 0, color: palette.surfaceTop }, { at: 0.52, color: palette.page }, { at: 1, color: palette.surfaceBottom }] });
  // .gz-sheet: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 40%, var(--gz-surface-bottom) 100%)
  assert.deepEqual(resolveSpatialShade(palette, "sheet"), { angle: 180, stops: [{ at: 0, color: palette.surfaceTop }, { at: 0.4, color: palette.page }, { at: 1, color: palette.surfaceBottom }] });
  // .gz-tooltip: linear-gradient(180deg, color-mix(in srgb, var(--gz-tooltip) 82%, #fff) 0, var(--gz-tooltip) 60%)
  const tag = resolveSpatialShade(palette, "tag");
  assert.deepEqual(tag.stops.map((stop) => stop.at), [0, 0.6]);
  assert.equal(tag.stops[1].color, palette.tooltip);
  assert.notEqual(tag.stops[0].color, palette.tooltip, "the top of the tag is mixed toward white");
});

test("each board stands as far off what is behind it as the solid drop of its rule", () => {
  declares(css, ".gz-tooltip", "0 4px 0 var(--gz-outline)");
  declares(css, ".gz-popover, .gz-menu", "0 6px 0 var(--gz-outline)");
  declares(css, ".gz-dialog", "0 10px 0 var(--gz-outline)");
  declares(css, ".gz-toast", "0 6px 0 var(--gz-outline)");
  declares(css, ".gz-sheet", "box-shadow: inset 0 0 0 4px var(--gz-outline-soft), 0 0 30px -6px var(--gz-contact)");
  assert.deepEqual(
    Object.fromEntries(Object.entries(LAYER_LOOK).map(([kind, look]) => [kind, look.depth])),
    { tooltip: 4, popover: 6, menu: 6, dialog: 10, sheet: "frame", toast: 6 },
  );
});

test("each board wears its rule's border and radius, and its frame is the one the dialog paints", () => {
  declares(css, ".gz-popover, .gz-menu", "border: var(--gz-border-thick) solid var(--gz-outline);", "border-radius: var(--gz-radius-lg);");
  declares(css, ".gz-dialog", "border: var(--gz-border-frame) solid var(--gz-outline);", "border-radius: var(--gz-radius-xl);", "inset 0 0 0 4px var(--gz-outline-soft),", "inset 0 8px 0 4px rgb(255 255 255 / 0.3),", "inset 0 -8px 0 4px rgb(0 0 0 / 0.14),");
  // The radius is each edge's own (.gz-sheet--right, -l, -t, -b); the bottom sheet rounds its top corners only.
  declares(css, ".gz-sheet", "border: var(--gz-border-frame) solid var(--gz-outline);");
  declares(css, ".gz-sheet--right", "border-radius: var(--gz-radius-xl);");
  declares(css, ".gz-tooltip", "border: var(--gz-border-thin) solid var(--gz-outline);", "border-radius: var(--gz-radius-sm);", "inset 0 2px 0 rgb(255 255 255 / 0.18)", "color: var(--gz-tooltip-text);");
  declares(css, ".gz-toast", "border: var(--gz-border-thick) solid var(--gz-outline);", "border-radius: var(--gz-radius-lg);", "inset 0 -4px 0 rgb(0 0 0 / 0.07)");
  assert.equal(LAYER_LOOK.tooltip.finish, "tag");
  assert.equal(LAYER_LOOK.popover.finish, LAYER_LOOK.menu.finish, "a menu and a popover are the same board (.gz-popover, .gz-menu)");
});

test("each layer is placed, sized and dismissed as its 2D component is", () => {
  // Radix defaults and the 2D content components.
  const popover = source("../src/components/ui/popover.tsx");
  assert.ok(popover.includes("align = \"center\", sideOffset = 8"));
  assert.ok(popover.includes('className="gz-popover__arrow" width={16} height={8}'));
  const tooltip = source("../src/components/ui/tooltip.tsx");
  assert.ok(tooltip.includes("sideOffset = 6"));
  assert.ok(tooltip.includes('className="gz-tooltip__arrow" width={14} height={7}'));
  const dropdown = source("../src/components/ui/dropdown-menu.tsx");
  assert.ok(!/Primitive\.Arrow/.test(dropdown), "the 2D menu draws no arrow");
  const dialog = source("../src/components/ui/dialog.tsx");
  assert.ok(dialog.includes("<DialogOverlay />"), "a dialog is modal: it draws an overlay under its content");
  assert.ok(dialog.includes("tabIndex={-1}"), "the 2D dialog takes the focus itself when it opens");

  // The widths and offsets of the rules.
  declares(css, ".gz-popover", "width: 300px;");
  declares(css, ".gz-menu", "min-width: 200px;");
  declares(css, ".gz-tooltip", "max-width: 260px;", "padding: var(--gz-space-2) var(--gz-space-3);");
  declares(css, ".gz-dialog", "width: calc(100% - 32px);", "max-width: 440px;", "max-height: calc(100dvh - 48px);");
  declares(css, ".gz-sheet--right", "top: 8px; right: 8px; bottom: 8px; width: min(400px, calc(100vw - 16px));", "animation: gz-slide-r var(--gz-motion-slow) var(--gz-motion-ease-bounce);");
  declares(css, ".gz-toast", "width: min(360px, calc(100vw - 32px));");

  const { tooltip: tip, popover: pop, menu, dialog: dlg, sheet, toast } = LAYER_RULE;
  assert.deepEqual([tip.side, tip.offset, tip.width, tip.arrow], ["top", 6, 260, [14, 7]]);
  assert.deepEqual([pop.side, pop.align, pop.offset, pop.width, pop.arrow], ["bottom", "center", 8, 300, [16, 8]]);
  assert.deepEqual([menu.side, menu.align, menu.offset, menu.width, menu.arrow], ["bottom", "start", 6, 200, null]);
  // DropdownMenuContent's own default stands the 2D board 6px off its trigger; the select's content stands the same.
  const dropdownSource = source("../src/components/ui/dropdown-menu.tsx");
  const selectSource = source("../src/components/ui/select.tsx");
  assert.ok(dropdownSource.includes("function DropdownMenuContent({ className, sideOffset = 6,") && selectSource.includes('position = "popper", sideOffset = 6,'), "6px, as the 2D contents stand");
  assert.deepEqual([dlg.view, dlg.side, dlg.width, dlg.modal, dlg.margin], [true, "center", 440, true, { top: 24, right: 16, bottom: 24, left: 16 }], "32px in from the sides and 48px from the top and bottom");
  assert.deepEqual([sheet.view, sheet.side, sheet.width, sheet.stretch, sheet.modal, sheet.margin.right], [true, "right", 400, true, true, 8]);
  assert.deepEqual([toast.view, toast.side, toast.align, toast.width, toast.dismissible, toast.margin.left], [true, "bottom", "end", 360, false, 16]);
  assert.deepEqual([tip.dismissible, pop.dismissible, menu.dismissible, dlg.dismissible], [false, true, true, true]);
  assert.deepEqual([tip.role, pop.role, menu.role, dlg.role, sheet.role, toast.role], ["tooltip", "dialog", "menu", "dialog", "dialog", null]);

  // How each comes in.
  declares(css, ".gz-popover, .gz-menu", "animation: gz-pop var(--gz-motion-base) var(--gz-motion-ease-out);");
  declares(css, '.gz-popover[data-state="closed"], .gz-menu[data-state="closed"]', "animation: gz-fade-out var(--gz-motion-fast) ease-in forwards;");
  declares(css, ".gz-tooltip", "animation: gz-swing var(--gz-motion-slow) var(--gz-motion-ease-out);", "transform-origin: var(--radix-tooltip-content-transform-origin, top center);");
  declares(css, ".gz-dialog", "animation: gz-bounce-in var(--gz-motion-slow) var(--gz-motion-ease-out);");
  declares(css, '.gz-dialog[data-state="closed"]', "animation: gz-drop-out var(--gz-motion-base) ease-in forwards;");
  declares(css, ".gz-overlay", "animation: gz-fade-in var(--gz-motion-base) ease-out;", "background: var(--gz-overlay);");
  declares(css, '.gz-overlay[data-state="closed"]', "animation: gz-fade-out var(--gz-motion-base) ease-in forwards;");
  declares(css, '[data-sonner-toast][data-mounted="true"].gz-toast', "animation: gz-toast-in var(--gz-motion-slow) var(--gz-motion-ease-out);");
  declares(css, ".gz-sheet--right[data-state=\"closed\"]", "animation: gz-slide-r-out var(--gz-motion-base) ease-in forwards;");
});

test("under Liquid Glass the boards lose their borders, the tooltip becomes a capsule and the arrows go", () => {
  declares(glass, ".gz-dialog, .gz-sheet, .gz-popover, .gz-menu, .gz-toast", "border-width: 0;", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent);");
  declares(glass, ".gz-overlay", "background: color-mix(in srgb, var(--gz-overlay) 70%, transparent);");
  declares(glass, ".gz-tooltip", "border-width: 0; border-radius: var(--gz-radius-full);", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float);");
  declares(glass, ".gz-popover__arrow, .gz-tooltip__arrow", "opacity: 0;");
  // glass.css gives .gz-tooltip no sheen of its own: the tag keeps the background of components.css.
  assert.ok(!rule(glass, ".gz-tooltip").includes("gz-glass-sheen"));
});

test("a layer scales and turns from the edge that faces its anchor, as the Radix content's transform-origin does", () => {
  declares(css, ".gz-popover, .gz-menu", "transform-origin: var(--radix-popover-content-transform-origin, var(--radix-dropdown-menu-content-transform-origin, var(--radix-select-content-transform-origin, top)));");
  assert.deepEqual(LAYER_ORIGIN, { top: { x: 0.5, y: 0 }, bottom: { x: 0.5, y: 1 }, left: { x: 1, y: 0.5 }, right: { x: 0, y: 0.5 } });
});

test("a layer is drawn at the scale of its trigger, so a trigger that was shrunk opens a board as shrunk", () => {
  const layer = source("../src/spatial/layer.tsx");
  // Run the rule as it is written, on objects that say what a matrix would: each stands at a scale of its own.
  const written = layer.match(/function drawnScale\([^)]*\): number \{[^]*?\n\}/);
  assert.ok(written, "drawnScale is the layer's own");
  const node = (scale, children = [], userData = {}) => ({ userData, children, matrixWorld: { scale } });
  const drawnScale = new Function(
    "SCRATCH",
    written[0].replace(/: THREE\.Object3D/g, "").replace(/\): number \{/, ") {") + "; return drawnScale;",
  )({
    position: {},
    quaternion: {},
    scale: {},
    matrix: { copy: (matrix) => ({ decompose: (_position, _quaternion, scale) => Object.assign(scale, { x: matrix.scale, y: matrix.scale, z: matrix.scale }) }) },
  });
  // A trigger at its own size.
  assert.equal(drawnScale(node(1)), 1);
  // A trigger that is a control's own root (a select's, a button's by its ref), shrunk to 0.65: the board is too,
  // and the 1.03 a pressed control swells to inside its root is not read.
  assert.equal(drawnScale(node(0.65, [node(0.65 * 1.03), node(0.65)])), 0.65);
  // A trigger held in the group its layer's component made (the menu, the popover, the tooltip): that group scales
  // nothing itself, and the board takes the scale of the control it holds.
  assert.equal(drawnScale(node(1, [node(0.65)], { spatialHoldsTrigger: true })), 0.65);
  assert.equal(drawnScale(node(1, [node(0.65), node(0.8)], { spatialHoldsTrigger: true })), 0.8, "the largest of what it holds");
  // A group that holds nothing of the kind keeps its own scale.
  assert.equal(drawnScale(node(1, [node(0.65)])), 1);
  assert.ok(layer.includes("export const SPATIAL_HOLDS_TRIGGER = { spatialHoldsTrigger: true } as const;") && layer.includes("scale = Math.max(drawnScale(object), 1e-3);"), "and that is the scale the layer is placed at");
  // Every component that holds its trigger in a group of its own says so.
  for (const [file, ref] of [
    ["spatial-dropdown-menu.tsx", "triggerAnchor"],
    ["spatial-popover.tsx", "anchor"],
    ["spatial-tooltip.tsx", "control"],
    ["spatial-inventory.tsx", "control"],
  ]) {
    const component = source(`../src/spatial/components/${file}`);
    assert.ok(component.includes(`<group ref={${ref}} userData={SPATIAL_HOLDS_TRIGGER}>`), `${file} holds its trigger in a group that says so`);
  }
});

test("what an anchor shows of itself is not a layer opened from it, nor the volumes its controls are pressed by", () => {
  // A map's sheet is declared inside the map's own group, the group it is anchored to. Measured with its anchor,
  // the sheet's scrim (a plane as large as the frame) was taken for the map: read in the scene, the anchor's box
  // grew from 1.55 m by 0.92 m to 28.4 m by 15.6 m, and the sheet was pushed off the stage and hidden for good.
  const layer = source("../src/spatial/layer.tsx");
  const written = layer.match(/function measureAnchor\([^)]*\)[^{]*\{[^]*?\n\}/);
  assert.ok(written, "measureAnchor is the layer's own");
  // Run the rule as it is written, on objects that say what a mesh would: each names its box, and the anchor
  // ends with the names of the boxes it took.
  const mesh = (name, userData = {}) => ({ isMesh: true, userData, children: [], geometry: { computeBoundingBox() {}, boundingBox: { name } } });
  const group = (children, userData = {}) => ({ isMesh: false, userData, children, updateWorldMatrix() {} });
  const taken = [];
  const into = {
    makeEmpty() {
      taken.length = 0;
    },
    union(box) {
      taken.push(box.name);
      return this;
    },
    isEmpty() {
      return taken.length === 0;
    },
  };
  const measureAnchor = new Function(
    "SCRATCH",
    written[0].replace(/: THREE\.Object3D/g, "").replace(/ as THREE\.Mesh/g, "").replace(/into: THREE\.Box3\): THREE\.Box3 \| null \{/, "into) {") + "; return measureAnchor;",
  )({ own: { copy: (box) => ({ applyMatrix4: () => box }) } });
  const names = (anchor) => {
    const box = measureAnchor(anchor, into);
    return box ? taken.join(",") : null;
  };
  const map = () => group([mesh("map face", { spatialHit: true }), group([mesh("map face")]), group([mesh("Village")])]);
  assert.equal(names(map()), "map face,Village", "the face and a name of the map, and not the volume its press is felt by");
  // The sheet the map opens, declared inside the map's group as the map's component declares it: its scrim and
  // its board are not what the map shows of itself.
  const sheet = () => group([mesh("scrim")], { spatialLayer: { order: 100, solid: false } });
  assert.equal(names(group([mesh("map face"), group([mesh("sheet face")], { spatialLayer: { order: 100, solid: true } }), mesh("Village"), sheet()])), "map face,Village");
  assert.equal(names(group([map(), sheet()])), "map face,Village");
  // A row of a sheet that opens a menu of its own is still measured, and so is a board whose root is marked: the
  // mark on the anchor itself is not a reason to pass it by. Only a layer the anchor holds is.
  const marked = { spatialLayer: { order: 100, solid: true } };
  const row = () => group([mesh("row")]);
  assert.equal(names(row()), "row");
  assert.equal(names(group([row()], marked)), "row", "the anchor's own mark does not hide what it holds");
  assert.equal(names(group([row(), sheet()], marked)), "row", "and a layer the anchor holds is still passed by");
  // An anchor that holds nothing but its own layer shows nothing: its layer is out of sight, as for any anchor
  // that draws nothing.
  assert.equal(names(group([sheet()])), null);
  // The root and the board are marked as layers from the frame they are first drawn, before the frame loop has
  // marked them, so the sheet is left out of its anchor's box from its first frame and not from the second.
  assert.ok(layer.includes("const rootData = React.useMemo(() => ({ spatialLayer: scrimMark }), [scrimMark]);"), "the root's data holds the scrim's mark");
  assert.ok(layer.includes("const boardData = React.useMemo(() => ({ spatialLayer: boardMark }), [boardMark]);"), "the board's data holds the board's mark");
  assert.ok(layer.includes('matrixAutoUpdate={false} matrixWorldAutoUpdate={false} name={id} userData={rootData}>'), "the root is given its data where it is declared");
  assert.ok(layer.includes('<group ref={poseRef} userData={boardData}>'), "and the board where it is declared");
});

test("a board that grows with its content stops where its rule says, past the frame's own room", () => {
  // .gz-map[data-layout="narrow"] .gz-map__panel: max-height min(50%, 230px). Grown with its content alone, the map's
  // sheet was as tall as the frame and covered the board it was opened from.
  const layer = source("../src/spatial/layer.tsx");
  declares(css, '.gz-map[data-layout="narrow"] .gz-map__panel', "max-height: min(50%, 230px)");
  assert.ok(layer.includes("maxHeight?: number;"), "the layer takes the most it may grow");
  assert.ok(
    layer.includes("const auto = Math.min(grownRef.current ?? empty, maxHeight ?? Infinity, Math.max(0, frame.height - 2 * collisionPadding));"),
    "and grows to the least of its content, that most, and the frame's room",
  );
});

test("an anchor that cannot be placed takes its layer out of sight, and never leaves a board where it was declared", () => {
  // A board whose anchor shows nothing, or stands behind the camera, is not left standing at the origin, empty:
  // the layer hides until the anchor is back. (A menu whose radio set was taken for its trigger anchored its board
  // to an empty group, and showed a board with no row in it.)
  const layer = source("../src/spatial/layer.tsx");
  assert.ok(layer.includes("if (rootRef.current) rootRef.current.visible = false;"), "the layer hides its root");
  for (const gone of ["if (!bounds) {", "if (hidden) {"]) {
    const at = layer.indexOf(gone, layer.indexOf("const hide = () => {"));
    assert.ok(at > 0 && layer.slice(at, at + 80).match(/\{\s*hide\(\);\s*return;/), `${gone} hides the layer and places nothing`);
  }
});

test("a scrim's raycast does not ask itself: a layer declared inside its own anchor (a map's sheet) is not an endless question", () => {
  const layer = source("../src/spatial/layer.tsx");
  // veilRaycast asks the ray about its trigger and about the boards of the layers over it through one function, which
  // sets `asking`, and a scrim met while it is set answers nothing: the trigger of the map's sheet holds the sheet's own scrim.
  assert.ok(layer.includes("let asking = false;") && layer.includes("function meets(raycaster: THREE.Raycaster, object: THREE.Object3D): boolean {"), "the question is one function with a flag");
  assert.ok(/function veilRaycast[^]*?\{\s*\/\/[^\n]*\n\s*if \(asking\) return;/.test(layer), "a scrim met inside the question returns at once");
  assert.ok(layer.includes("if (trigger && meets(raycaster, trigger)) return;") && layer.includes("if (meets(raycaster, board)) return;"), "the trigger and the boards are asked through it");
  assert.ok(!layer.includes("raycaster.intersectObject(trigger, true, VEIL_HITS)") && !layer.includes("raycaster.intersectObject(board, true, VEIL_HITS)"), "nothing asks the ray about them outside it");
  assert.ok(/finally \{\s*asking = false;/.test(layer), "the flag is let go however the question ends");
});
