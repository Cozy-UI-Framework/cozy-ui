// The keyframes of the kit read from the stylesheet's own words (keyframes.ts, kit-keyframes.ts), and the pose a
// piece holds in them (spatialPoseAt): the registry is held line for line against components.css and glass.css,
// every animation the kit plays is read once, and what the kit says is held against what the reader makes of it.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { KIT_KEYFRAMES, kitAnimation } from "../src/spatial/kit-keyframes.ts";
import { readSpatialKeyframes } from "../src/spatial/keyframes.ts";
import { resolveSpatialKeyframes, spatialPoseAt, spatialRoundReversed, SPATIAL_REST } from "../src/spatial/material.ts";
import { SPATIAL_EASINGS } from "../src/spatial/motion.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = source("../src/styles/components.css");
const glass = source("../src/styles/glass.css");

/** A keyframe with every part filled in from rest, to compare one that names some parts with one that names them all. */
const whole = (key) => ({ ...SPATIAL_REST, ...key });
const near = (actual, expected, what, eps = 1e-7) => assert.ok(Math.abs(actual - expected) <= eps, `${what}: ${actual} is not ${expected}`);

/** Every @keyframes rule of a stylesheet by name, its whitespace run together (one is written over several lines). */
function keyframeRules(text) {
  const rules = new Map();
  let at = text.indexOf("@keyframes");
  while (at >= 0) {
    const open = text.indexOf("{", at);
    let depth = 1;
    let end = open + 1;
    while (depth > 0) {
      if (text[end] === "{") depth++;
      else if (text[end] === "}") depth--;
      end++;
    }
    const rule = text.slice(at, end).replace(/\s+/g, " ").trim();
    const name = rule.match(/^@keyframes ([\w-]+) \{.*\}$/)?.[1];
    // The word in a comment is no rule.
    if (name) {
      assert.ok(!rules.has(name), `@keyframes ${name} is defined twice in one stylesheet`);
      rules.set(name, rule);
    }
    at = text.indexOf("@keyframes", end);
  }
  return rules;
}

