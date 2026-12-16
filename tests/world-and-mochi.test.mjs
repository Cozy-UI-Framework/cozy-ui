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

import { Spring, dimple } from "../src/docs/mochi/spring.ts";

test("mochi inverts the front, retains a lip and never crosses the back", () => {
  for (let j = 0; j <= 100; j++) {
    const z = j / 100;
    assert.ok(dimple(-z, 1) === -z);
    assert.ok(dimple(z, 1.2) >= -z);
  }
  assert.ok(dimple(1, 1) < 0 && dimple(0.5, 1) > 0);
});

test("mochi springs settle across frame rates and respect reduced motion", () => {
  for (const fps of [15, 30, 60, 120]) {
    const spring = new Spring();
    for (let i = 0; i < fps * 2; i++) spring.step(1, 1 / fps, false, 530, 26);
    assert.equal(spring.value, 1);
    spring.step(0, 5, false);
    assert.ok(Math.abs(spring.value) < 1);
    assert.equal(spring.step(0, 0.01, true), 0);
    assert.equal(spring.speed, 0);
  }
});

import { toys, zones, fresh, trigger } from "../src/docs/mochi/collection.ts";

test("each new toy has independent hit regions and resettable gestures", () => {
  assert.equal(toys.length, 6);
  for (let id = 1; id < toys.length; id++) {
    const s = fresh(id);
    assert.equal(s.hits.length, [0, 1, 9, 8, 9, 7][id]);
    zones(id).forEach(([x,y,w,h], i) => {
      assert.ok(Math.abs(x) + w/2 <= 50 && Math.abs(y) + h/2 <= 50);
      trigger(s, i);
      assert.equal(s.hits[i], 1);
      assert.equal(s.toggles[i], [2,4,5].includes(id));
      trigger(s, i);
      assert.equal(s.toggles[i], false);
    });
    assert.ok(fresh(id).hits.every(n => n === 0));
  }
});

import { stretchWeight } from "../src/docs/mochi/spring.ts";
test("jelly deformation follows the grip, keeps the base anchored and stays bounded", () => {
  assert.equal(stretchWeight(0, -33, 0, -33), 0);
  assert.equal(stretchWeight(12, 9, 12, 9), 1);
  assert.ok(stretchWeight(-18, 9, 12, 9) < stretchWeight(18, 9, 12, 9));
  for (let i = -40; i <= 40; i++) {
    const w = stretchWeight(i, -i, 7, -5);
    assert.ok(w >= 0 && w <= 1);
  }
});
