// The kit's own words, read (css.ts) and painted (gradient.ts): a colour, a length, a box-shadow and a background
// as components.css and glass.css write them, with nothing retyped; the stroke and the shadows a rule gives its
// letters; and, held against those stylesheets, that every box-shadow, background, text-shadow and text stroke of
// the kit reads once its rule's own properties are given.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cssAmount,
  cssBackground,
  cssColor,
  cssColorString,
  cssColorText,
  cssGradient,
  cssInsetShadows,
  cssOuterShadows,
  cssPx,
  cssReadFrom,
  cssShadows,
  cssTextShadows,
  cssTextStroke,
  withContainer,
  withScheme,
  withVars,
} from "../src/spatial/css.ts";
import { paintBackground, paintGradient } from "../src/spatial/gradient.ts";
import { mixHexColors } from "../src/spatial/material.ts";
import { ACCORDION_TRIGGER } from "../src/spatial/accordion-state.ts";
import { CHARACTER_ATTR_GLASS, CHARACTER_BOARD } from "../src/spatial/character-state.ts";
import { INVENTORY_SLOT } from "../src/spatial/inventory-state.ts";
import { TCARD_PANEL_GLASS, TCARD_UNOWNED_GLASS } from "../src/spatial/item-card-state.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const near = (actual, expected, what, eps = 1e-9) => assert.ok(Math.abs(actual - expected) <= eps, `${what}: ${actual} is not ${expected}`);
const place = (px = 0, percent = 0, scalar = 0, deg = 0) => ({ px, percent, scalar, deg });
/** A shadow as [x, y, blur, spread, colour, alpha], to compare a list of them at a glance. */
const listed = (shadows) => shadows.map((one) => [one.x, one.y, one.blur, one.spread, one.color, Number(one.alpha.toFixed(3))]);
/** A canvas context that records what it is asked to draw and gives gradients that record their stops. */
function recorder({ conic = false } = {}) {
  const calls = [];
  const gradient = (kind, args) => {
    const made = { kind, args, stops: [] };
    made.addColorStop = (at, color) => made.stops.push([Number(at.toFixed(6)), color]);
    calls.push(made);
    return made;
  };
  const ctx = {
    calls,
    createLinearGradient: (...args) => gradient("linear", args),
    createRadialGradient: (...args) => gradient("radial", args),
    createConicGradient: conic ? (...args) => gradient("conic", args) : undefined,
    set fillStyle(value) {
      calls.push(["style", value]);
    },
    fillRect: (...args) => calls.push(["fillRect", ...args]),
    save: () => calls.push(["save"]),
    restore: () => calls.push(["restore"]),
    beginPath: () => calls.push(["beginPath"]),
    moveTo: (...args) => calls.push(["moveTo", ...args]),
    lineTo: (...args) => calls.push(["lineTo", ...args]),
    closePath: () => calls.push(["closePath"]),
    fill: () => calls.push(["fill"]),
    rect: (...args) => calls.push(["rect", ...args]),
    clip: () => calls.push(["clip"]),
    translate: (...args) => calls.push(["translate", ...args]),
    scale: (...args) => calls.push(["scale", ...args]),
  };
  return { ctx, calls, made: () => calls.find((call) => call?.kind) };
}

