// The kit's progress bar (progress-state.ts) held against the rule that draws it (.gz-progress) and the 2D
// component that fills it (src/components/ui/progress.tsx): its numbers, the three layers of its fill, the
// animations its rules play and what each state cascades to; and the two strokes the fill is finished with
// (paint.ts): the edge it throws before it in plastic, and the inner light it wears under Liquid Glass.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssGradient, cssOuterShadows } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { spatialAccent, spatialPoseAt } from "../src/spatial/material.ts";
import { GLASS_RUN_LIGHT, paintInsetLight, paintProgressEdge, paintSliderRange } from "../src/spatial/paint.ts";
import { PROGRESS, PROGRESS_ANIMATION, PROGRESS_PAINT, progressAnimations, progressState } from "../src/spatial/progress-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bar = source("../src/components/ui/progress.tsx");
const spatial = source("../src/spatial/components/spatial-progress.tsx");
const mirror = source("../src/spatial/input.tsx");
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);

/** A canvas context that records every call made on it and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, key) => (...args) => {
        calls.push([key, ...args]);
        return key === "createLinearGradient" ? { addColorStop: (at, color) => calls.push(["stop", at, color]) } : undefined;
      },
      set: (_, key, value) => {
        calls.push([`=${String(key)}`, value]);
        return true;
      },
    },
  );
  return { ctx, calls };
};

test("the numbers are the ones .gz-progress is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".gz-progress",
    "height: 22px",
    "overflow: hidden",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
  );
  plastic.declares(
    ".gz-progress__fill",
    "--fill: var(--gz-reward)",
    "width: 100%",
    "height: 100%",
    "border-radius: inherit",
    "box-shadow: 2px 0 0 var(--gz-outline)",
    "transition: transform var(--gz-motion-slow) var(--gz-motion-ease-bounce)",
    "animation: gz-stripes 900ms linear infinite",
  );
  plastic.declares(".gz-progress--success .gz-progress__fill", "--fill: var(--gz-success-bright)");
  plastic.declares(".gz-progress--primary .gz-progress__fill", "--fill: var(--gz-primary)");
  plastic.declares(".gz-progress--danger .gz-progress__fill", "--fill: var(--gz-danger)");
  plastic.declares(".gz-progress--sm", "height: 14px", "border-width: var(--gz-border-thin)");
  plastic.declares(".gz-progress[data-complete=\"true\"] .gz-progress__fill", "animation: gz-stripes 900ms linear infinite, gz-glint 1.4s ease-in-out infinite");
  plastic.declares(".gz-progress[data-pending=\"true\"] .gz-progress__fill", "width: 45%", "animation: gz-stripes 700ms linear infinite, gz-indeterminate 1.4s var(--gz-motion-ease-out) infinite");
  plastic.declares(
    ".gz-progress[data-error=\"true\"]",
    "border-color: var(--gz-danger)",
    "box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 24%, transparent)",
  );
  glass.declares(".gz-progress", "border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent)", "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.12)");
  glass.declares(".gz-progress__fill", `box-shadow: ${GLASS_RUN_LIGHT}`);
  glass.declares(".gz-slider__range", `box-shadow: ${GLASS_RUN_LIGHT}`);
  assert.deepEqual(
    [PROGRESS.height, PROGRESS.smallHeight, PROGRESS.pendingShare, PROGRESS.errorRing, PROGRESS.errorAlpha, PROGRESS.width],
    [22, 14, 0.45, 3, 0.24, 384],
  );
  // The ring of an error is read from the rule's own words: 3px of danger at 24%.
  const ring = plastic.declaration('.gz-progress[data-error="true"]', "box-shadow").match(/0 0 0 (\d+)px color-mix\(in srgb, var\(--gz-danger\) (\d+)%, transparent\)/);
  assert.ok(ring, ".gz-progress[data-error] throws a ring of danger");
  assert.deepEqual([Number(ring[1]), Number(ring[2]) / 100], [PROGRESS.errorRing, PROGRESS.errorAlpha]);
  // The edge the fill throws before it is the rule's own box-shadow, kept as the rule writes it.
  assert.equal(plastic.declaration(".gz-progress__fill", "box-shadow"), PROGRESS_PAINT.edge);
  assert.equal(plastic.declaration(".gz-progress[data-pending=\"true\"] .gz-progress__fill", "width"), `${PROGRESS.pendingShare * 100}%`);
  // A bar on its own is as wide as the kit's own demos give one: the full width of a max-w-sm block (24rem, 384px).
  assert.ok(source("../src/docs/examples/progress-demo.tsx").includes("max-w-sm"), "the 2D demo's block is max-w-sm");
});

test("the fill's background is three layers, and each is read where the component reads it", () => {
  const background = plastic.declaration(".gz-progress__fill", "background");
  // Top: the gloss, the rule's own words, kept once in PROGRESS_PAINT and read by cssGradient.
  const gloss = PROGRESS_PAINT.gloss;
  // Middle: the stripes, on a tile as large as the rule's background-size.
  const { clear, band, alpha, angle, tile } = PROGRESS.stripe;
  const stripes = `repeating-linear-gradient(${angle}deg, transparent 0 ${clear}px, rgb(255 255 255 / ${alpha}) ${clear}px ${clear + band}px) 0 0 / ${tile}px ${tile}px`;
  // Bottom: the fill colour.
  assert.equal(background, `${gloss}, ${stripes}, var(--fill)`);
  // --fill by tone: reward is the fill's own, and each other tone is a class of the bar. The colour of each is
  // the one spatialAccent gives its accent.
  assert.deepEqual(
    [".gz-progress__fill", ".gz-progress--success .gz-progress__fill", ".gz-progress--primary .gz-progress__fill", ".gz-progress--danger .gz-progress__fill"].map(
      (selector) => plastic.declaration(selector, "--fill"),
    ),
    ["var(--gz-reward)", "var(--gz-success-bright)", "var(--gz-primary)", "var(--gz-danger)"],
  );
  assert.deepEqual(
    ["reward", "success", "primary", "danger"].map((tone) => progressState(1, 1, false, false, tone).tone),
    ["reward", "success", "primary", "danger"],
  );
  for (const [tone, colour] of [["reward", palette.reward], ["success", palette.successBright], ["primary", palette.primary], ["danger", palette.danger]]) {
    assert.equal(spatialAccent(palette, tone), colour, `.gz-progress--${tone} fills with ${colour}`);
  }
  // One tile is two periods of the stripes across the diagonal of a square (the rule rounds it to a hundredth of
  // a px): the tile repeats without a seam.
  assert.ok(Math.abs(tile - (clear + band) * Math.SQRT2) < 0.005, `the tile is a whole number of periods across: ${tile} is not ${(clear + band) * Math.SQRT2}`);
  assert.equal(tile, Number(plastic.declaration(".gz-progress__fill", "background").match(/0 0 \/ ([\d.]+)px [\d.]+px/)[1]), "the tile is as large as the rule's background-size");
  // What the reader makes of the gloss: five stops, a white band to 22%, easing out by 60%, a shade at the bottom.
  assert.deepEqual(
    cssGradient(PROGRESS_PAINT.gloss, theme).stops.map((stop) => [stop.color, stop.at.percent]),
    [["rgba(255, 255, 255, 0.55)", 0], ["rgba(255, 255, 255, 0.55)", 22], ["rgba(255, 255, 255, 0.12)", 40], ["rgba(0, 0, 0, 0)", 60], ["rgba(0, 0, 0, 0.16)", 100]],
  );
  // The component hands the rule's text on, and types no colour of its own.
  assert.ok(spatial.includes("paintGradient(ctx, PROGRESS_PAINT.gloss, read, face)"), "SpatialProgress paints its gloss from the rule's words");
});

test("each animation is the rule's own shorthand, and a state plays the ones its rules cascade to", () => {
  for (const material of ["plastic", "glass"]) {
    for (const shorthand of Object.values(PROGRESS_ANIMATION)) kitPlays(shorthand, { material });
  }
  const PENDING = '.gz-progress[data-pending="true"] .gz-progress__fill';
  const COMPLETE = '.gz-progress[data-complete="true"] .gz-progress__fill';
  const of = (selector) => plastic.declaration(selector, "animation");
  // Several animations of one declaration are listed with a comma; kit-css reads a declaration whole.
  assert.equal(of(".gz-progress__fill"), progressAnimations(false, false).join(", "));
  assert.equal(of(COMPLETE), progressAnimations(false, true).join(", "));
  assert.equal(of(PENDING), progressAnimations(true, false).join(", "));
  // Pending comes last in the sheet, so it wins over complete: a full bar that turns pending sweeps, and does not glint.
  assert.equal(progressState(100, 100, true).complete, false);
  assert.deepEqual(progressState(100, 100, true).animations, [PROGRESS_ANIMATION.stripesPending, PROGRESS_ANIMATION.indeterminate]);
  // The transition of the transform: the kit's own duration and easing.
  assert.equal(plastic.declaration(".gz-progress__fill", "transition"), "transform var(--gz-motion-slow) var(--gz-motion-ease-bounce)");
  // …which the component gives its tween from the tokens: 360ms, on the kit's ease-bounce.
  assert.ok(spatial.includes("tokens.motion.slow, tokens.motion.easeBounce"), "the fill slides on --gz-motion-slow with ease-bounce");
  assert.deepEqual([tokens.motion.slow, tokens.motion.easeBounce], [360, [0.34, 1.56, 0.64, 1]]);
});

test("the value fills the bar as the 2D component fills it", () => {
  for (const line of [
    "const pct = Math.min(100, Math.max(0, ((value ?? 0) / max) * 100));",
    "data-complete={!pending && pct >= 100 ? true : undefined}",
    "data-pending={pending || undefined}",
    "data-error={error || undefined}",
    "aria-busy={pending || undefined}",
    "aria-invalid={error || undefined}",
    "value={pending ? null : value == null ? value : Math.min(max, Math.max(0, value))}",
    "style={pending ? undefined : { transform: `translateX(-${100 - pct}%)` }}",
  ]) {
    assert.ok(bar.includes(line), `the 2D progress no longer says "${line}"`);
  }
  // translateX(-(100% - pct)): the fill is a whole tube wide, stood as far left as the tube is empty.
  const at = (value, max = 100) => progressState(value, max);
  assert.deepEqual([at(64).fraction, at(64).shift, at(64).fill, at(64).now], [0.64, -0.36, 1, 64]);
  assert.deepEqual([at(0).fraction, at(0).shift, at(100).fraction, at(100).shift, at(100).complete], [0, -1, 1, 0, true]);
  // Past either end the fill goes no further, and the value read is the one brought into the range.
  assert.deepEqual([at(-20).fraction, at(-20).now, at(140).fraction, at(140).now, at(140).complete], [0, 0, 1, 100, true]);
  // Another range; a range with no width is one the value cannot be scaled by: the rule's translateX() is then
  // invalid and the browser leaves it out, so the fill does not move, and the bar is never complete.
  assert.deepEqual([at(3, 12).fraction, at(3, 12).shift, at(3, 0).fraction, at(3, 0).shift, at(3, 0).complete, at(3, 0).now], [0.25, -0.75, 0, 0, false, 0]);
  // No value: empty, and nothing to read.
  assert.deepEqual([at(undefined).fraction, at(null).now, at(NaN).now], [0, null, null]);
  // Pending: 45% of the tube, no transform, nothing to read, not complete.
  const pending = progressState(72, 100, true);
  assert.deepEqual([pending.fill, pending.shift, pending.now, pending.complete, pending.pending], [0.45, 0, null, false, true]);
  // An error is the danger tone, and glints no less when it is full.
  assert.deepEqual([progressState(30, 100, false, true).tone, progressState(100, 100, false, true, "success").tone], ["danger", "danger"]);
});

test("the stripes slide one tile a round, a pending fill sweeps the tube, and a full one brightens and dims", () => {
  // The tube the demos draw: 384px wide, 22 tall, inside a 3px border.
  const inner = { width: PROGRESS.width - 2 * tokens.border.thick, height: PROGRESS.height - 2 * tokens.border.thick };
  const fill = { width: inner.width * PROGRESS.pendingShare, height: inner.height };
  const tile = { width: PROGRESS.stripe.tile, height: PROGRESS.stripe.tile };

  // gz-stripes: the stripe layer of the background (the second of three) goes 22.63px right over 900ms, at an even pace.
  const stripes = kitPlays(PROGRESS_ANIMATION.stripes);
  const extent = { width: inner.width, height: inner.height, image: tile };
  const slid = [0, 0.25, 0.5, 1].map((share) => spatialPoseAt(stripes, share * stripes.durationMs, extent).flowX);
  [0, 0.25, 0.5, 1].forEach((share, i) => near(slid[i], PROGRESS.stripe.tile * share, `the stripe layer at ${share} of the round`));
  assert.equal(slid[3], PROGRESS.stripe.tile);
  assert.deepEqual([spatialPoseAt(stripes, 450, extent).flowY, stripes.ease], [0, [0, 0, 1, 1]]);
  // While pending the same stripes roll faster.
  assert.deepEqual(
    [kitPlays(PROGRESS_ANIMATION.stripesPending).durationMs, kitPlays(PROGRESS_ANIMATION.stripes).durationMs],
    [700, 900],
  );

  // gz-indeterminate: translate in % of the fill's own width, from 110% of it out on the left to 240% on the right,
  // so the fill is whole out of the tube at both ends of a round.
  const sweep = kitPlays(PROGRESS_ANIMATION.indeterminate);
  assert.deepEqual(
    [0, 1].map((share) => spatialPoseAt(sweep, share * sweep.durationMs, fill).x),
    [-1.1 * fill.width, 2.4 * fill.width],
  );
  assert.ok(-1.1 * fill.width + fill.width < 0, "at the start of a round the fill is out of the tube on the left");
  assert.ok(2.4 * fill.width > inner.width, "at the end of a round it is out of the tube on the right");
  assert.deepEqual([sweep.durationMs, sweep.ease], [1400, tokens.motion.easeOut]);
  // Halfway it has come further than halfway: the easing is the kit's ease-out.
  const halfway = spatialPoseAt(sweep, sweep.durationMs / 2, fill).x;
  assert.ok(halfway > (-1.1 * fill.width + 2.4 * fill.width) / 2, `halfway: ${halfway}`);

  // gz-glint: brightness 1, 1.18 at half, and back.
  const glint = kitPlays(PROGRESS_ANIMATION.glint);
  assert.deepEqual([0, 0.5, 1].map((share) => spatialPoseAt(glint, share * glint.durationMs).brightness), [1, 1.18, 1]);
});

test("the edge a pill throws is the crescent its right end uncovers, and the pill itself is cut out of it", () => {
  // The edge is the rule's own box-shadow, read whole: 2px of --gz-outline, thrown straight to the right.
  assert.deepEqual(cssOuterShadows(PROGRESS_PAINT.edge, theme), [{ x: 2, y: 0, blur: 0, spread: 0, color: palette.outline.toLowerCase(), alpha: 1 }]);
  // A canvas as wide as the pill's half height plus the 2px edge: 8 + 2 design px, 16 tall, at 3 canvas px each.
  const { ctx, calls } = recorder();
  paintProgressEdge(ctx, { x: 4, y: 6, w: 30, h: 48 }, 24, { x: 6, y: 0, blur: 0, spread: 0, color: "#5A3A28", alpha: 1 });
  const across = 6 + 48 / 2;
  const cap = 4 + 30 - 24;
  assert.deepEqual(calls, [
    ["=fillStyle", "#5A3A28"],
    // The straight part of the moved pill: a band 2px deep along its full height.
    ["beginPath"],
    ["rect", cap - 6, across - 24, 6, 48],
    ["fill"],
    // The half of its moved right end that lies past the centre of it.
    ["beginPath"],
    ["arc", cap, across, 24, -Math.PI / 2, Math.PI / 2],
    ["closePath"],
    ["fill"],
    // Less the pill, standing where it does.
    ["=globalCompositeOperation", "destination-out"],
    ["beginPath"],
    ["arc", cap - 6, across, 24, 0, Math.PI * 2],
    ["fill"],
    ["=globalCompositeOperation", "source-over"],
  ]);
  // Nothing to throw: a flat edge, a sharp corner or an empty pill draws nothing, nor does a shadow thrown another way, or one that is blurred or spread.
  const flat = { x: 6, y: 0, blur: 0, spread: 0, color: "#5A3A28", alpha: 1 };
  const cases = [
    [0, flat, 16],
    [8, { ...flat, x: 0 }, 16],
    [8, flat, 0],
    [8, { ...flat, y: 2 }, 16],
    [8, { ...flat, blur: 2 }, 16],
    [8, { ...flat, spread: 1 }, 16],
  ];
  for (const [radius, shadow, height] of cases) {
    const none = recorder();
    paintProgressEdge(none.ctx, { x: 0, y: 0, w: 10, h: height }, radius, shadow);
    assert.deepEqual(none.calls, [], `radius ${radius}, shadow ${JSON.stringify(shadow)}, height ${height}`);
  }
  // The component reads the edge from the rule, and paints it in plastic alone.
  assert.ok(spatial.includes("cssOuterShadows(PROGRESS_PAINT.edge, read)"), "the edge is read from .gz-progress__fill's own box-shadow");
  assert.ok(spatial.includes("glass ? null :"), "under Liquid Glass the fill throws no edge");
});

test("under Liquid Glass a filled run wears an inner light 1px down from its top edge", () => {
  // What the rule says, read by the kit's own reader: an inset of 1px, white at 60%.
  const light = glass.declaration(".gz-progress__fill", "box-shadow");
  assert.equal(light, GLASS_RUN_LIGHT);
  // Painted into a box: the pill's shape is clipped first, then the band along its top.
  const { ctx, calls } = recorder();
  paintInsetLight(ctx, { x: 3, y: 5, w: 300, h: 48 }, 24, light);
  const clip = calls.findIndex(([call]) => call === "clip");
  assert.ok(clip > 0, "the light is clipped to the piece");
  const [x0, y0, x1, y1] = calls[clip + 1].slice(1);
  assert.deepEqual([x0, y0, x1, y1], [0, 5, 0, 5 + 1], "a gradient 1px deep from the top edge");
  assert.deepEqual(calls[clip + 2], ["stop", 0, "rgba(255, 255, 255, 0.6)"]);
  assert.ok(calls.some(([call]) => call === "fillRect"), "the band is filled");
  assert.equal(calls.at(-1)[0], "restore", "the clip is undone");
  // The slider's run wears the same light, and only under glass.
  const range = recorder();
  paintSliderRange(range.ctx, { x: 0, y: 0, w: 384, h: 22 }, 3, 11, 200, "#E2A93A", null, GLASS_RUN_LIGHT);
  assert.equal(range.calls.filter(([call]) => call === "createLinearGradient").length, 1, "the light is painted over the run");
  const plain = recorder();
  paintSliderRange(plain.ctx, { x: 0, y: 0, w: 384, h: 22 }, 3, 11, 200, "#E2A93A", null, null);
  assert.ok(!plain.calls.some(([call]) => call === "createLinearGradient"), "in plastic the run wears none");
  assert.ok(source("../src/spatial/components/spatial-slider.tsx").includes("glass ? GLASS_RUN_LIGHT : null"), "the slider gives its run the light under glass");
});

test("to assistive technology the bar is a progressbar: its value, its range, and nothing while pending", () => {
  for (const line of [
    'kind: "progress";',
    'role="progressbar"',
    "aria-valuemin={m.min}",
    "aria-valuemax={m.max}",
    'aria-valuenow={m.value === null ? undefined : m.value}',
    "aria-busy={m.pending || undefined}",
    "aria-invalid={m.invalid || undefined}",
  ]) {
    assert.ok(mirror.includes(line), `the mirror no longer says "${line}"`);
  }
  // A progressbar is read, not worked: it takes no tab stop and no key.
  const node = mirror.slice(mirror.indexOf('if (m.kind === "progress") {'), mirror.indexOf('if (m.kind === "gauge") {'));
  assert.ok(!node.includes("tabIndex") && !node.includes("onKeyDown"), "nothing focuses the bar or changes it by key");
  assert.ok(spatial.includes('kind: "progress", label, value: state.now, min: 0, max, pending, invalid: error'), "the bar registers itself with what the state read");
  // The page says where the bar stands among the pages of its section, as the 2D one does.
  const entry = source("../src/docs/entries/spatial-progress.ts");
  assert.ok(entry.includes('section: "Feedback"'), "progress is a Feedback page, as in the 2D sidebar");
});
