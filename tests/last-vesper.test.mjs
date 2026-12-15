import test from "node:test";
import assert from "node:assert/strict";
import { duel, souls } from "../src/docs/vesper/duel.ts";
function advance(g, t) {
  for (let i = 0; i < Math.round(t * 120); i++) g.tick(1 / 120, false);
}
function close(id = 0) {
  const g = duel(id, (id + 1) % 6);
  g.a.x = 400;
  g.b.x = 518;
  return g;
}
test("perfect parry, late guard and third strike", () => {
  const g = close();
  g.act(g.b, "guard");
  g.act(g.a, "strike");
  advance(g, 0.2);
  assert.equal(g.b.hp, 100);
  assert.ok(g.a.stun);
  advance(g, 0.8);
  g.act(g.a, "strike");
  advance(g, 0.6);
  assert.equal(g.b.hp, 98);
  g.b.guard = false;
  for (let i = 0; i < 3; i++) {
    g.b.x = g.a.x + 120;
    g.act(g.a, "strike");
    advance(g, 0.51);
  }
  assert.equal(g.a.chain, 3);
  assert.equal(g.b.hp, 54);
});
test("dash evades contact, specials go on cooldown and rites consume ink", () => {
  const g = close();
  g.act(g.b, "strike");
  g.act(g.a, "dash");
  advance(g, 0.2);
  assert.equal(g.a.hp, 100);
  g.act(g.a, "spell");
  advance(g, 1);
  assert.ok(g.a.spellCD);
  assert.equal(g.act(g.a, "rite"), false);
  g.a.ink = 100;
  assert.ok(g.act(g.a, "rite"));
  assert.equal(g.a.ink, 0);
  const t = g.time;
  advance(g, 0.5);
  assert.equal(g.time, t);
});
test("each spell has its own effect", () => {
  for (let i = 0; i < 6; i++) {
    const g = close(i);
    g.a.hp = 68;
    if (i === 3) g.b.guard = true;
    g.act(g.a, "spell");
    advance(g, 0.43);
    assert.ok(g.b.hp < 90);
    assert.ok(
      [
        g.a.x > 400,
        g.b.hp === 76,
        g.a.hp === 80,
        !g.b.guard,
        g.b.slow > 0,
        g.b.ink < 20,
      ][i],
      souls[i].name,
    );
  }
});
test("all thirty pairings resolve once and remain inside the arena", () => {
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++)
      if (i !== j) {
        let wins = 0;
        const g = duel(i, j, 0, (k) => {
          if (k === "win") wins++;
        });
        g.direction = 1;
        for (let n = 0; n < 1800 && !g.ended; n++) {
          if (n % 4 === 0) g.act(g.a, "strike");
          g.tick(1 / 60, false);
          assert.ok(g.b.x - g.a.x >= 85.999 && g.a.x >= 74 && g.b.x <= 926);
        }
        advance(g, 2);
        assert.equal(wins, 1);
      }
});
test("time can expire in a draw or loss", () => {
  const g = close();
  g.time = 0.01;
  advance(g, 0.1);
  assert.equal(g.ended, "draw");
  const h = close();
  h.time = 0.01;
  h.a.hp = 1;
  advance(h, 0.1);
  assert.equal(h.ended, "loss");
});

test("the camera keeps the stage and both fighters in frame across a rite and a sudden retreat", () => {
  const g = close();
  for (const [left, right] of [
    [74, 160],
    [840, 926],
    [74, 926],
  ]) {
    g.a.x = left;
    g.b.x = right;
    g.cinema = 0.65;
    for (let i = 0; i < 60; i++) {
      g.tick(1 / 120, false);
      const { x, z } = g.camera;
      assert.ok(500 + (g.a.x - x) * z >= 73.99);
      assert.ok(500 + (g.b.x - x) * z <= 926.01);
    }
    if (right - left < 100) assert.ok(g.camera.z > 1.3);
    else assert.equal(g.camera.z, 1);
  }
});
