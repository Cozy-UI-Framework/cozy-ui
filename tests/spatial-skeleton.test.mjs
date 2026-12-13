// The kit's skeleton (skeleton-state.ts) held against the rule that draws it (.gz-skeleton in components.css,
// its Liquid Glass half in glass.css) and the 2D component that renders it (src/components/ui/skeleton.tsx):
// the radius and the well of the placeholder, the two sheens it is painted with, and the round its animation
// slides. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssGradient } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { spatialPoseAt } from "../src/spatial/material.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { SKELETON_ANIMATION, SKELETON_GLASS, SKELETON_PLASTIC, SKELETON_SHEEN_SHARE } from "../src/spatial/skeleton-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/skeleton.tsx");
const spatial = source("../src/spatial/components/spatial-skeleton.tsx");

test("the numbers are the ones .gz-skeleton is drawn with", () => {
  plastic.declares(".gz-skeleton", "border-radius: var(--gz-radius-md)", "box-shadow: var(--gz-shadow-well)", "animation: gz-sheen 1.6s ease-in-out infinite");
  // The background is the sheen layer on one image 300% of the box, over the sunken face.
  assert.equal(plastic.declaration(".gz-skeleton", "background"), `${SKELETON_PLASTIC.sheen} 0 0 / 300% 100%, ${SKELETON_PLASTIC.background}`);
  assert.deepEqual([SKELETON_SHEEN_SHARE, tokens.radius.md], [3, 12]);
  // The 2D placeholder is aria-hidden, a div: no role, no control.
  assert.ok(twoDee.includes("aria-hidden"), "the 2D skeleton hides itself from assistive technology");
});

test("each material's sheen is the rule's own layer, read whole", () => {
  // The plastic sheen: transparent to 30%, the surface-top light at 50%, out again at 70%.
  const sheen = cssGradient(SKELETON_PLASTIC.sheen, theme);
  assert.deepEqual([sheen.shape, sheen.angle], ["linear", 100]);
  assert.deepEqual(
    sheen.stops.map((stop) => [stop.color, stop.at.percent]),
    [
      ["rgba(0, 0, 0, 0)", 30],
      ["rgba(255, 250, 240, 0.7)", 50],
      ["rgba(0, 0, 0, 0)", 70],
    ],
  );
  // The glass sheen is the rule's own white one, over the clear fill.
  glass.declares(".gz-skeleton", "background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.45) 50%, transparent 70%) 0 0 / 300% 100%, var(--gz-glass-fill)", "box-shadow: var(--gz-glass-rim)");
  assert.equal(glass.declaration(".gz-skeleton", "background"), `${SKELETON_GLASS.sheen} 0 0 / 300% 100%, var(--gz-glass-fill)`);
  const white = cssGradient(SKELETON_GLASS.sheen, theme);
  assert.deepEqual(
    white.stops.map((stop) => [stop.color, stop.at.percent]),
    [
      ["rgba(0, 0, 0, 0)", 30],
      ["rgba(255, 255, 255, 0.45)", 50],
      ["rgba(0, 0, 0, 0)", 70],
    ],
  );
  // The component paints the rule's words, and lays no sheen of the surface's own under glass.
  assert.ok(spatial.includes("glass ? SKELETON_GLASS.sheen : SKELETON_PLASTIC.sheen"), "the sheen is the rule's own layer for the material");
  assert.ok(spatial.includes('veil={glass ? "fill" : undefined}'), "the glass face is the clear fill");
  assert.ok(spatial.includes("sheen={false}"), "the glass rule names no sheen layer of the surface's own");
});

test("the sheen slides as gz-sheen slides it, over an image 300% of the placeholder", () => {
  for (const material of ["plastic", "glass"]) kitPlays(SKELETON_ANIMATION.sheen, { material });
  assert.equal(plastic.declaration(".gz-skeleton", "animation"), SKELETON_ANIMATION.sheen);
  // From 100% (the image's right edge on the box's right edge) to -50% (a box's width past its left edge):
  // one image is three boxes wide, so the flow runs from -2 boxes to +1.
  const sheen = kitPlays(SKELETON_ANIMATION.sheen);
  const box = { width: 96, height: 20, image: { width: 288, height: 20 } };
  assert.deepEqual([spatialPoseAt(sheen, 0, box).flowX, spatialPoseAt(sheen, 1600, box).flowX, spatialPoseAt(sheen, 800, box).flowX], [-192, 96, -48]);
  assert.deepEqual([spatialPoseAt(sheen, 0, box).flowY, spatialPoseAt(sheen, 1600, box).flowY], [0, 0]);
  // The component hands the rule's shorthand on, and the flow carries it.
  assert.ok(spatial.includes("useSpatialLoop(useKitAnimation(SKELETON_ANIMATION.sheen), { width: wide, height: tall, image })"), "the sheen is the rule's own animation, looped over the extent");
  assert.ok(spatial.includes("<SpatialFlow"), "the sliding layer is a SpatialFlow");
});

test("a placeholder holds the place of content that is not there yet: no mirror, no control", () => {
  assert.ok(!spatial.includes("registerMirror") && !spatial.includes("useSpatialControl"), "the placeholder takes no place on the mirror, as the 2D one is aria-hidden");
  // The page says where the placeholder stands, and what it does not carry.
  const entry = source("../src/docs/entries/spatial-skeleton.ts");
  assert.ok(entry.includes('section: "Feedback"'), "skeleton is a Feedback page, as in the 2D sidebar");
  assert.ok(entry.includes("order: 40"), "the skeleton stands after the progress of its section");
  assert.ok(entry.includes("not carried"), "the page names what is not carried");
});
