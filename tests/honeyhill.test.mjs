import test from "node:test";
import assert from "node:assert/strict";
import {
  race,
  course,
  wrap,
  length,
  standings,
  boxes,
  pads,
  ramps,
  items,
} from "../src/docs/honeyhill/race.ts";
function advance(g, n) {
  for (let i = 0; i < n; i++) g.step(1 / 90);
}
test("the loop closes and distance sampling keeps speeds uniform", () => {
  assert.deepEqual(course(0), course(length));
  assert.equal(wrap(-1), length - 1);
  for (let i = 0; i < length; i++) {
    const p = course(i),
      q = course(i + 1);
    const d = Math.hypot(p.x - q.x, p.z - q.z);
    assert.ok(d > 0.9 && d < 1.13);
  }
});
test("countdown locks cars, drift release spends charge and boost expires", () => {
  const g = race(1, 3, 2);
  advance(g, 180);
  assert.equal(g.me.s, 0);
  advance(g, 200);
  g.keys.add("d");
  g.keys.add("shift");
  advance(g, 48);
  assert.equal(g.tier, 1);
  g.keys.clear();
  advance(g, 1);
  assert.ok(g.me.boost > 0);
  assert.equal(g.tier, 0);
  advance(g, 110);
  assert.equal(g.me.boost, 0);
});
test("the same lane can collect, use, jump and boost", () => {
  const g = race(0, 0, 2);
  g.time = 0;
  g.me.v = 36;
  for (const marker of [boxes[0], pads[0], ramps[0]]) {
    g.me.s = marker - 0.1;
    g.step(1 / 90);
    if (marker === boxes[0]) {
      assert.equal(g.item, items[0]);
      g.use();
      assert.equal(g.item, "");
      assert.ok(g.me.boost);
      g.me.boost = 0;
    }
    if (marker === pads[0]) assert.ok(g.me.boost);
  }
  assert.ok(g.me.air > 0);
  advance(g, 110);
  assert.equal(g.me.air, 0);
});
test("a shield absorbs contact, pollen slows the nearest rival ahead", () => {
  const g = race();
  g.time = 0;
  g.item = items[1];
  g.use();
  const rival = g.cars[1];
  rival.s = g.me.s + 0.5;
  rival.x = g.me.x;
  g.step(1 / 90);
  assert.equal(g.me.stun, 0);
  g.item = items[2];
  g.use();
  assert.equal(rival.stun, 1.7);
});
test("the three modes finish, freeze the result and reward active driving", () => {
  for (const mode of [0, 1, 2]) {
    const g = race(0, 0, mode);
    assert.equal(g.cars.length, mode === 2 ? 1 : 8);
    advance(g, 9000);
    assert.ok(g.done);
    assert.equal(g.lap, mode === 0 ? 3 : 1);
    assert.equal(standings(g).indexOf(g.me) + 1, g.place);
    const time = g.time;
    advance(g, 90);
    assert.equal(time, g.time);
    if (mode === 0) {
      assert.ok(g.place > 1);
      const pilot = race();
      for (let i = 0; i < 9000 && !pilot.done; i++) {
        pilot.keys.clear();
        if (Math.abs(pilot.me.x) > 0.7)
          pilot.keys.add(pilot.me.x > 0 ? "a" : "d");
        pilot.use();
        pilot.step(1 / 90);
      }
      assert.equal(pilot.place, 1);
    }
  }
});
