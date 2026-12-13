// The Goozz Spatial copy of the moment arithmetic (src/spatial/moment-state.ts) agrees with src/lib/moments.ts, so the
// 2D and 3D moments draw the same picture at the same clock time. The copy only changes its import (./timing for
// ./timeline), so every function is compared over a table of times and options.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-moment-state.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import * as lib from "../src/lib/moments.ts";
import * as local from "../src/spatial/moment-state.ts";

// A dense sweep (every 0.02 s from -0.5 to 4 s) plus the edges, so a changed duration moves a sampled value.
const TIMES = [-1, 5, ...Array.from({ length: 226 }, (_, i) => Math.round((i * 0.02 - 0.5) * 1000) / 1000)];

test("cutInState agrees with the kit over times, sides and timings", () => {
  const timings = [{ at: 0.5 }, { at: 0.5, hold: 2, slideIn: 0.3, slideOut: 0.4 }];
  for (const timing of timings) {
    for (const side of ["left", "right"]) {
      for (const t of TIMES) {
        assert.deepEqual(local.cutInState(t, timing, side), lib.cutInState(t, timing, side), `cutInState(${t}, ${JSON.stringify(timing)}, ${side})`);
      }
    }
  }
  assert.deepEqual(local.cutInState(0.7, { at: 0.5 }), lib.cutInState(0.7, { at: 0.5 }), "default side");
});

test("letterState agrees with the kit over times, indices and options", () => {
  const options = [undefined, { stagger: 0.1, duration: 0.6 }];
  for (const opts of options) {
    for (const index of [0, 1, 3]) {
      for (const t of TIMES) {
        assert.deepEqual(local.letterState(t, 0.5, index, 4, opts), lib.letterState(t, 0.5, index, 4, opts), `letterState(${t}, ${index})`);
      }
    }
  }
});

test("shakeAmount agrees with the kit over charges and thresholds", () => {
  for (const charge of [-0.5, 0, 0.5, 0.7, 0.8, 0.95, 1, 2]) {
    assert.equal(local.shakeAmount(charge), lib.shakeAmount(charge), `shakeAmount(${charge})`);
    assert.equal(local.shakeAmount(charge, 0.4), lib.shakeAmount(charge, 0.4), `shakeAmount(${charge}, 0.4)`);
  }
});

test("shakeOffset agrees with the kit, and zero amount gives exactly zero", () => {
  for (const t of TIMES) {
    for (const amount of [0, 0.25, 1]) {
      assert.deepEqual(local.shakeOffset(t, amount), lib.shakeOffset(t, amount), `shakeOffset(${t}, ${amount})`);
    }
  }
  assert.ok(Object.is(local.shakeOffset(1.3, 0).x, 0) && Object.is(local.shakeOffset(1.3, 0).y, 0), "no -0");
});

test("chargeState agrees with the kit over times and timings", () => {
  const timings = [{ at: 0.2, from: 0.1, to: 1.2 }, { at: 0.2, from: 0.1, to: 1.2, until: 2, nameAt: 0.9 }];
  for (const timing of timings) {
    for (const t of TIMES) {
      assert.deepEqual(local.chargeState(t, timing), lib.chargeState(t, timing), `chargeState(${t}, ${JSON.stringify(timing)})`);
    }
  }
});

test("counterScale and bumpScale agree with the kit, with and without a change", () => {
  for (const t of TIMES) {
    assert.equal(local.counterScale(t), lib.counterScale(t), `counterScale none (${t})`);
    assert.equal(local.counterScale(t, 0.5), lib.counterScale(t, 0.5), `counterScale (${t})`);
    assert.equal(local.counterScale(t, 0.5, 0.6), lib.counterScale(t, 0.5, 0.6), `counterScale 0.6 (${t})`);
    assert.equal(local.bumpScale(t), lib.bumpScale(t), `bumpScale none (${t})`);
    assert.equal(local.bumpScale(t, 0.5), lib.bumpScale(t, 0.5), `bumpScale (${t})`);
    assert.equal(local.bumpScale(t, 0.5, { duration: 0.8, amount: 0.1 }), lib.bumpScale(t, 0.5, { duration: 0.8, amount: 0.1 }), `bumpScale opts (${t})`);
  }
});

test("flashOpacity agrees with the kit for one time, a list of times and options", () => {
  for (const t of TIMES) {
    assert.equal(local.flashOpacity(t, 0.5), lib.flashOpacity(t, 0.5), `flash (${t})`);
    assert.equal(local.flashOpacity(t, [0.5, 1.5], { width: 0.2, peak: 0.6 }), lib.flashOpacity(t, [0.5, 1.5], { width: 0.2, peak: 0.6 }), `flash list (${t})`);
  }
});

test("the copy exports exactly the kit's functions", () => {
  const names = ["cutInState", "letterState", "shakeAmount", "shakeOffset", "chargeState", "counterScale", "bumpScale", "flashOpacity"];
  for (const name of names) assert.equal(typeof local[name], "function", name);
});
