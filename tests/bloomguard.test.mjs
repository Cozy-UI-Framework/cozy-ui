import test from "node:test";
import assert from "node:assert/strict";
import { match, roster, laneZ } from "../src/docs/bloomguard/game.js";

test("Every draft gives both teams a hero and tower per lane", () => {
  for (const [i, h] of roster.entries())
    for (let j = 0; j < 3; j++) {
      const g = match(undefined, i, j);
      assert.equal(g.p.name, h.name);
      assert.equal(g.p.lane, j);
      for (const team of [0, 1]) {
        for (const type of ["hero", "tower"]) {
          const units = g.units.filter(
            (u) => u.team === team && u.type === type,
          );
          assert.deepEqual(
            units.map((u) => u.lane),
            type === "hero" ? [0, 1, 2, 0, 2] : [0, 1, 2],
          );
          if (type === "hero")
            assert.equal(new Set(units.map((u) => u.name)).size, 5);
        }
      }
      g.started = true;
      g.travel((j + 1) % 3);
      assert.equal(g.dest.z, laneZ((j + 1) % 3, 0));
    }
});
test("Shop, respawn and cooldowns", () => {
  const g = match();
  g.buy(0);
  assert.equal(g.gear[0], 0);
  g.gold = 100;
  g.buy(0);
  assert.equal(g.gold, 0);
  assert.equal(g.gear[0], 1);
  g.p.hp = 1;
  g.cast(2);
  let healed = g.p.hp;
  assert.ok(healed > 1);
  g.cast(2);
  assert.equal(g.p.hp, healed);
  g.p.hp = 0;
  g.p.respawn = 0.01;
  g.step(0.02);
  assert.ok(g.p.hp > 0);
});
test("Every role can push to victory and unattended enemies can win", () => {
  for (let j = 0; j < 4; j++) {
    const g = match(undefined, j % 3, j % 3);
    for (let i = 0; i < 7500 && !g.end; i++) {
      if (j !== 3) {
        g.vector = [
          1,
          g.p.x > 14 ? Math.sign(-g.p.z) : Math.sign(14 * (j - 1) - g.p.z),
        ];
        if (i % 12 === 0) {
          [0, 2, 3].forEach(g.cast);
          [0, 2, 1].forEach(g.buy);
        }
      }
      g.step(1 / 30);
    }
    assert.equal(g.end, j === 3 ? "Defeat" : "Victory");
    assert.ok(g.towers(j === 3 ? 0 : 1) < 3);
  }
});
test("Brush breaks vision and focus until a scout enters", () => {
  const g = match();
  g.started = true;
  const enemy = g.units.find((a) => a.team === 1 && a.type === "hero");
  g.units = [g.p, enemy];
  Object.assign(enemy, { x: 4, z: 6 });
  Object.assign(g.p, { x: 0, z: 6 });
  assert.equal(g.visible(enemy), false);
  g.attack("hero");
  assert.equal(g.focus, undefined);
  g.p.x = 3;
  assert.ok(g.visible(enemy));
  g.attack("hero");
  assert.equal(g.focus, enemy);
});
test("Aimed dash, interrupted recall, base return and rank spending", () => {
  const g = match();
  g.units = [g.p];
  g.cast(1, { x: 0, z: 1 });
  assert.equal(g.p.z, 1 + g.hero.dash);
  g.home();
  g.vector = [1, 0];
  g.step(0.02);
  assert.equal(g.recall, 0);
  g.vector = [0, 0];
  g.home();
  for (let i = 0; i < 181; i++) g.step(1 / 60);
  assert.equal(g.p.x, -23);
  g.points = 1;
  g.upgrade(3);
  g.upgrade(3);
  assert.equal(g.ranks[3], 2);
});
test("Lotus King grants a timed team buff and returns", () => {
  const g = match();
  const boss = g.units.find((a) => a.boss);
  g.units = g.units.filter((a) => a === boss || (a.type === "hero" && !a.team));
  g.p.x = 0;
  g.p.z = 5;
  boss.hp = 1;
  g.cast(0, { x: 0, z: 2 });
  assert.ok(g.p.bless > 0);
  assert.equal(boss.hp, 0);
  boss.respawn = 0.01;
  g.step(0.02);
  assert.equal(boss.hp, boss.max);
});
