import { test } from "node:test";
import assert from "node:assert/strict";
import {
  worldView,
  worldBudget,
  worldParticle,
  snapWorld,
  worldMaterials,
} from "../src/spatial/world-state.ts";
import { flavours, popSweet, nextSweet } from "../src/docs/mochi/rules.ts";

test("each flavour clears exactly once per sweet and rejects out-of-order taps", () => {
  for (let i = 0; i < flavours.length; i++) {
    let seen = [];
    for (let j = 0; j < 8; j++) {
      const target = nextSweet(i, seen) ?? j;
      if (i > 0) assert.equal(popSweet(i, seen, (target + 1) % 8), seen);
      seen = popSweet(i, seen, target);
      assert.equal(popSweet(i, seen, target), seen);
    }
    assert.equal(new Set(seen).size, 8);
  }
});
test("spatial budgets and tracking respect the stage", () => {
  assert.deepEqual(worldBudget("high", false, true), worldBudget("low"));
  assert.deepEqual(worldBudget("high", true), worldBudget("low"));
  assert.equal(Object.keys(worldMaterials).length, 7);
  assert.equal(snapWorld(0.74, 0.25), 0.75);
  const a = worldView("follow", 3, 1, [0, 0, 0]),
    b = worldView("follow", 3, 1, [2, 0, 1]);
  assert.equal(b[0], a[0] + 2);
  assert.equal(b[2], a[2] + 1);
  assert.ok(worldView("orbit", 0, 0.5)[2] > worldView("orbit", 0, 1)[2]);
});
test("weather and motion sample the same frame after reverse seeking", () => {
  for (const kind of ["snow", "rain", "leaves", "fireflies", "burst"]) {
    const at = (t) => [worldView("cinematic", t, 1), worldParticle(5, t, kind)];
    const first = at(0.4);
    assert.notDeepEqual(at(0.7), first);
    assert.deepEqual(at(0.4), first);
  }
  assert.equal(worldParticle(0, 1, "burst").size, 0);
});