/** Every animation the stylesheet plays, each of a declaration apart (a rule may play more than one). */
function played(text) {
  const out = [];
  for (const [, value] of text.matchAll(/(?:^|[;{\s])animation:\s*([^;}]+)/g)) {
    let depth = 0;
    let start = 0;
    for (let i = 0; i <= value.length; i++) {
      if (value[i] === "(") depth++;
      else if (value[i] === ")") depth--;
      // A comma inside calc() separates no two animations.
      if ((value[i] === "," && depth === 0) || i === value.length) {
        out.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
  }
  return out.filter((shorthand) => shorthand !== "none" && shorthand !== "none !important");
}
const plastic = keyframeRules(css);
const clear = keyframeRules(glass);
const shorthands = [...new Set([...played(css), ...played(glass)])];

/** An animation exactly as the stylesheet has it: some rule plays that shorthand, and kitAnimation brings the rule's own keyframes. */
const plays = (shorthand, options) => {
  assert.ok(shorthands.includes(shorthand), `no rule of the kit plays "animation: ${shorthand}"`);
  return kitAnimation(shorthand, options);
};

/* ------------------------------------------------------------------ the registry */

test("every @keyframes of the kit is kept as its stylesheets write it, and none is missing", () => {
  const names = [...new Set([...plastic.keys(), ...clear.keys()])].sort();
  assert.equal(plastic.size, 63, "@keyframes in components.css");
  assert.equal(clear.size, 1, "@keyframes in glass.css");
  assert.deepEqual(Object.keys(KIT_KEYFRAMES).sort(), names, "the registry and the stylesheets do not name the same keyframes");
  for (const [name, kept] of Object.entries(KIT_KEYFRAMES)) {
    if (plastic.has(name) && clear.has(name)) assert.deepEqual([kept.plastic, kept.glass], [plastic.get(name), clear.get(name)], `${name} is not the rule of each stylesheet`);
    else assert.equal(kept, plastic.get(name) ?? clear.get(name), `@keyframes ${name} is not kept as its stylesheet writes it`);
  }
  // One name is two keyframes only where the Liquid Glass stylesheet defines it again.
  assert.deepEqual(
    Object.entries(KIT_KEYFRAMES)
      .filter(([, kept]) => typeof kept !== "string")
      .map(([name]) => name),
    ["gz-reward-glow"],
  );
});

test("an animation comes by the name of its shorthand, once for a set of tokens, and a name the kit does not have throws", () => {
  assert.equal(plays("gz-bob 1.6s ease-in-out infinite"), plays("gz-bob 1.6s ease-in-out infinite"), "the same animation is the same object");
  assert.throws(() => kitAnimation("gz-nothing 1s linear"), /gz-nothing" is not an @keyframes of the kit/);
  // A name glass.css defines again is read from glass.css under glass, and names the glass tokens there.
  const glow = "gz-reward-glow 2.2s ease-in-out infinite";
  assert.match(kitAnimation(glow, { material: "glass" }).unsupported.join(" "), /--gz-glass-rim/);
  assert.doesNotMatch(kitAnimation(glow).unsupported.join(" "), /--gz-glass-rim/);
});

/* ------------------------------------------------------------------ what the named animations restate */

test("the keyframes the kit names are the ones components.css defines, read from the stylesheet's own words", () => {
  const first = {
    jelly: "gz-jelly var(--gz-motion-slow) var(--gz-motion-ease-out)",
    squish: "gz-squish var(--gz-motion-base) var(--gz-motion-ease-out)",
    stamp: "gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce)",
    shake: "gz-shake 360ms var(--gz-motion-ease-out) 1",
    pop: "gz-pop var(--gz-motion-base) var(--gz-motion-ease-out)",
    "bounce-in": "gz-bounce-in var(--gz-motion-slow) var(--gz-motion-ease-out)",
    "fade-in": "gz-fade-in var(--gz-motion-base) ease-out",
    swing: "gz-swing var(--gz-motion-slow) var(--gz-motion-ease-out)",
  };
  for (const [name, shorthand] of Object.entries(first)) {
    const read = plays(shorthand);
    const known = resolveSpatialKeyframes(name, tokens);
    assert.deepEqual(read.keys.map(whole), known.keys.map(whole), `${name} read from the stylesheet is not what the kit names`);
    assert.equal(read.durationMs, known.durationMs, `${name} duration`);
    assert.deepEqual(read.ease, known.ease, `${name} easing`);
    assert.equal(read.unsupported, undefined, `${name}: ${read.unsupported}`);
  }
  // One CSS easing is the kit's own token, another the keyword: each reads as what it is.
  assert.deepEqual(plays(first.jelly).ease, tokens.motion.easeOut);
  assert.deepEqual(plays(first.stamp).ease, tokens.motion.easeBounce);
  // .gz-overlay says ease-out, the keyword, which is not the curve of --gz-motion-ease-out.
  assert.deepEqual(plays(first["fade-in"]).ease, [0, 0, 0.58, 1]);
  assert.notDeepEqual(plays(first["fade-in"]).ease, tokens.motion.easeOut);
  assert.deepEqual(plays(first["fade-in"]).keys.map(whole), [{ ...SPATIAL_REST, at: 0, opacity: 0 }, { ...SPATIAL_REST, at: 1 }], "from is the start, and the end the rule leaves out is rest");
});

/* ------------------------------------------------------------------ loops */

test("a looping animation is read as its rule plays it, and a piece in it is where its keyframes put it", () => {
  // .gz-badge--bounce
  const bob = plays("gz-bob 1.6s ease-in-out infinite");
  assert.deepEqual(bob.keys.map(whole), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 0.5, y: 5 }, { ...SPATIAL_REST, at: 1 }], "a stop written for two moments is two, and CSS translate up is the pose's y up");
  assert.deepEqual([bob.durationMs, bob.ease], [1600, SPATIAL_EASINGS["ease-in-out"]]);
  assert.equal(spatialPoseAt(bob, 800).y, 5, "ease-in-out is half way at half the run");
  assert.equal(spatialPoseAt(bob, 0).y, 0);
  assert.equal(spatialPoseAt(bob, 1600).y, 0);

  // .gz-spinner
  const spin = plays("gz-spin 0.8s linear infinite");
  assert.deepEqual(spin.keys.map(whole), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 1, turn: 360 }], "a rule that says only its end starts from rest");
  near(spatialPoseAt(spin, 200).turn, 90, "a quarter of the run is a quarter of a turn, on linear");

  // .gz-status__lamp::after
  const ring = plays("gz-status-ring 1.8s ease-out infinite");
  assert.deepEqual(ring.keys.map(whole), [{ ...SPATIAL_REST, at: 0, scaleX: 0.85, scaleY: 0.85, opacity: 0.75 }, { ...SPATIAL_REST, at: 1, scaleX: 1.9, scaleY: 1.9, opacity: 0 }]);
  assert.deepEqual([spatialPoseAt(ring, 1800).scaleX, spatialPoseAt(ring, 1800).opacity], [1.9, 0]);
  // ease-out has covered a sixth of the way by a tenth of the run: past 15%, short of half.
  assert.ok(spatialPoseAt(ring, 180).scaleX > 0.85 + (1.9 - 0.85) * 0.15 && spatialPoseAt(ring, 180).scaleX < 0.85 + (1.9 - 0.85) * 0.5, "ease-out at a tenth of the run: " + spatialPoseAt(ring, 180).scaleX);

  // .gz-progress[data-complete="true"] .gz-progress__fill, its second animation
  const glint = plays("gz-glint 1.4s ease-in-out infinite");
  assert.deepEqual(glint.keys.map(whole), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 0.5, brightness: 1.18 }, { ...SPATIAL_REST, at: 1 }]);
  assert.equal(spatialPoseAt(glint, 700).brightness, 1.18);
  assert.equal(spatialPoseAt(glint, 0).brightness, 1);

  // .gz-switch[data-pending="true"] .gz-switch__thumb
  const pulse = plays("gz-pulse-soft 1.1s ease-in-out infinite");
  assert.equal(spatialPoseAt(pulse, 550).scaleX, 0.92, "one number of scale is both axes");
  assert.equal(spatialPoseAt(pulse, 550).scaleY, 0.92);
  assert.equal(spatialPoseAt(pulse, 0).scaleX, 1);
});

