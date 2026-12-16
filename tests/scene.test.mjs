import { test } from "node:test";
import assert from "node:assert/strict";
import { sceneCamera, sceneParticles } from "../src/lib/scene-math.ts";

test("preset shots loop and keep the unit-depth image in frame", () => {
  for (const shot of ["pan", "orbit", "dolly", "follow", "still"]) {
    const opts = { shot, loop: true, focus: { x: -100, y: 1000, z: 4 } };
    assert.deepEqual(sceneCamera(0, opts), sceneCamera(8, opts));
    for (let i = 0; i <= 80; i++) {
      const { x, y, z } = sceneCamera(i / 10, opts);
      assert.ok(Math.min(x, y, 1000 - x, 1000 - y) >= 500 / z - 1e-8);
    }
  }
  assert.equal(sceneCamera(2, { shot: "follow", focus: { x: 570 } }).x, 570);
  assert.ok(
    sceneCamera(8, { shot: "pan" }).x > sceneCamera(0, { shot: "pan" }).x,
  );
});

test("seeded fields support arbitrary frame order, loops and budgets", () => {
  for (const kind of ["rain", "leaves", "snow", "fireflies", "burst"]) {
    const opts = { kind, duration: 3, count: 500, seed: 31 };
    const sample = sceneParticles(0.5, opts);
    assert.equal(sample.length, 120);
    assert.deepEqual(sceneParticles(-1, opts), []);
    assert.deepEqual(sceneParticles(3.5, opts), kind === "burst" ? [] : sample);
    assert.deepEqual(
      sceneParticles(0.5, { ...opts, quality: "low" }),
      sample.slice(0, 24),
    );
    assert.notDeepEqual(sceneParticles(0.5, { ...opts, seed: 32 }), sample);
    assert.deepEqual(sceneParticles(0.5, opts), sample);
  }
});

test("invalid numeric inputs cannot propagate into styles", () => {
  const values = [
    sceneCamera(NaN, { focus: { z: NaN, x: Infinity } }),
    ...sceneParticles(1, { wind: NaN, duration: Infinity }),
  ];
  for (const item of values)
    assert.ok(Object.values(item).every(Number.isFinite));
});