/** What glass.css says of a custom property where it first says it: the Liquid Glass value, before its reduced-transparency override. */
const defines = (name) => {
  for (const [, one, value] of glass.text.replace(/\/\*[^]*?\*\//g, " ").matchAll(/(--[\w-]+)\s*:\s*([^;}]+)[;}]/g)) if (one === name) return value.trim();
  return null;
};

test("a colour of the kit is read however it is written, and what cannot be read is null", () => {
  const read = theme;
  // Hex, short and long, with and without alpha; rgb() in both of its syntaxes; transparent.
  assert.deepEqual([cssColor("#fff", read), cssColor("#fff8", read), cssColor("#2a1c12", read)], [[255, 255, 255, 1], [255, 255, 255, 8 / 15], [42, 28, 18, 1]]);
  assert.deepEqual([cssColor("rgb(255 255 255 / 0.55)", read), cssColor("rgba(0, 0, 0, 0.12)", read), cssColor("transparent", read)], [[255, 255, 255, 0.55], [0, 0, 0, 0.12], [0, 0, 0, 0]]);
  // A palette role; a custom property with its fallback; one that names nothing.
  assert.deepEqual([cssColor("var(--gz-reward)", read), cssColor("var(--rarity, var(--gz-danger))", read), cssColor("var(--nothing, #010203)", read)], [[226, 169, 58, 1], [158, 58, 44, 1], [1, 2, 3, 1]]);
  assert.equal(cssColor("var(--rarity)", read), null, "nothing in the theme defines --rarity");
  // A channel, or the alpha, written through a custom property (.gz-glass-sheen).
  assert.deepEqual(cssColor("rgb(255 255 255 / var(--gz-glass-sheen-alpha))", read), [255, 255, 255, 0.32]);
  // What the kit's painters do not take.
  for (const unreadable of ["currentColor", "color-mix(in oklch, #fff, #000)", "oklch(50% 0.1 200)", "", "rgb(1 2)", "var(--a) var(--b)"]) {
    assert.equal(cssColor(unreadable, read), null, `"${unreadable}" is not read`);
  }
  // As the painters take it.
  assert.deepEqual([cssColorText("#fff", read), cssColorText("#fff8", read), cssColorText("transparent", read)], ["#ffffff", "rgba(255, 255, 255, 0.533)", "rgba(0, 0, 0, 0)"]);
  assert.equal(cssColorString([300, -5, 12.4, 2]), "#ff000c", "a channel is held to its range, and a solid colour is written in hex");
});

test("light-dark() is read as the scheme in effect picks it: the glass fill is white in light and near black in dark", () => {
  // glass.css keeps --gz-glass-fill in light-dark(), and a computed style hands it on as written: three pages went
  // blank on it on 2026-12-11, each time their first paint asked for the fill.
  const fill = defines("--gz-glass-fill");
  assert.match(fill, /^light-dark\(/);
  const at = (scheme) => withScheme(withVars(theme, { "--gz-glass-fill": fill }), scheme);
  assert.deepEqual([cssColor("var(--gz-glass-fill)", at("light")), cssColor("var(--gz-glass-fill)", at("dark"))], [[255, 255, 255, tokens.glass.fillAlpha], [12, 10, 20, tokens.glass.fillAlphaDark]]);
  // Without a scheme its light colour is read; what is not two colours is not read.
  assert.deepEqual([cssColorText("light-dark(#fff, #000)", theme), cssColor("light-dark(#fff)", theme)], ["#ffffff", null]);
  // A rule that paints with the fill reads whole (.gz-accordion__trigger:hover and .gz-tcard[data-unowned] .gz-tcard__front under Liquid Glass).
  assert.ok(cssBackground("var(--gz-glass-fill)", at("light")));
  assert.ok(cssBackground(TCARD_UNOWNED_GLASS.background, at("light")));
});

test("color-mix() is made as CSS makes it: its weights, what is left of them, and a colour at no weight", () => {
  // .gz-card's rim light: the top of a surface with a share of white in it, and it stays solid.
  assert.equal(cssColorText("color-mix(in srgb, var(--gz-surface-top) 88%, #fff)", theme), mixHexColors(palette.surfaceTop, "#ffffff", 0.88));
  // A share of a colour is that colour at a share of how solid it is: --gz-contact is 38% solid, so 55% of it is 20.9%.
  near(cssColor("color-mix(in srgb, var(--gz-contact) 55%, transparent)", theme)[3], 0.38 * 0.55, "the contact colour at 55%");
  // A weight left out weighs what is left of the whole, and with none written they weigh alike.
  const half = cssColor("color-mix(in srgb, var(--gz-primary) 50%, #000)", theme);
  assert.deepEqual(
    ["color-mix(in srgb, var(--gz-primary) , #000)", "color-mix(in srgb, var(--gz-primary), #000)", "color-mix(in srgb, #000 50%, var(--gz-primary))"].map((text) => cssColor(text, theme)),
    [half, half, half],
  );
  // Weights that do not come to a whole: what they come to is how solid the mix is.
  near(cssColor("color-mix(in srgb, var(--gz-primary) 30%, #000 30%)", theme)[3], 0.6, "30% and 30% is 60% solid");
  near(cssColor("color-mix(in srgb, var(--gz-primary) 70%, #000 70%)", theme)[3], 1, "70% and 70% is scaled back to a whole");
  // Mixed with nothing at all, nothing is left of it (.gz-slot's glow over a piece that has no rarity).
  assert.deepEqual(cssColor("color-mix(in srgb, var(--rarity, transparent) 22%, transparent)", theme), [0, 0, 0, 0]);
  // A weight through a custom property (glass.css keeps the surface at var(--gz-glass-board)), and a mix inside a mix.
  near(cssColor("color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)", theme)[3], tokens.glass.board, "kept at --gz-glass-board");
  const checkbox = cssColor("color-mix(in srgb, color-mix(in srgb, var(--gz-success) var(--gz-glass-deepen), var(--gz-text)) var(--gz-glass-tint), transparent)", theme);
  near(checkbox[3], tokens.glass.tint, "a checkbox checked under glass is kept at --gz-glass-tint");
  // Another colour space is not read, and neither is a colour it cannot find.
  assert.equal(cssColor("color-mix(in srgb, var(--nothing) 20%, #fff)", theme), null);
  assert.equal(cssColor("color-mix(in oklch, #fff, #000)", theme), null);
});

test("the theme is read by the names the rules give its properties, and a rule's own properties stand before it", () => {
  const read = cssReadFrom(palette, tokens, { "--rarity": "#010203" }, (name) => (name === "--gz-rarity-epic" ? "#8e5bd0" : undefined), 320);
  // A palette role, a rule's own property, what the stylesheet says of another, and nothing.
  assert.deepEqual([read("--gz-outline"), read("--rarity"), read("--gz-rarity-epic"), read("--nothing")], [palette.outline, "#010203", "#8e5bd0", undefined]);
  // A token is written back as its rule wrote it: a length, a duration, a percentage (kept in the tokens as a share), an easing, and what a shadow token holds.
  assert.equal(read("--gz-space-2"), `${tokens.space["2"]}px`);
  assert.equal(read("--gz-motion-fast"), `${tokens.motion.fast}ms`);
  assert.equal(read("--gz-glass-sheen-fade"), `${tokens.glass.sheenFade * 100}%`);
  assert.equal(read("--gz-motion-ease-bounce"), `cubic-bezier(${tokens.motion.easeBounce.join(", ")})`);
  assert.ok(read("--gz-shadow-well").startsWith("inset "), "the well is a box-shadow");
  assert.equal(theme("--gz-glass-rim"), undefined, "what glass.css defines on its own is not a token: the stylesheet is asked for it");
  // One cqw is a hundredth of the container.
  near(read.cqw, 320, "a container 320 design px wide");
  assert.deepEqual([cssPx("1.2cqw", read), cssPx("1.2cqw", theme)], [3.84, null]);
  // withVars and withContainer keep what the theme reads.
  const inside = withContainer(withVars(theme, { "--lift": "8px" }), 250);
  assert.deepEqual([inside("--lift"), inside("--gz-outline"), cssPx("calc(var(--lift) + 4px)", inside), cssPx("2cqw", inside)], ["8px", palette.outline, 12, 5]);
});

test("a length is read as CSS writes it: px, a bare 0, cqw, and calc() over lengths, numbers and properties", () => {
  assert.deepEqual(["8px", "-1.5px", "0", "1.2cqw", "50%", "3", "1em"].map((text) => cssPx(text, theme)), [8, -1.5, 0, null, null, null, null]);
  const read = withContainer(withVars(theme, { "--lift": "8px" }), 400);
  // .gz-button's shadows are thrown from as high as the block stands; its edge is 1px shorter than that.
  assert.deepEqual(
    ["calc(var(--lift) + 4px)", "calc(var(--lift) - 1px)", "calc(var(--gz-depth-lift) + 10px)", "calc(4px + 2px)", "calc((8px - 2px) / -2)", "calc(1px * -3)", "calc(8px / 2)", "calc(2 * (3px + 1px))", "-4px", "calc(var(--lift) + 12px)"].map((text) => cssPx(text, read)),
    [12, 7, tokens.depth.lift + 10, 6, -3, -3, 4, 8, -4, 20],
  );
  // A share and px together (.gz-map__chips' mask), a share alone, and degrees for a stop that goes round.
  assert.deepEqual([cssAmount("calc(100% - 24px)", read), cssAmount("55%", read), cssAmount("9deg", read)], [place(-24, 100), place(0, 55), place(0, 0, 0, 9)]);
  // What cannot be read: a property nothing defines, another unit, a value left over.
  for (const unreadable of ["calc(var(--nothing) + 4px)", "calc(1px + 1em)", "calc(8px 2px)", "calc(8px / 0)", "calc(", "var(--nothing)", "8px 4px", "calc(8px) 4px"]) {
    assert.equal(cssAmount(unreadable, read), null, `"${unreadable}" is not read`);
  }
});

test("a box-shadow is read whole: its lengths, and the colours in color-mix() that the token reader skips", () => {
  // The card: three inside (a rim light mixed with white, two shades), and its wall, its outline and two contact shadows outside.
  const card = cssShadows(plastic.declaration(".gz-card", "box-shadow"), theme);
  const lift = tokens.depth.lift;
  assert.deepEqual(listed(card), [
    [0, 3, 0, 0, mixHexColors(palette.surfaceTop, "#ffffff", 0.88), 1],
    [0, 8, 14, -8, "#ffffff", 0.24],
    [0, -6, 0, 0, "#000000", 0.06],
    [0, lift, 0, 0, palette.surfaceWall.toLowerCase(), 1],
    [0, lift, 0, tokens.border.thick, palette.outline.toLowerCase(), 1],
    [0, lift + 12, 24, -8, "#3b2618", 0.38],
    [0, 4, 10, -4, "#3b2618", 0.209],
  ]);
  assert.deepEqual([cssInsetShadows(plastic.declaration(".gz-card", "box-shadow"), theme)?.length, cssOuterShadows(plastic.declaration(".gz-card", "box-shadow"), theme)?.length], [3, 4]);
  // A token that holds several entries, first in a list (.gz-button): the list is split again after it is read,
  // and the rule's own properties (--lift, --wall, --glow) are given to it.
  const button = withVars(theme, { "--lift": `${lift}px`, "--wall": palette.surfaceWall, "--glow": "transparent" });
  const rule = plastic.declaration(".gz-button", "box-shadow");
  assert.ok(rule.startsWith("var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 var(--lift) 0 var(--wall)"), ".gz-button's shadow is a list that begins with two tokens");
  assert.deepEqual(listed(cssInsetShadows(rule, button)), [
    [0, 2, 0, 0, "#ffffff", 0.65],
    [0, 6, 10, -4, "#ffffff", 0.24],
    [0, -4, 0, 0, "#000000", 0.18],
    [0, -10, 12, -8, "#000000", 0.14],
  ]);
  assert.deepEqual(listed(cssOuterShadows(rule, button)), [
    [0, lift, 0, 0, palette.surfaceWall.toLowerCase(), 1],
    [0, lift - 1, 0, tokens.border.thick, palette.outline.toLowerCase(), 1],
    [0, lift + 9, 18, -6, "#3b2618", 0.38],
    [0, lift + 4, 10, -4, "#000000", 0],
  ]);
  // The well alone (.gz-slider__track, .gz-progress), and a field's wall and outline (.gz-input).
  assert.deepEqual(listed(cssInsetShadows("var(--gz-shadow-well)", theme)), [
    [0, 3, 0, 0, "#000000", 0.16],
    [0, 8, 14, -4, "#000000", 0.15],
    [0, -1, 0, 0, "#ffffff", 0.28],
  ]);
  assert.deepEqual(listed(cssOuterShadows("var(--gz-shadow-well), 0 1px 0 var(--gz-surface-wall), 0 0 0 var(--gz-border-thick) var(--gz-outline)", theme)), [
    [0, 1, 0, 0, palette.surfaceWall.toLowerCase(), 1],
    [0, 0, 0, tokens.border.thick, palette.outline.toLowerCase(), 1],
  ]);
  // In cqw (.gz-tcard__front, in a card 240 design px wide); nothing at all; and an entry that cannot be read.
  const inCard = withContainer(theme, 240);
  assert.deepEqual(listed(cssShadows("inset 0 0 0 1.2cqw var(--rarity, transparent), 0 3cqw 0 var(--gz-outline)", inCard)), [
    [0, 0, 0, 2.88, "#000000", 0],
    [0, 7.2, 0, 0, palette.outline.toLowerCase(), 1],
  ]);
  assert.deepEqual(cssShadows("none", theme), []);
  for (const unreadable of ["0 2px 0 currentColor", "0 2px 0 1em #fff", "0 2px 0", "0 2px 0 var(--nothing)"]) {
    assert.equal(cssShadows(unreadable, theme), null, `"${unreadable}" is not read, and no entry of it is dropped in silence`);
  }
});

test("gradients are read as their rules write them, and a background layer by layer", () => {
  const card = cssGradient(plastic.declaration(".gz-card", "background"), theme);
  assert.deepEqual([card.shape, card.repeating, card.angle, card.stops.map((stop) => stop.color), card.stops.map((stop) => stop.at.percent)], [
    "linear",
    false,
    180,
    [palette.surfaceTop.toLowerCase(), palette.surface.toLowerCase(), palette.surfaceBottom.toLowerCase()],
    [0, 38, 100],
  ]);
  // Where a stop is left out (.gz-popover), it is placed as CSS places it: the first at the start, the last at the end.
  assert.deepEqual(cssGradient(plastic.declaration(".gz-popover", "background"), theme).stops.map((stop) => stop.at), [null, place(0, 50), null]);
  // A circle about its centre (.gz-switch__thumb), and an ellipse so wide and so tall (.gz-tcard__front).
  const thumb = cssGradient(plastic.declaration(".gz-switch__thumb", "background"), theme);
  assert.deepEqual([thumb.shape, thumb.circle, thumb.radii, thumb.at.map((at) => at.percent), thumb.stops.map((stop) => stop.at.percent)], ["radial", true, null, [35, 28], [0, 18, 42, 100]]);
  assert.deepEqual(cssGradient("radial-gradient(120% 60% at 20% 0%, rgb(255 255 255 / 0.55), transparent 60%)", theme).radii, [place(0, 120), place(0, 60)]);
  // A repeating one, with a colour that holds from one place to another (.gz-progress__fill's stripes).
  const stripes = cssGradient("repeating-linear-gradient(-45deg, transparent 0 8px, rgb(255 255 255 / 0.18) 8px 16px)", theme);
  assert.deepEqual([stripes.shape, stripes.repeating, stripes.angle, stripes.stops.map((stop) => stop.at.px), stripes.stops.map((stop) => stop.color)], [
    "linear",
    true,
    -45,
    [0, 8, 8, 16],
    ["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)", "rgba(255, 255, 255, 0.18)", "rgba(255, 255, 255, 0.18)"],
  ]);
  // One that turns (.gz-reward__rays), and a token that holds a gradient (the satin dome over a button's face).
  const rays = cssGradient(plastic.declaration(".gz-reward__rays", "background"), theme);
  assert.deepEqual([rays.shape, rays.repeating, rays.from, rays.at.map((at) => at.percent), rays.stops.map((stop) => stop.at.deg)], ["conic", true, 0, [50, 50], [0, 9, 9, 24]]);
  assert.equal(cssGradient("var(--gz-shadow-plastic)", theme)?.stops.length, 4);
  assert.equal(cssGradient("var(--gz-nothing)", theme), null);
  // Where the gradient runs to, in words: straight up is 0, and the clock goes round from there.
  assert.deepEqual(["to top", "to right", "to bottom", "to left", "to top left"].map((to) => cssGradient(`linear-gradient(${to}, #fff, #000)`, theme).angle), [0, 90, 180, 270, 315]);
  for (const unreadable of ["linear-gradient(#fff)", "linear-gradient(180deg, currentColor, #000)", "radial-gradient(ellipse farthest-side at 10% 10% 20%, #fff, #000)", "linear-gradient(1turn, #fff, #000)"]) {
    assert.equal(cssGradient(unreadable, theme), null, `"${unreadable}" is not read`);
  }
  // A background: its layers in the order of the rule, the first on top (.gz-slot: a glow over a sunken surface).
  const slot = cssBackground(plastic.declaration(".gz-slot", "background"), theme);
  assert.deepEqual([slot.length, slot[0].gradient?.shape, slot[0].color, slot[1].gradient, slot[1].color], [2, "radial", null, null, palette.surfaceSunken.toLowerCase()]);
  // An image larger than its box, where the rule puts it and how large (.gz-skeleton's sheen, three times as wide).
  const skeleton = cssBackground(plastic.declaration(".gz-skeleton", "background"), theme);
  assert.deepEqual([skeleton[0].at.map((at) => at.percent), skeleton[0].size.map((at) => at.percent), skeleton[0].repeat, skeleton[1].color], [[0, 0], [300, 100], true, palette.surfaceSunken.toLowerCase()]);
  // A token that holds a gradient, and a rule's own property (.gz-button: the satin dome over the face).
  const button = cssBackground("var(--gz-shadow-plastic), var(--face)", withVars(theme, { "--face": palette.success }));
  assert.deepEqual(button.map((layer) => layer.color ?? layer.gradient?.shape), ["linear", palette.success.toLowerCase()]);
  assert.equal(cssBackground("var(--face)", theme), null, "nothing in the theme defines --face");
  assert.deepEqual(cssBackground("none", theme), []);
});

test("a gradient is filled in the way the browser fills it: along its line, about its centre, round its centre", () => {
  const box = { x: 10, y: 20, w: 100, h: 50 };
  // Top to bottom: the line is as tall as the box, and the first stop is at the top of it.
  const down = recorder();
  paintGradient(down.ctx, "linear-gradient(180deg, #fff 0%, #000 50%, #f00 100%)", theme, box);
  assert.equal(down.made().kind, "linear");
  // The line runs from the top of the box to its bottom (the sine of 180 degrees leaves a trace in the last bit).
  [60, 20, 60, 70].forEach((n, i) => near(down.made().args[i], n, "the end of the line"));
  assert.deepEqual([down.made().stops, down.calls.at(-1)], [[[0, "#ffffff"], [0.5, "#000000"], [1, "#ff0000"]], ["fillRect", 10, 20, 100, 50]]);
  // At 90deg the line is as wide as the box; a stop in px is placed by the scale of the canvas, and the last stop is left where it stands.
  const scaled = recorder();
  paintGradient(scaled.ctx, "linear-gradient(90deg, #fff 0 10px, transparent 40px)", theme, { x: 0, y: 0, w: 100, h: 10 }, 2);
  // A run that fades out is cut where a canvas would take it through grey, so it has stops of its own between the two.
  const fading = scaled.made().stops.map(([share]) => share);
  assert.deepEqual([scaled.made().args.map((n) => Number(n.toFixed(9))), [fading[0], fading[1], fading.at(-1)], fading.every((share, i) => i === 0 || share > fading[i - 1])], [[0, 5, 100, 5], [0, 0.2, 0.8], true]);
  // A repeating one lays whole rounds, from where its first stop stands (.gz-progress__fill's stripes: a round is 16px).
  const stripe = recorder();
  paintGradient(stripe.ctx, "repeating-linear-gradient(-45deg, transparent 0 8px, rgb(255 255 255 / 0.18) 8px 16px)", theme, { x: 0, y: 0, w: 32, h: 32 });
  const made = stripe.made();
  near(Math.hypot(made.args[2] - made.args[0], made.args[3] - made.args[1]), 48, "three rounds of 16px cover a line 45.25 long");
  const at = made.stops.map(([share]) => share);
  assert.equal(at[0], 0, "the first stop is where the gradient starts");
  for (const share of [1 / 6, 1 / 3, 1 / 2, 2 / 3, 5 / 6]) assert.ok(at.some((one) => Math.abs(one - share) < 1e-6), `a stop at ${share}`);
  // A circle about its centre, to the farthest corner (.gz-switch__thumb: 24px, its light at 35% 28%).
  const jewel = recorder();
  paintGradient(jewel.ctx, plastic.declaration(".gz-switch__thumb", "background"), theme, { x: 0, y: 0, w: 24, h: 24 });
  jewel.made().args.forEach((n, i) => near(n, [8.4, 6.72, 0, 8.4, 6.72, 23.28][i], "the circle about its light, to the farthest corner"));
  assert.deepEqual(jewel.made().stops.map(([at]) => at), [0, 0.18, 0.42, 1]);
  // An ellipse is a circle with the box stretched back to how tall it is (.gz-tcard__front's light).
  const wide = recorder();
  paintGradient(wide.ctx, "radial-gradient(120% 60% at 20% 0%, rgb(255 255 255 / 0.55), transparent 60%)", theme, box);
  assert.deepEqual([wide.made().args.map((n) => Number(n.toFixed(9))), wide.calls.find((call) => call[0] === "scale"), wide.calls.at(-1)], [[30, 20, 0, 30, 20, 120], ["scale", 1, 0.25], ["restore"]]);
  // One that turns starts from straight up (.gz-reward__rays), and lays whole rounds round the turn.
  const rays = recorder({ conic: true });
  paintGradient(rays.ctx, plastic.declaration(".gz-reward__rays", "background"), theme, box);
  assert.deepEqual([rays.made().kind, rays.made().args.map((n) => Number(n.toFixed(9))), rays.made().stops.length >= 15 * 4, rays.made().stops.at(-1)[0]], ["conic", [Number((-Math.PI / 2).toFixed(9)), 60, 45], true, 1]);
  // Where the canvas has no conic gradient of its own, the turn is filled a thin slice at a time.
  const wedges = recorder();
  paintGradient(wedges.ctx, "conic-gradient(#fff, #000 180deg)", theme, box);
  const fills = wedges.calls.filter((call) => call[0] === "style").map((call) => call[1]);
  assert.deepEqual([fills.length, fills[0], fills[360], fills.at(-1)], [720, "rgba(255, 255, 255, 1)", "rgba(0, 0, 0, 1)", "rgba(0, 0, 0, 1)"]);
  // A box with no size is left alone.
  const nothing = recorder();
  paintGradient(nothing.ctx, "linear-gradient(#fff, #000)", theme, { x: 0, y: 0, w: 0, h: 10 });
  assert.deepEqual(nothing.calls, []);
  // What cannot be read throws, as paintBackground does.
  const unreadable = recorder();
  assert.throws(() => paintGradient(unreadable.ctx, "var(--face)", theme, box), /Goozz Spatial: "var\(--face\)" cannot be read as a gradient/);
  assert.deepEqual(unreadable.calls, []);
});

test("a rule's background paints through paintGradient as it does through paintBackground, so no page goes blank under the other material", () => {
  const box = { x: 0, y: 0, w: 120, h: 60 };
  const paints = (rec) => rec.calls.filter((call) => call[0] === "style").map((call) => (typeof call[1] === "string" ? call[1] : call[1].kind));
  // What glass.css defines for itself (the sheen, the board, the fill), read from its own words as the sweep below reads them.
  const own = {};
  for (const [, name, value] of glass.text.replace(/\/\*[^]*?\*\//g, " ").matchAll(/(--[\w-]+)\s*:\s*([^;}]+)[;}]/g)) if (!own[name]) own[name] = value.trim();
  const reads = withScheme(withVars(cssReadFrom(palette, tokens, own), { "--rarity": palette.reward }), "light");
  // The backgrounds that blanked four pages on 2026-12-11, each handed to the painter of one gradient: two layers
  // in plastic (.gz-accordion__trigger, .gz-slot), the frost of a sheen over a board under Liquid Glass (.gz-tcard's
  // panels), and a plain colour under Liquid Glass where the rule gives a gradient in plastic (.gz-character__attr).
  for (const text of [ACCORDION_TRIGGER.background, ACCORDION_TRIGGER.hover, INVENTORY_SLOT.background, TCARD_PANEL_GLASS.background, TCARD_UNOWNED_GLASS.background, CHARACTER_ATTR_GLASS.background]) {
    const through = recorder();
    const ground = recorder();
    paintGradient(through.ctx, text, reads, box);
    paintBackground(ground.ctx, text, reads, box);
    assert.ok(paints(through).length > 0, `"${text}" paints something`);
    assert.deepEqual(paints(through), paints(ground), `"${text}" paints the same through either painter`);
  }
  // What is one gradient is still painted as the one gradient it is (.gz-character in plastic).
  const one = recorder();
  paintGradient(one.ctx, CHARACTER_BOARD.background, theme, box);
  assert.deepEqual([one.made().kind, paints(one)], ["linear", ["linear"]]);
});

test("a background is painted layer by layer, the last of the rule first, and a layer that cannot be read is named", () => {
  const box = { x: 0, y: 0, w: 120, h: 60 };
  // .gz-slot: the glow lies over the sunken surface, so the surface is painted first.
  const slot = recorder();
  paintBackground(slot.ctx, plastic.declaration(".gz-slot", "background"), theme, box);
  const paints = slot.calls.filter((call) => call[0] === "style").map((call) => (typeof call[1] === "string" ? call[1] : call[1].kind));
  assert.deepEqual(paints, [palette.surfaceSunken.toLowerCase(), "radial"]);
  // .gz-skeleton's sheen is three times as wide as its box and is not repeated: it is clipped to the box.
  const skeleton = recorder();
  paintBackground(skeleton.ctx, plastic.declaration(".gz-skeleton", "background"), theme, box);
  assert.deepEqual(skeleton.calls.filter((call) => ["rect", "clip", "restore"].includes(call[0])), [["rect", 0, 0, 120, 60], ["clip"], ["restore"]]);
  // What cannot be read throws, and nothing is painted.
  const lost = recorder();
  assert.throws(() => paintBackground(lost.ctx, "var(--face)", theme, box), /Goozz Spatial: "var\(--face\)" cannot be read as a background/);
  assert.deepEqual(lost.calls, []);
});

/** The custom properties a rule sets on its own element, which the theme cannot know and a component gives through withVars. */
const RULE_OWN = [
  "--gz-scene-x", "--gz-scene-y", "--gz-scene-glow", "--gz-scene-fill",
  "--gz-gauge-tone",
  "--gz-map-cloud",
  "--gz-map-halo",
  "--gz-map-water",
  "--edge",
  "--element",
  "--face",
  "--fill",
  "--frame",
  "--glow",
  "--gauge-tone",
  "--kc",
  "--k",
  "--lamp",
  "--line",
  "--lift",
  "--medal",
  "--rarity",
  "--sk",
  "--speaker",
  "--tone",
  "--wall",
];
/** What the Liquid Glass skin defines for its materials to paint (the page backdrop, the filters): not for the reader. Its fills are read, by scheme. */
const GLASS_SKIN = ["--gz-glass-backdrop", "--gz-glass-board-filter", "--gz-glass-control-filter"];

test("every box-shadow, background, text-shadow and text stroke of the kit reads, once its rule's own properties are given", () => {
  // What glass.css defines for itself, read from its own words; a card 240 design px wide, for the cqw of .gz-tcard.
  const own = {};
  for (const [, name, value] of glass.text.replace(/\/\*[^]*?\*\//g, " ").matchAll(/(--[\w-]+)\s*:\s*([^;}]+)[;}]/g)) if (!own[name]) own[name] = value.trim();
  const read = withScheme(cssReadFrom(palette, tokens, own, undefined, 240), "light");
  const unreadable = [];
  let readCount = 0;
  for (const sheet of [plastic, glass]) {
    sheet.eachRule((selectors, body) => {
      if (/^@/.test(selectors[0])) return;
      for (const declaration of body.split(";")) {
        const at = declaration.indexOf(":");
        const property = declaration.slice(0, at).trim();
        const value = declaration.slice(at + 1).trim();
        if (!/^(box-shadow|background|text-shadow|-webkit-text-stroke)$/.test(property)) continue;
        const readValue =
          property === "box-shadow" ? cssShadows(value, read) : property === "text-shadow" ? cssTextShadows(value, read) : property === "-webkit-text-stroke" ? cssTextStroke(value, read) : cssBackground(value, read);
        if (readValue !== null) {
          readCount++;
          continue;
        }
        // Left unreadable only for a property its rule sets on its own element, or one of the glass skin's own.
        const named = [...value.matchAll(/var\((--[\w-]+)\s*(,)?/g)].filter(([, , fallback]) => !fallback).map(([, name]) => name).filter((name) => read(name) === undefined);
        if (named.length === 0 || named.some((name) => !RULE_OWN.includes(name) && !GLASS_SKIN.includes(name))) unreadable.push(`${selectors[0]} { ${property}: ${value}`);
      }
    });
  }
  assert.deepEqual(unreadable, [], "box-shadows, backgrounds, text shadows and text strokes the kit writes that cannot be read");
  assert.ok(readCount > 700, `the kit has more than seven hundred of them: ${readCount}`);
});

test("scene lighting reads both gradients with each preset", async () => {
  const { sceneLights, sceneLightVars } = await import("../src/lib/scene-math.ts");
  for (const preset of Object.keys(sceneLights)) {
    const read = withVars(theme, sceneLightVars(preset));
    assert.equal(cssBackground(plastic.declaration(".gz-light-rig", "background"), read)?.length, 2);
  }
});