test("a direction is read: alternate runs one round forward and the next back", () => {
  // .gz-tcard[data-foil="shimmer"] .gz-tcard__foil, over a background 300% wide
  const foil = plays("gz-foil 6s ease-in-out infinite alternate");
  assert.deepEqual(foil.keys.map((key) => [key.at, key.flow]), [
    [0, { x: { px: 0, share: 0 }, y: { px: 0, share: 0 } }],
    [1, { x: { px: 0, share: 1 }, y: { px: 0, share: 1 } }],
  ]);
  assert.equal(foil.direction, "alternate");
  assert.equal(foil.unsupported, undefined);
  const box = { width: 300, height: 100, image: { width: 900, height: 300 } };
  // The one round a one-shot has runs forward under alternate, and is sampled where its keyframes put it.
  assert.equal(spatialPoseAt(foil, 0).flowX, 0);
  assert.equal(spatialPoseAt(foil, 6000, box).flowX, -600);
  near(spatialPoseAt(foil, 3000, box).flowX, -300, "half a round is half the room");

  // Which round runs back, as CSS animation-direction says; the first round is 0.
  const roundly = (direction) => [0, 1, 2, 3].map((round) => spatialRoundReversed({ ...foil, direction }, round));
  assert.deepEqual(roundly("normal"), [false, false, false, false]);
  assert.deepEqual(roundly("reverse"), [true, true, true, true]);
  assert.deepEqual(roundly("alternate"), [false, true, false, true]);
  assert.deepEqual(roundly("alternate-reverse"), [true, false, true, false]);
  // A one-shot that starts from its end: its one round is read backwards, easing and all.
  const clock = plays("gz-clock-drift 30s ease-in-out infinite alternate");
  assert.deepEqual(clock.keys, [{ at: 0, x: -8, y: 0 }, { at: 1, x: 10, y: 0 }]);
  const back = { ...clock, durationMs: 1000, direction: "alternate-reverse" };
  assert.deepEqual([spatialPoseAt(back, 0).x, spatialPoseAt(back, 500).x, spatialPoseAt(back, 1000).x], [10, 1, -8]);
  const reversed = readSpatialKeyframes("gz-x 1s linear reverse", "from { opacity: 0; } to { opacity: 1; }", tokens);
  assert.deepEqual([reversed.direction, spatialPoseAt(reversed, 0).opacity, spatialPoseAt(reversed, 1000).opacity], ["reverse", 1, 0]);
});

