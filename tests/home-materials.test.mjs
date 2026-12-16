// The home page's materials list: the switch and the stage read it, so Paper goes live by one entry.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_MATERIAL, MATERIALS, readyMaterials, soonMaterials } from "../src/docs/pages/home/materials-data.ts";

test("materials have unique ids and known data-material values", () => {
  assert.equal(new Set(MATERIALS.map((m) => m.id)).size, MATERIALS.length);
  for (const m of MATERIALS) assert.ok(["plastic", "glass", "paper", "business"].includes(m.attr), m.id);
});

test("the default material is ready, and Original, Liquid Glass and Paper are live", () => {
  assert.ok(readyMaterials().some((m) => m.id === DEFAULT_MATERIAL));
  for (const id of ["plastic", "glass", "paper", "business"]) assert.equal(MATERIALS.find((m) => m.id === id)?.status, "ready", id);
});

test("ready and soon partition the list", () => {
  assert.equal(readyMaterials().length + soonMaterials().length, MATERIALS.length);
});

test("one entry turns a soon material on", () => {
  const soon = { ...MATERIALS[0], id: "future", status: "soon" };
  assert.equal(soonMaterials([soon]).length, 1);
  assert.equal(readyMaterials([{ ...soon, status: "ready" }]).length, 1);
});
