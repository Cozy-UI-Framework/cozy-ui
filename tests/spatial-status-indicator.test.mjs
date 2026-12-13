// The kit's status indicator (status-state.ts, status-paint.ts) held against the rules that draw it
// (.gz-status in components.css, its pill again in glass.css) and the 2D component that renders it
// (src/components/ui/status-indicator.tsx): its numbers, the lamp's shape and colour for every kind, its
// pulse and its spinner, and the painters the lamp is drawn with. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssGradient, cssOuterShadows, withVars } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { colorWithAlpha, spatialAccent } from "../src/spatial/material.ts";
import { paintStatusLamp, paintStatusRing, paintStatusSpin } from "../src/spatial/status-paint.ts";
import { STATUS, STATUS_ANIMATION, STATUS_LAMP, STATUS_LABELS, STATUS_PAINT, STATUS_RING_SIDE, statusPulse } from "../src/spatial/status-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = source("../src/styles/components.css");
const twoD = source("../src/components/ui/status-indicator.tsx");
const spatial = source("../src/spatial/components/spatial-status-indicator.tsx");
const paint = source("../src/spatial/paint.ts");
const mirror = source("../src/spatial/input.tsx");
const Kinds = ["online", "idle", "pending", "warning", "error", "offline"];

/** A canvas context that records every call made on it and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, key) => (...args) => {
        calls.push([key, ...args]);
        return key === "createRadialGradient" || key === "createLinearGradient" ? { addColorStop: (at, color) => calls.push(["stop", at, color]) } : undefined;
      },
      set: (_, key, value) => {
        calls.push([`=${String(key)}`, value]);
        return true;
      },
    },
  );
  return { ctx, calls };
}

test("the numbers are the ones .gz-status is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-status", "gap: var(--gz-space-2)", "font-size: var(--gz-font-size-sm)", "line-height: 1.25", "color: var(--gz-text)");
  for (const [kind, lamp] of [
    ["online", "var(--gz-success-bright)"],
    ["idle", "var(--gz-info)"],
    ["pending", "var(--gz-reward)"],
    ["warning", "var(--gz-reward)"],
    ["error", "var(--gz-danger)"],
    ["offline", "var(--gz-outline-soft)"],
  ]) {
    plastic.declares(`.gz-status--${kind}`, `--lamp: ${lamp}`);
  }
  plastic.declares(
    ".gz-status--pill",
    "padding: 4px var(--gz-space-3)",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-shadow-plastic), var(--gz-surface)",
    "box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-surface-wall), 0 3px 0 1.5px var(--gz-outline)",
  );
  plastic.declares(".gz-status[data-selected=\"true\"]", "box-shadow: 0 0 0 3px var(--gz-ring)");
  plastic.declares(
    ".gz-status__lamp",
    "width: 12px",
    "height: 12px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    `background: ${STATUS_PAINT.face}`,
    `box-shadow: ${STATUS_PAINT.glow}`,
  );
  plastic.declares(".gz-status--warning .gz-status__lamp", "border-radius: 3px", "rotate: 45deg");
  plastic.declares(".gz-status--error .gz-status__lamp", "border-radius: 3px");
  // A square stands upright: the error's rule turns it not at all, where the warning's is turned.
  for (const body of plastic.rulesOf(".gz-status--error .gz-status__lamp")) assert.ok(!/\brotate\s*:/.test(body), `the error's lamp is not turned: "${body}"`);
  assert.equal(plastic.declaration(".gz-status--error .gz-status__lamp", "rotate"), null);
  plastic.declares(".gz-status--offline .gz-status__lamp", "box-shadow: none", "background: var(--gz-surface-sunken)");
  plastic.declares(
    '.gz-status[data-pulse="true"] .gz-status__lamp::after',
    "inset: -4px",
    "border-radius: inherit",
    "border: 2px solid var(--lamp)",
    `animation: ${STATUS_ANIMATION.ring}`,
  );
  plastic.declares(".gz-status__spin", "width: 8px", "height: 8px", "border: 2px solid var(--gz-outline)", "border-right-color: transparent", `animation: ${STATUS_ANIMATION.spin}`);
  plastic.declares(".gz-status__label", "font-weight: 600");
  // The pill under Liquid Glass: no border, the board tint, the rim and the float.
  glass.declares(
    ".gz-status--pill",
    "border-width: 0",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)",
    "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)",
  );
  // The table keeps the rule's numbers, and nothing else.
  assert.deepEqual([STATUS.lamp, STATUS.lampRing, STATUS.squareCorner, STATUS.diamondTurn, STATUS.pulseOutset, STATUS.pulseRing, STATUS.spin, STATUS.spinRing, STATUS.pillPadY, STATUS.pillWall, STATUS.pillBand], [12, 2, 3, 45, 4, 2, 8, 2, 4, 3, 1.5]);
  assert.equal(plastic.declaration(".gz-status--pill", "padding"), `4px var(--gz-space-3)`);
  assert.equal(tokens.space["3"], 12, "the pill's sides are --gz-space-3, the theme's");
  assert.equal(tokens.space["2"], 8, "the gap between lamp and label is --gz-space-2, the theme's");
  // The pulse ring's box: the ::after is inset -4px round the lamp's padding box, and the kit sizes the lamp
  // border-box (12px with its own 2px ring inside), so it is 8px grown 4px each way: 16px, read so on the 2D page.
  plastic.declares(':where([class*="gz-"])', "box-sizing: border-box");
  plastic.declares(':where([class*="gz-"])::after', "box-sizing: border-box");
  assert.equal(STATUS_RING_SIDE, 16, "the pulse ring's box is 16px, not the lamp grown 4px each way");
});

test("every kind draws its own shape and its own colour, so states never rely on hue alone", () => {
  assert.deepEqual(
    Kinds.map((kind) => STATUS_LAMP[kind]),
    [
      { shape: "circle", accent: "success" },
      { shape: "circle", accent: "info" },
      { shape: "circle", accent: "reward" },
      { shape: "diamond", accent: "reward" },
      { shape: "square", accent: "danger" },
      { shape: "circle", accent: "offline" },
    ],
  );
  // --gz-success-bright, --gz-info, --gz-reward, --gz-danger, exactly as the classes set --lamp.
  assert.deepEqual(
    Kinds.map((kind) => (STATUS_LAMP[kind].accent === "offline" ? palette.outlineSoft : spatialAccent(palette, STATUS_LAMP[kind].accent))),
    [palette.successBright, palette.info, palette.reward, palette.reward, palette.danger, palette.outlineSoft],
  );
  // The 2D component reads its own names for the kinds; the 3D one keeps them.
  assert.ok(twoD.includes('const DEFAULT_STATUS_LABELS: Record<StatusKind, string>'), "the 2D component names its kinds");
  assert.deepEqual(STATUS_LABELS, { online: "Online", idle: "Idle", pending: "Pending", warning: "Warning", error: "Error", offline: "Offline" });
});

test("the active statuses pulse, and a pending one spins; each animation is the rule's own shorthand", () => {
  // The 2D component's shouldPulse, word for word.
  assert.ok(twoD.includes('status === "online" || status === "pending" || status === "warning" || status === "error"'), "the 2D pulse is the active kinds' own");
  assert.deepEqual(
    Kinds.map((kind) => statusPulse(kind)),
    [true, false, true, true, true, false],
  );
  assert.equal(statusPulse("idle", true), true, "the prop decides");
  assert.equal(statusPulse("online", false), false, "the prop decides");
  for (const material of ["plastic", "glass"]) {
    kitPlays(STATUS_ANIMATION.ring, { material });
    kitPlays(STATUS_ANIMATION.spin, { material });
  }
  // gz-status-ring: the ring runs out from 0.85 of itself to 1.9, fading from 0.75.
  const ring = kitPlays(STATUS_ANIMATION.ring);
  assert.equal(ring.durationMs, 1800);
  // gz-spin: one turn of the spinner, at an even pace.
  const spin = kitPlays(STATUS_ANIMATION.spin);
  assert.equal(spin.durationMs, 800);
});

test("the lamp's jewel and glow are the rule's own words, read by the kit's reader", () => {
  assert.equal(plastic.declaration(".gz-status__lamp", "background"), STATUS_PAINT.face);
  assert.equal(plastic.declaration(".gz-status__lamp", "box-shadow"), STATUS_PAINT.glow);
  // Read for a lamp colour: white through 18%, the lamp from 55%.
  const read = withVars(theme, { "--lamp": palette.reward });
  const face = cssGradient(STATUS_PAINT.face, read);
  assert.ok(face && face.shape === "radial", "the lamp's face is a radial gradient");
  assert.deepEqual(face.at.map((place) => place.percent), [35, 30], "the light stands at 35% 30%");
  assert.deepEqual(
    face.stops.map((stop) => [stop.color, stop.at.percent]),
    [["#ffffff", 0], ["#ffffff", 18], [palette.reward.toLowerCase(), 55]],
  );
  // The glow: 8px of the lamp at 65%, no offset.
  const glow = cssOuterShadows(STATUS_PAINT.glow, read);
  assert.deepEqual(glow, [{ x: 0, y: 0, blur: 8, spread: 0, color: palette.reward.toLowerCase(), alpha: 0.65 }]);
  // paint.ts's paintLamp carries the same numbers for the circle it draws.
  const lamp = paint.match(/const LAMP = \{ highlight: ([\d.]+), lit: ([\d.]+), glow: (\d+), glowAlpha: ([\d.]+) \} as const;/);
  assert.ok(lamp, "paint.ts keeps the lamp's jewel numbers");
  assert.deepEqual(lamp.slice(1).map(Number), [0.18, 0.55, 8, 0.65], "the catchlight to 18%, the lamp from 55%, the glow 8px at 65%");
});

test("a circle lamp is painted by paintLamp; an offline one is a flat disc", () => {
  // A circle: the glow, then the jewel gradient, then the ring, as paintLamp draws it.
  const round = recorder();
  paintStatusLamp(round.ctx, 3, { x: 14, y: 14 }, STATUS.lamp, "circle", {
    lamp: palette.reward,
    stops: [{ at: 0, color: "rgba(255, 255, 255, 1)" }, { at: 0.18, color: "rgba(255, 255, 255, 1)" }, { at: 0.55, color: palette.reward }],
    glow: { blur: 8, alpha: 0.65 },
    flat: null,
    ring: { width: STATUS.lampRing, colour: palette.outline },
    corner: STATUS.squareCorner,
    turn: STATUS.diamondTurn,
  });
  assert.ok(round.calls.some(([call, ...args]) => call === "arc" && args[2] === 18), "the lamp itself is a disc of 6px at 3 to a px");
  assert.ok(round.calls.some(([call, ...args]) => call === "arc" && args[2] === 42), "the glow runs 8px past it");
  assert.equal(round.calls.filter(([call]) => call === "createRadialGradient").length, 2, "the glow's gradient and the jewel's");
  assert.equal(round.calls.filter(([call]) => call === "=lineWidth").at(-1)?.[1], 6, "the ring is 2px at 3 to a px");

  // Offline: no glow, no gradient, --gz-surface-sunken in the ring's place.
  const off = recorder();
  paintStatusLamp(off.ctx, 3, { x: 14, y: 14 }, STATUS.lamp, "circle", {
    lamp: palette.outlineSoft,
    stops: null,
    glow: null,
    flat: palette.surfaceSunken,
    ring: { width: STATUS.lampRing, colour: palette.outline },
    corner: STATUS.squareCorner,
    turn: STATUS.diamondTurn,
  });
  assert.equal(off.calls.filter(([call]) => call === "createRadialGradient").length, 0, "no glow and no jewel");
  assert.deepEqual(off.calls.find(([call]) => call === "=fillStyle")?.[1], palette.surfaceSunken, "the disc is --gz-surface-sunken");
  assert.equal(off.calls.filter(([call]) => call === "=lineWidth").at(-1)?.[1], 6, "the ring still 2px");
});

test("a warning's diamond and an error's square are drawn in their own shape, glow first", () => {
  const lamp = (shape, turn) => {
    const rec = recorder();
    paintStatusLamp(rec.ctx, 2, { x: 10, y: 10 }, STATUS.lamp, shape, {
      lamp: palette.danger,
      stops: [{ at: 0, color: "rgba(255, 255, 255, 1)" }, { at: 0.18, color: "rgba(255, 255, 255, 1)" }, { at: 0.55, color: palette.danger }],
      glow: { blur: 8, alpha: 0.65 },
      flat: null,
      ring: { width: STATUS.lampRing, colour: palette.outline },
      corner: STATUS.squareCorner,
      turn,
    });
    return rec;
  };
  // The component hands the painter the diamond's turn for every shape (it has one `turn` to give); the shape
  // decides whether it is used, so an error's square stood upright the first time only in this file's own call.
  assert.ok(spatial.includes("corner: STATUS.squareCorner,") && spatial.includes("turn: STATUS.diamondTurn,"), "the lamp's painter is given the diamond's turn, whatever the shape");
  for (const shape of ["square", "diamond"]) {
    const turn = STATUS.diamondTurn;
    const rec = lamp(shape, turn);
    // The glow: drawn under the lamp, its colour the lamp at 65%, its blur 8px.
    assert.equal(rec.calls.find(([call]) => call === "=shadowColor")?.[1], colorWithAlpha(palette.danger, 0.65), "the glow is the lamp at 65%");
    assert.ok(rec.calls.some(([call, value]) => call === "=shadowBlur" && value === 16), "the glow blurs 8px at 2 to a px");
    // The square: a 3px-cornered 12px box, turned for the diamond, upright for the square.
    const rect = rec.calls.find(([call, ...args]) => call === "moveTo" && args.length === 2);
    assert.ok(rect, "the lamp is a path of its own");
    const turned = (turn * Math.PI) / 180;
    assert.deepEqual(rec.calls.filter(([call]) => call === "rotate").map(([_, value]) => value), shape === "diamond" ? [turned] : [], `${shape} is turned ${shape === "diamond" ? turn : 0} degrees about its centre`);
    // Its first corner, as the path is written before the turn: the square's top edge, 3px in from its corner.
    const [x, y] = rect.slice(1);
    const edge = (STATUS.lamp / 2) * 2;
    assert.deepEqual([x, y], [-edge + STATUS.squareCorner * 2, -edge], `${shape} is a 3px-cornered 12px box about its centre`);
    // The jewel gradient over the plain colour, the ring last.
    assert.ok(rec.calls.some(([call, ...args]) => call === "stop" && args[0] === 0.55 && args[1] === palette.danger), "the lamp colour from 55%");
    assert.deepEqual(rec.calls.filter(([call]) => call === "=lineWidth").at(-1)?.[1], 4, "the ring is 2px at 2 to a px");
    assert.equal(rec.calls.at(-1)[0], "restore", "the turn is undone");
  }
  // Nothing is guessed where the rule cannot be read: no stops, no gradient.
  const plain = recorder();
  paintStatusLamp(plain.ctx, 2, { x: 10, y: 10 }, STATUS.lamp, "square", {
    lamp: palette.danger,
    stops: null,
    glow: null,
    flat: null,
    ring: { width: STATUS.lampRing, colour: palette.outline },
    corner: STATUS.squareCorner,
    turn: 0,
  });
  assert.equal(plain.calls.filter(([call]) => call === "createRadialGradient").length, 0, "no gradient without its stops");
});

test("the pulse ring keeps the lamp's shape, and the spinner is a ring with its right quarter clear", () => {
  // The ::after box: 16px (STATUS_RING_SIDE), 2px of the lamp colour, round corners for a circle.
  const round = recorder();
  paintStatusRing(round.ctx, 3, { x: STATUS_RING_SIDE / 2, y: STATUS_RING_SIDE / 2 }, STATUS_RING_SIDE, "circle", { width: STATUS.pulseRing, colour: palette.reward }, STATUS.squareCorner, STATUS.diamondTurn);
  const ringArc = round.calls.find(([call]) => call === "arc");
  assert.deepEqual(ringArc.slice(1, 4), [24, 24, 21], "a ring 16px wide at 3 to a px, stroked a half-width inside its box");
  assert.deepEqual([round.calls.find(([call]) => call === "=lineWidth")?.[1], round.calls.find(([call]) => call === "=strokeStyle")?.[1]], [6, palette.reward]);

  // A warning's pulse ring is its diamond, turned with it; an error's is its square. Both lie whole on their
  // plane: a border's centreline is half its width inside its box's edge (stroked on the edge, half of it was
  // cut off), its corner that much less round than the box's own.
  for (const shape of ["square", "diamond"]) {
    const rec = recorder();
    const k = 2;
    paintStatusRing(rec.ctx, k, { x: STATUS_RING_SIDE / 2, y: STATUS_RING_SIDE / 2 }, STATUS_RING_SIDE, shape, { width: STATUS.pulseRing, colour: palette.danger }, STATUS.squareCorner, STATUS.diamondTurn);
    assert.deepEqual(rec.calls.filter(([call]) => call === "rotate").map(([_, value]) => value), shape === "diamond" ? [(STATUS.diamondTurn * Math.PI) / 180] : []);
    assert.equal(rec.calls.filter(([call]) => call === "arc").length, 0, `${shape} draws no circle`);
    // The path as it is written before the turn: along the box's top, a half-width in.
    const start = rec.calls.find(([call, ...args]) => call === "moveTo").slice(1);
    const half = (STATUS_RING_SIDE / 2) * k;
    const inset = (STATUS.pulseRing / 2) * k;
    assert.deepEqual(start, [-half + inset + (STATUS.squareCorner - STATUS.pulseRing / 2) * k, -half + inset], `${shape}'s ring lies a half-width inside its box, its corner that much less round`);
    assert.equal(rec.calls.find(([call]) => call === "=lineWidth")?.[1], STATUS.pulseRing * k, "the ring is 2px");
  }

  // .gz-status__spin: 8px, 2px, the arc from half past three round to quarter past eleven.
  const spin = recorder();
  paintStatusSpin(spin.ctx, 2, STATUS.spin, STATUS.spinRing, palette.outline);
  const arc = spin.calls.find(([call]) => call === "arc");
  assert.deepEqual(arc.slice(1, 4), [8, 8, 6], "the ring's centreline 3px from the centre, at 2 to a px");
  const deg = (rad) => (rad * 180) / Math.PI;
  assert.equal(Math.round(deg(arc[4]) * 100) / 100, -45, "the clear quarter starts at half past three");
  assert.equal(Math.round(deg(arc[5]) * 100) / 100, 225, "and the ring runs round to quarter past eleven");
  assert.deepEqual([spin.calls.find(([call]) => call === "=lineWidth")?.[1], spin.calls.find(([call]) => call === "=strokeStyle")?.[1], spin.calls.find(([call]) => call === "=lineCap")?.[1]], [4, palette.outline, "round"]);
});

test("the component assembles the rule and decides no look of its own", () => {
  // The rule's words are kept once, in the state module, and read by the kit's reader.
  assert.ok(spatial.includes("cssGradient(STATUS_PAINT.face, withLamp)"), "the jewel gradient is the lamp's own background");
  assert.ok(spatial.includes("cssOuterShadows(STATUS_PAINT.glow, withLamp)"), "the glow is the lamp's own box-shadow");
  assert.ok(spatial.includes('withVars(read, { "--lamp": lampColour })'), "--lamp is given the rule as the class sets it");
  // The pill is the surface of the kit, on the wall and band its box-shadow names.
  assert.ok(spatial.includes("STATUS.pillWall"), "the pill stands on its 3px wall");
  assert.ok(spatial.includes("STATUS.pillBand"), "the wall stands in a 1.5px outline band");
  assert.ok(spatial.includes('variant === "pill" ? "plastic" : "none"'), "the bare row and the dot carry nothing of their own");
  // The lamp plane is one glow wider each way, so the glow and the ring reach past the row.
  assert.ok(spatial.includes("STATUS.lamp + 2 * (glow?.blur ?? 0)"), "the lamp's plane holds its glow");
  assert.ok(spatial.includes("const ringSide = STATUS_RING_SIDE;"), "the ring's plane is the ::after's own box");
  // Each animation is the rule's own shorthand.
  assert.ok(spatial.includes("useKitAnimation(STATUS_ANIMATION.ring)") && spatial.includes("useKitAnimation(STATUS_ANIMATION.spin)"), "the pulse and the spin are the rule's shorthands");
  assert.ok(spatial.includes('label ?? STATUS_LABELS[status]'), "an unnamed status reads its own name");
});

test("to assistive technology the lamp is a status: read, not worked", () => {
  for (const line of ['kind: "status";', 'role="status"', "aria-label={m.dot ? m.label : undefined}"]) {
    assert.ok(mirror.includes(line), `the mirror no longer says "${line}"`);
  }
  const node = mirror.slice(mirror.indexOf('if (m.kind === "status") {'), mirror.indexOf('if (m.kind !== "panel") return null;'));
  assert.ok(!node.includes("tabIndex") && !node.includes("onKeyDown"), "nothing focuses the status or changes it by key");
  assert.ok(spatial.includes('kind: "status", label: text, dot: variant === "dot"'), "the indicator registers itself with its name");
  // The page says where the lamp stands among the pages of its section, as the 2D one does.
  const entry = source("../src/docs/entries/spatial-status-indicator.ts");
  assert.ok(entry.includes('section: "Simulation & controls"'), "the status indicator is a control page, as in the 2D sidebar");
});