test("a translate in % is a share of the piece's own size, and a background's position in % a share of the room between the piece and one image of it", () => {
  // .gz-progress[data-pending="true"] .gz-progress__fill, its second animation
  const slide = plays("gz-indeterminate 1.4s var(--gz-motion-ease-out) infinite");
  assert.deepEqual(slide.keys, [{ at: 0, x: 0, xShare: -1.1, y: 0 }, { at: 1, x: 0, xShare: 2.4, y: 0 }]);
  const fill = { width: 90, height: 16 };
  near(spatialPoseAt(slide, 0, fill).x, -99, "110% of a 90px fill to the left");
  near(spatialPoseAt(slide, 1400, fill).x, 216, "240% of it to the right");
  assert.equal(spatialPoseAt(slide, 1400).x, 0, "with nothing to take a share of, there is nothing to slide");

  // .gz-progress__fill: of three layers of background the rule names, the one that moves is the second.
  const stripes = plays("gz-stripes 900ms linear infinite");
  assert.deepEqual(stripes.keys, [
    { at: 0, flow: { x: { px: 0, share: 0 }, y: { px: 0, share: 0 } } },
    { at: 1, flow: { x: { px: 22.63, share: 0 }, y: { px: 0, share: 0 } } },
  ]);
  assert.deepEqual([stripes.durationMs, stripes.ease, stripes.unsupported], [900, SPATIAL_EASINGS.linear, undefined]);
  near(spatialPoseAt(stripes, 450, { width: 200, height: 16, image: { width: 22.63, height: 22.63 } }).flowX, 11.315, "half a run is half a tile to the right");
  assert.equal(plays("gz-stripes 700ms linear infinite").durationMs, 700, "a pending progress runs its stripes faster");

  // .gz-skeleton: gz-sheen over a background 300% wide
  const sheen = plays("gz-sheen 1.6s ease-in-out infinite");
  assert.deepEqual(sheen.keys.map((key) => [key.at, key.flow]), [
    [0, { x: { px: 0, share: 1 }, y: { px: 0, share: 0 } }],
    [1, { x: { px: 0, share: -0.5 }, y: { px: 0, share: 0 } }],
  ]);
  const skeleton = { width: 300, height: 20, image: { width: 900, height: 20 } };
  assert.equal(spatialPoseAt(sheen, 0, skeleton).flowX, -600, "at 100% the image's right edge is on the box's right edge");
  assert.equal(spatialPoseAt(sheen, 1600, skeleton).flowX, 300, "at -50% it has gone a box's width past its left edge");
  near(spatialPoseAt(sheen, 800, skeleton).flowX, -150, "ease-in-out is half way at half the run");

  // A position in keywords is read: left and top are nothing, center half, right and bottom the whole room.
  const sides = readSpatialKeyframes("gz-x 1s linear", "from { background-position: left top; } to { background-position: right bottom; }", tokens);
  assert.deepEqual(sides.keys.map((key) => key.flow), [
    { x: { px: 0, share: 0 }, y: { px: 0, share: 0 } },
    { x: { px: 0, share: 1 }, y: { px: 0, share: 1 } },
  ]);
  const lone = readSpatialKeyframes("gz-x 1s linear", "to { background-position: 22.63px; }", tokens);
  assert.deepEqual(lone.keys[1].flow, { x: { px: 22.63, share: 0 }, y: { px: 0, share: 0.5 } }, "a position of one length is centred on the other axis, and a stop that says nothing leaves 0 0");
});

/* ------------------------------------------------------------------ what a pose steps over, fills and cannot carry */

