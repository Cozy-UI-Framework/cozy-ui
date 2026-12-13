// Pure unit tests for Goozz Spatial unified input state machine (Desktop 3D / VR ray / AR / Keyboard)
// and AR placement flow (preview -> place -> reposition).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createArPlacementState,
  createSpatialControlState,
  reduceArPlacement,
  reduceSpatialControl,
} from "../src/spatial/control-state.ts";

test("reduceSpatialControl handles hover, press, release activation and pointer-leave cancel", () => {
  let s = createSpatialControlState();

  // Hover -> Press -> Release on same pointer activates once
  let tr = reduceSpatialControl(s, { type: "pointerEnter" });
  assert.equal(tr.state.phase, "hovered");
  assert.equal(tr.action, "none");

  tr = reduceSpatialControl(tr.state, { type: "pointerDown", pointerId: 7 });
  assert.equal(tr.state.phase, "pressed");
  assert.equal(tr.action, "press");

  // Pointer up from a different pointer id is ignored
  let ignored = reduceSpatialControl(tr.state, { type: "pointerUp", pointerId: 99 });
  assert.equal(ignored.state.phase, "pressed");
  assert.equal(ignored.action, "none");

  tr = reduceSpatialControl(tr.state, { type: "pointerUp", pointerId: 7 });
  assert.equal(tr.state.phase, "hovered");
  assert.equal(tr.action, "activate");

  // Leaving while pressed cancels instead of activating
  tr = reduceSpatialControl(tr.state, { type: "pointerDown", pointerId: 3 });
  assert.equal(tr.action, "press");
  tr = reduceSpatialControl(tr.state, { type: "pointerLeave" });
  assert.equal(tr.state.phase, "idle");
  assert.equal(tr.action, "cancel");
});

test("reduceSpatialControl blocks interaction when disabled or pending and supports keyboard activation", () => {
  let s = createSpatialControlState(false, false);
  const keyOk = reduceSpatialControl(s, { type: "keyActivate" });
  assert.equal(keyOk.action, "activate");

  const pendingState = createSpatialControlState(false, true);
  assert.equal(reduceSpatialControl(pendingState, { type: "pointerDown", pointerId: 1 }).action, "none");
  assert.equal(reduceSpatialControl(pendingState, { type: "keyActivate" }).action, "none");

  // Becoming pending while held down cancels the active press
  let pressed = reduceSpatialControl(s, { type: "pointerDown", pointerId: 1 }).state;
  const synced = reduceSpatialControl(pressed, { type: "sync", disabled: false, pending: true });
  assert.equal(synced.state.phase, "idle");
  assert.equal(synced.action, "cancel");

  // Focus/blur transitions keep keyboard focus separate from pointer hover
  const focused = reduceSpatialControl(s, { type: "focus" });
  assert.equal(focused.state.focused, true);
  assert.equal(focused.state.phase, "idle");
  const blurred = reduceSpatialControl(focused.state, { type: "blur" });
  assert.equal(blurred.state.focused, false);
});

test("reduceArPlacement follows preview -> move -> confirmPlace -> reposition -> reset", () => {
  let ar = createArPlacementState();
  assert.equal(ar.status, "idle");

  ar = reduceArPlacement(ar, { type: "startPreview" });
  assert.equal(ar.status, "preview");

  ar = reduceArPlacement(ar, { type: "movePreview", position: [0.6, 0, -0.4] });
  assert.deepEqual(ar.position, [0.6, 0, -0.4]);

  ar = reduceArPlacement(ar, { type: "confirmPlace" });
  assert.equal(ar.status, "placed");

  // Moving while placed does not drift the locked anchor
  ar = reduceArPlacement(ar, { type: "movePreview", position: [1.5, 0, 1.5] });
  assert.deepEqual(ar.position, [0.6, 0, -0.4]);

  // Reposition re-enters preview cleanly
  ar = reduceArPlacement(ar, { type: "reposition" });
  assert.equal(ar.status, "preview");
  ar = reduceArPlacement(ar, { type: "movePreview", position: [-0.3, 0, 0.2] });
  assert.deepEqual(ar.position, [-0.3, 0, 0.2]);

  ar = reduceArPlacement(ar, { type: "reset" });
  assert.equal(ar.status, "idle");
  assert.deepEqual(ar.position, [0, 0, 0]);
});
