// The timeline helpers are pure: the same time gives the same number. Palette reads tokens.json.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ease, keyframes, lerp, pop, progress, pulse, within } from "../src/lib/timeline.ts";
import { GOOZZ_PALETTES, goozzColor, goozzColors } from "../src/lib/palette.ts";

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test("progress clamps, eases and handles a zero-length span", () => {
  assert.equal(progress(-1, 0, 2), 0);
  assert.equal(progress(1, 0, 2), 0.5);
  assert.equal(progress(9, 0, 2), 1);
  near(progress(1, 0, 2, ease.in), 0.25);
  assert.equal(progress(1, 2, 2), 0);
  assert.equal(progress(2, 2, 2), 1);
});

test("every ease runs from 0 to 1", () => {
  for (const [name, curve] of Object.entries(ease)) {
    near(curve(0), 0, 1e-9);
    near(curve(1), 1, 1e-9);
    assert.ok(Number.isFinite(curve(0.5)), name);
  }
  assert.ok(Math.max(...Array.from({ length: 50 }, (_, i) => ease.back(i / 49))) > 1, "back overshoots");
});

test("pop starts at 0, overshoots and settles at 1; pulse peaks at its time", () => {
  assert.equal(pop(0.9, 1), 0);
  assert.equal(pop(1, 1), 0);
  assert.ok(Math.max(...Array.from({ length: 40 }, (_, i) => pop(1 + i * 0.01, 1))) > 1);
  assert.equal(pop(2, 1), 1);
  assert.equal(pulse(3, 3), 1);
  near(pulse(3.2, 3, 0.15), 0);
  near(pulse(3.05, 3, 0.1), 0.5, 1e-9);
});

test("keyframes hold at the ends and blend numbers and tuples between keys", () => {
  const keys = [
    { at: 0, value: [0, 10] },
    { at: 2, value: [4, 20] },
    { at: 3, value: [4, 0] },
  ];
  assert.deepEqual(keyframes(-1, keys), [0, 10]);
  assert.deepEqual(keyframes(5, keys), [4, 0]);
  assert.deepEqual(keyframes(1, keys, ease.linear), [2, 15]);
  assert.deepEqual(keyframes(2.5, keys, ease.linear), [4, 10]);
  assert.equal(keyframes(1, [{ at: 0, value: 0 }, { at: 2, value: 8 }], ease.linear), 4);
  assert.throws(() => keyframes(0, []));
  assert.equal(lerp(2, 4, 0.5), 3);
  assert.ok(within(1, 1, 2) && !within(2, 1, 2));
});

test("palette colours are the tokens.json colours, for every palette", () => {
  const tokens = JSON.parse(readFileSync(new URL("../src/tokens/tokens.json", import.meta.url), "utf8"));
  assert.deepEqual(GOOZZ_PALETTES, Object.keys(tokens.palettes));
  for (const name of GOOZZ_PALETTES) assert.deepEqual(goozzColors(name), tokens.palettes[name].colors);
  assert.equal(goozzColor("primary"), tokens.palettes.village.colors.primary);
  assert.throws(() => goozzColors("nope"));
});