test("a part goes from the last keyframe that names it to the next that does, stepping over the ones that leave it out", () => {
  // .gz-currency__delta: a scale that settles at 25% and a translate that holds until the end.
  const rise = plays("gz-currency-rise 1.2s var(--gz-motion-ease-out) forwards");
  assert.deepEqual(rise.keys.map(whole), [
    { ...SPATIAL_REST, at: 0, opacity: 0, x: 0, y: -8, scaleX: 0.8, scaleY: 0.8 },
    { ...SPATIAL_REST, at: 0.15, opacity: 1, x: 0, y: 2, scaleX: 1.05, scaleY: 1.05 },
    { ...SPATIAL_REST, at: 0.25, scaleX: 1, scaleY: 1 },
    { ...SPATIAL_REST, at: 0.7, opacity: 1 },
    { ...SPATIAL_REST, at: 1, opacity: 0, x: 0, y: 26 },
  ]);
  assert.equal(rise.fill, "forwards");
  const atQuarter = spatialPoseAt(rise, 300);
  assert.deepEqual([atQuarter.scaleX, atQuarter.opacity], [1, 1]);
  // The translate is on its way from +2 (15%) to +26 (100%), eased over that whole step: not back at rest.
  assert.ok(atQuarter.y > 2 && atQuarter.y < 26, "a keyframe that leaves the translate out does not put it at rest: " + atQuarter.y);
  assert.equal(spatialPoseAt(rise, 180).y, 2);
  assert.equal(spatialPoseAt(rise, 1200).y, 26);

  // .gz-currency-shake-a: a translate of one length moves along x alone.
  assert.deepEqual(plays("gz-currency-shake-a 0.55s ease-in-out").keys, [
    { at: 0, x: 0, y: 0 },
    { at: 0.15, x: -6, y: 0 },
    { at: 0.3, x: 6, y: 0 },
    { at: 0.45, x: -5, y: 0 },
    { at: 0.6, x: 4, y: 0 },
    { at: 0.8, x: -2, y: 0 },
    { at: 1, x: 0, y: 0 },
  ]);

  // .gz-plot-bounce: a translate in % is a share of the piece's own size, y up.
  const bounce = plays("gz-plot-bounce 1.7s ease-in-out infinite");
  assert.deepEqual(bounce.keys.map(whole).slice(0, 2), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 0.45, yShare: 0.09, scaleX: 0.96, scaleY: 1.06 }]);
  assert.equal(spatialPoseAt(bounce, 765, { width: 40, height: 50 }).y, 4.5, "9% up of a 50px piece, at 45% of 1.7s");
});

test("a transform is read as the translate, the rotation and the scale it stands for", () => {
  // .gz-perk-pop, the one keyframes of the kit written over several lines and with transform
  const pop = plays("gz-perk-pop 440ms var(--gz-motion-ease-bounce) both");
  assert.deepEqual(pop.keys.map(whole), [{ ...SPATIAL_REST, at: 0, opacity: 0, y: -18, scaleX: 0.82, scaleY: 0.82 }, { ...SPATIAL_REST, at: 1, opacity: 1 }]);
  assert.equal(pop.fill, "both");
  assert.equal(pop.unsupported, undefined);
  // In an order the pose does not compose alike, it is named, not guessed at.
  const turned = readSpatialKeyframes("gz-x 1s linear", "to { transform: rotate(10deg) translateY(4px); }", tokens);
  assert.deepEqual(turned.unsupported, ["transform: rotate(10deg) translateY(4px)"]);
  assert.deepEqual(turned.keys.map(whole), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 1 }]);
});

