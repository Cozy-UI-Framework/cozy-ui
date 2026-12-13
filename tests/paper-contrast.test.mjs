// Unit tests for the Paper label-safety solve (src/paper/contrast.ts): WCAG ratio, CTA target, direction of the solve.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { CTA_CONTRAST, contrast, labelSafe, relL } from "../src/paper/contrast.ts";

const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];
const PINK = [246, 168, 186];

test("WCAG contrast: black on white is 21", () => {
  assert.ok(Math.abs(contrast(BLACK, WHITE) - 21) < 1e-9);
  assert.ok(Math.abs(contrast(WHITE, BLACK) - 21) < 1e-9);
  assert.ok(Math.abs(relL(WHITE) - 1) < 1e-9);
});

test("the CTA target is 6", () => {
  assert.equal(CTA_CONTRAST, 6);
});

test("labelSafe returns the fill unchanged when it already meets the target", () => {
  const fill = [20, 20, 30];
  assert.equal(labelSafe(fill, WHITE), fill);
});

test("labelSafe darkens a mid-pink fill under a white label until it reaches 6:1", () => {
  const out = labelSafe(PINK, WHITE);
  assert.ok(contrast(out, WHITE) >= 6, `contrast ${contrast(out, WHITE)}`);
  assert.ok(relL(out) < relL(PINK), "should only get darker");
  for (const v of out) assert.ok(v >= 0 && v <= 255);
});

test("labelSafe lightens the fill under a near-black label", () => {
  const dark = [40, 40, 60];
  const out = labelSafe(dark, [10, 10, 20]);
  assert.ok(contrast(out, [10, 10, 20]) >= 6);
  assert.ok(relL(out) > relL(dark), "should get lighter");
});

test("a lower target changes less than the 6:1 default", () => {
  const at6 = labelSafe(PINK, WHITE);
  const at45 = labelSafe(PINK, WHITE, 4.5);
  assert.ok(relL(at45) >= relL(at6), "4.5 must stop earlier (lighter) than 6");
  assert.ok(contrast(at45, WHITE) >= 4.5);
});
