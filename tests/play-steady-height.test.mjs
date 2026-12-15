import test from "node:test";
import assert from "node:assert/strict";
import { nextSteady } from "../src/play/steady-height.ts";

test("Safari's bars collapsing and coming back do not resize the player", () => {
  let s = nextSteady(null, 844, 340);
  for (const h of [390, 340, 390, 365, 340]) s = nextSteady(s, 844, h);
  assert.deepEqual(s, { width: 844, height: 340 });
});

test("started with the bars collapsed, the player shrinks once when they come back, then stays", () => {
  let s = nextSteady(null, 390, 760);
  s = nextSteady(s, 390, 664);
  assert.equal(s.height, 664);
  s = nextSteady(s, 390, 760);
  assert.equal(s.height, 664);
});

test("turning the phone takes the new height", () => {
  let s = nextSteady(null, 390, 664);
  s = nextSteady(s, 844, 340);
  assert.deepEqual(s, { width: 844, height: 340 });
  s = nextSteady(s, 390, 700);
  assert.deepEqual(s, { width: 390, height: 700 });
});