test("what a pose cannot carry is named, never dropped in silence", () => {
  // .gz-accordion__content[data-state="open"]: the opacity is a pose's, the height is not.
  const unfold = plays("gz-unfold var(--gz-motion-slow) var(--gz-motion-ease-out)");
  assert.deepEqual(unfold.unsupported, ["height: 0", "height: var(--radix-accordion-content-height)"]);
  assert.deepEqual(unfold.keys.map(whole), [{ ...SPATIAL_REST, at: 0, opacity: 0 }, { ...SPATIAL_REST, at: 1 }]);
  // What is not written in a unit a pose knows is named too.
  const odd = readSpatialKeyframes("gz-x 1s ease-in steps(4) paused", "50% { translate: 0 1em; rotate: 0.25turn; background-position: left 2cqw; }", tokens);
  assert.deepEqual(odd.unsupported, ["animation: steps(4)", "animation: paused", "translate: 0 1em", "rotate: 0.25turn", "background-position: left 2cqw"]);
  assert.deepEqual(odd.keys.map(whole), [{ ...SPATIAL_REST, at: 0 }, { ...SPATIAL_REST, at: 0.5 }, { ...SPATIAL_REST, at: 1 }]);
  // More than one round, a delay that starts part way in, and a filter that is not a brightness.
  const more = readSpatialKeyframes("gz-x 1s linear 3", "to { opacity: 0; }", tokens);
  assert.deepEqual(more.unsupported, ["animation: 3 rounds"]);
  const early = readSpatialKeyframes("gz-x 1s linear -200ms", "from { opacity: 0; } to { opacity: 1; }", tokens);
  assert.deepEqual(early.unsupported, ["animation: -200ms"]);
  assert.deepEqual(readSpatialKeyframes("gz-x 1s linear", "to { filter: saturate(1.1) brightness(1.2); }", tokens).unsupported, ["filter: saturate(1.1) brightness(1.2)"]);
});

test("a delay holds the piece back, and a fill shows a keyframe outside the run", () => {
  // .gz-reward__item staggers gz-reward-pop by a delay the rule computes.
  const stagger = "gz-reward-pop 560ms var(--gz-motion-ease-bounce) calc(520ms + var(--i, 0) * var(--stagger, 140ms)) both";
  const named = plays(stagger);
  assert.deepEqual(named.unsupported, ["animation: calc(520ms + var(--i, 0) * var(--stagger, 140ms))"]);
  // The caller gives each piece its own delay; the rest of the rule is read all the same.
  const third = plays(stagger, { delayMs: 520 + 2 * 140 });
  assert.deepEqual([third.delayMs, third.durationMs, third.fill, third.unsupported], [800, 560, "both", undefined]);
  assert.equal(spatialPoseAt(third, 799).opacity, 0, "fill both: the first keyframe shows while the piece waits");
  assert.equal(spatialPoseAt(third, 799).y, -18);
  assert.equal(spatialPoseAt(third, 800).y, -18);
  // Half way through its run the piece is past where it rests: ease-bounce overshoots and settles back.
  assert.ok(spatialPoseAt(third, 1080).y > 0, "ease-bounce overshoots: " + spatialPoseAt(third, 1080).y);
  assert.equal(spatialPoseAt(third, 1360).y, 0, "and lands at rest");

  // Without a fill the piece rests until its delay is over.
  const delayed = readSpatialKeyframes("gz-rise var(--gz-motion-slow) var(--gz-motion-ease-out) 400ms", "from { opacity: 0; translate: 0 8px; }", tokens);
  assert.deepEqual([delayed.delayMs, delayed.durationMs, delayed.fill], [400, 360, undefined]);
  assert.deepEqual(spatialPoseAt(delayed, 399), SPATIAL_REST);
  assert.deepEqual(spatialPoseAt(delayed, 400), { ...SPATIAL_REST, opacity: 0, y: -8 });
  // Half way through its run (400ms of delay and 180ms of 360ms) it is past nine tenths of the way: the kit's
  // ease-out, where linear would be at half.
  const halfway = spatialPoseAt(delayed, 580);
  assert.ok(halfway.opacity > 0.9 && halfway.y > -0.8, "ease-out at half the run: " + JSON.stringify(halfway));
  assert.deepEqual(halfway, { ...SPATIAL_REST, opacity: halfway.opacity, y: 8 * (halfway.opacity - 1) }, "opacity and translate share the one easing");
  assert.deepEqual(spatialPoseAt(delayed, 760), SPATIAL_REST, "at the end of the run the piece rests, as the rule's last keyframe leaves it");
});

