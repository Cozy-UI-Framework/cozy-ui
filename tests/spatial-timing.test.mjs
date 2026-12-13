// The Goozz Spatial copy of the timing helpers (src/spatial/timing.ts) agrees with src/lib/timeline.ts, so the two
// cannot drift: the foundation cannot import the kit's own module, and the copy is what the props and the camera are drawn with.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-timing.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import * as lib from "../src/lib/timeline.ts";
import * as local from "../src/spatial/timing.ts";

const CURVES = ["linear", "in", "out", "inOut", "back"];
const XS = [-0.5, 0, 0.1, 0.25, 0.5, 0.75, 0.9, 1, 1.5];
const TS = [-1, 0, 0.2, 0.5, 1, 1.4, 3];
const NUMBER_TRACK = [
  { at: 0, value: 0 },
  { at: 1, value: 10 },
  { at: 3, value: -4 },
];
const TUPLE_TRACK = [
  { at: 0, value: [0, 0, 0] },
  { at: 2, value: [1, 2, 3] },
];
const KEY_TIMES = [-1, 0, 0.5, 1, 2, 2.5, 4];

test("every ease agrees with the kit's curve", () => {
  for (const curve of CURVES) {
    for (const x of XS) {
      assert.equal(local.ease[curve](x), lib.ease[curve](x), `${curve}(${x})`);
    }
  }
});

test("progress agrees with the kit, default and eased", () => {
  for (const t of TS) {
    assert.equal(local.progress(t, 0.5, 1.5), lib.progress(t, 0.5, 1.5), `progress(${t})`);
    assert.equal(local.progress(t, 0.5, 1.5, local.ease.out), lib.progress(t, 0.5, 1.5, lib.ease.out), `progress out (${t})`);
  }
});

test("pop agrees with the kit, default and non-default duration", () => {
  for (const t of TS) {
    assert.equal(local.pop(t, 0.5), lib.pop(t, 0.5), `pop(${t})`);
    assert.equal(local.pop(t, 0.5, 0.6), lib.pop(t, 0.5, 0.6), `pop 0.6 (${t})`);
  }
});

test("pulse agrees with the kit, default and non-default width", () => {
  for (const t of TS) {
    assert.equal(local.pulse(t, 0.5), lib.pulse(t, 0.5), `pulse(${t})`);
    assert.equal(local.pulse(t, 0.5, 0.4), lib.pulse(t, 0.5, 0.4), `pulse 0.4 (${t})`);
  }
});

test("keyframes agree with the kit for number and tuple tracks, default and eased", () => {
  for (const t of KEY_TIMES) {
    assert.equal(local.keyframes(t, NUMBER_TRACK), lib.keyframes(t, NUMBER_TRACK), `number ${t}`);
    assert.equal(local.keyframes(t, NUMBER_TRACK, local.ease.out), lib.keyframes(t, NUMBER_TRACK, lib.ease.out), `number out ${t}`);
    assert.deepEqual(local.keyframes(t, TUPLE_TRACK), lib.keyframes(t, TUPLE_TRACK), `tuple ${t}`);
    assert.deepEqual(local.keyframes(t, TUPLE_TRACK, local.ease.out), lib.keyframes(t, TUPLE_TRACK, lib.ease.out), `tuple out ${t}`);
  }
});

test("lerp3 blends each axis", () => {
  assert.deepEqual(local.lerp3([0, 0, 0], [2, 4, 6], 0.5), [1, 2, 3]);
});

test("keyframes needs at least one key", () => {
  assert.throws(() => local.keyframes(0, []));
});