test("every animation the kit plays is read from its own rule, and the few things a pose cannot carry are these", () => {
  assert.equal(played(css).length, 110, "animations components.css plays");
  assert.equal(played(glass).length, 0, "animations glass.css plays");
  assert.equal(shorthands.length, 91, "of them apart");
  const missed = new Map();
  for (const shorthand of shorthands) {
    const read = kitAnimation(shorthand);
    if (read.unsupported) missed.set(shorthand, read.unsupported);
  }
  assert.deepEqual(
    missed,
    new Map([
      ["gz-unfold var(--gz-motion-slow) var(--gz-motion-ease-out)", ["height: 0", "height: var(--radix-accordion-content-height)"]],
      ["gz-fold var(--gz-motion-base) ease-in", ["height: var(--radix-accordion-content-height)", "height: 0"]],
      ["gz-map-march 1.2s linear infinite", ["stroke-dashoffset: -28"]],
      ["gz-reward-pop 560ms var(--gz-motion-ease-bounce) calc(520ms + var(--i, 0) * var(--stagger, 140ms)) both", ["animation: calc(520ms + var(--i, 0) * var(--stagger, 140ms))"]],
      [
        "gz-reward-glow 2.2s ease-in-out calc(1080ms + var(--i, 0) * var(--stagger, 140ms)) infinite",
        [
          "animation: calc(1080ms + var(--i, 0) * var(--stagger, 140ms))",
          "box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent)",
          "box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent)",
        ],
      ],
    ]),
    "an animation of the kit the reader cannot carry in full, or one it has stopped carrying",
  );
});

test("every animation Goozz Spatial plays is one a rule of the kit plays, written as the rule writes it", () => {
  // The shorthand a component hands to kitAnimation, useKitAnimation or SpatialLoop, in its own source.
  const root = fileURLToPath(new URL("../src/spatial", import.meta.url));
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (name === "scratch-spatial.tsx") continue;
      if (name.endsWith(".ts") || name.endsWith(".tsx")) files.push(path);
      else if (!name.includes(".")) walk(path);
    }
  };
  walk(root);
  const written = [];
  for (const file of files) {
    for (const [, asked, looped] of readFileSync(file, "utf8").matchAll(/\b(?:kitAnimation|useKitAnimation)\(\s*"([^"]*)"|<SpatialLoop\s+animation="([^"]*)"/g)) {
      written.push([file.slice(root.length + 1), asked ?? looped]);
    }
  }
  assert.ok(written.length >= 2, "nothing in Goozz Spatial asks for an animation by its rule's shorthand");
  for (const [file, shorthand] of written) {
    assert.ok(shorthands.includes(shorthand), `${file} plays "animation: ${shorthand}", which no rule of the kit plays`);
  }
});

test("the CSS keyword easings are the ones the specification defines", () => {
  assert.deepEqual(SPATIAL_EASINGS, {
    linear: [0, 0, 1, 1],
    ease: [0.25, 0.1, 0.25, 1],
    "ease-in": [0.42, 0, 1, 1],
    "ease-out": [0, 0, 0.58, 1],
    "ease-in-out": [0.42, 0, 0.58, 1],
  });
  assert.deepEqual(readSpatialKeyframes("gz-x 1s cubic-bezier(0.5, 1.8, 0.4, 0.8)", "to { opacity: 0; }", tokens).ease, tokens.motion.easeSpring, "a cubic-bezier() written out is read as it is");
  assert.equal(readSpatialKeyframes("gz-x", "to { opacity: 0; }", tokens).durationMs, 0, "no duration written is none, as in CSS");
  assert.deepEqual(readSpatialKeyframes("gz-x 2s", "to { opacity: 0; }", tokens).ease, SPATIAL_EASINGS.ease, "and no easing written is ease");
  // A rule given whole, with its outer braces, and one given as what stands inside them, read alike.
  const body = "to { rotate: 360deg; }";
  assert.deepEqual(readSpatialKeyframes("gz-spin 0.8s linear infinite", `@keyframes gz-spin { ${body} }`, tokens), readSpatialKeyframes("gz-spin 0.8s linear infinite", body, tokens));
});
