import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateScene,
  parseScene,
  repairScene,
  auditScene,
  capabilities,
} from "../src/creative/schema.ts";
import {
  foundation,
  palettes,
  surfaces,
  formats,
  dimensions,
} from "../src/creative/foundations.ts";
import { worldPlacement, worldMaterials } from "../src/spatial/world-state.ts";
import { recipes, getRecipe, searchRecipes } from "../src/creative/recipes.ts";
import { resolveModules } from "../src/creative/graph.ts";
import { frameTime, active, mixAudio } from "../src/creative/time.ts";
test("all surfaces have valid independent recipes and providers resolve once", () => {
  for (const key of Object.keys(capabilities)) {
    const r = getRecipe(key);
    assert.deepEqual(validateScene(r.scene), []);
    assert.notEqual(r.scene, recipes[key]);
    assert.equal(r.modules.length, new Set(r.modules).size);
  }
  assert.throws(
    () => resolveModules(["SpatialEffects", "ExternalComposer"]),
    /conflicts/,
  );
  assert.throws(
    () =>
      resolveModules(["a"], { a: { requires: ["b"] }, b: { requires: ["a"] } }),
    /Cycle/,
  );
  assert.throws(() => resolveModules(["unknown"]));
});
test("retrieval includes the expected surface on 27 of 30 or more per language", () => {
  const prompts = JSON.parse(
    readFileSync(
      new URL("./fixtures/creative/prompts.json", import.meta.url),
      "utf8",
    ),
  );
  for (const language of ["en", "vi"])
    assert.ok(
      prompts.filter((p) => searchRecipes(p[language]).includes(p.target))
        .length >= 27,
    );
  assert.equal(searchRecipes("đặt bảng điều khiển lên mặt bàn")[0], "ar");
  assert.equal(searchRecipes("poster giấy khổ dọc")[0], "artwork");
  assert.deepEqual(searchRecipes("undetermined"), []);
});
test("caps and bindings reject invalid fields, remote URLs and incompatible nodes", () => {
  for (const bad of [
    { ...recipes.artwork, onClick: "eval" },
    { ...recipes.artwork, format: "constructor" },
    { ...recipes.video, fps: 29 },
    { ...recipes.video, frames: 4000 },
    { ...recipes.app, children: [{ type: "World", preset: "tea-room" }] },
    {
      ...recipes.artwork,
      children: [{ type: "Image", asset: "https://example.org" }],
    },
    {
      ...recipes.game,
      children: [{ type: "Action", label: "test", action: "constructor" }],
    },
    {
      ...recipes.game,
      children: Array(65).fill({ type: "Group", children: [] }),
    },
  ]) {
    assert.ok(validateScene(bad).length);
    assert.throws(() => parseScene(bad));
  }
  let n = { type: "Title", text: "Hi" };
  for (let i = 0; i < 7; i++) n = { type: "Group", children: [n] };
  assert.equal(
    validateScene({ ...recipes.artwork, children: [n] })[0].rule,
    "bounds",
  );
  assert.equal(
    parseScene({ version: 0, surface: "app", layers: recipes.app.children })
      .version,
    1,
  );
});
test("audit is read-only and explicit repair is bounded and reversible", () => {
  const input = {
    ...recipes.video,
    children: [{ type: "Caption", from: -1, until: 303, text: "Hi" }],
  };
  const r = repairScene(input);
  assert.equal(r.changes.length, 2);
  assert.deepEqual(r.issues, []);
  assert.equal(input.children[0].from, -1);
  assert.equal(r.document.children[0].until, 300);
  assert.equal(repairScene({ ...input, unknown: 1 }).changes.length, 0);
  assert.equal(
    auditScene({
      ...recipes.artwork,
      children: [{ type: "Title", text: "a".repeat(60) }],
    })[0].severity,
    "warning",
  );
});
test("exclusive cuts, reverse frame access and trimmed/faded PCM have fixed boundaries", () => {
  for (const fps of [24, 30, 60]) {
    assert.equal(frameTime(fps * 10, fps), 10);
    assert.equal(active(fps, { from: 0, until: fps }), false);
    const samples = new Float32Array(48000).fill(0.5);
    samples[48000 / fps] = 0.75;
    const clip = { from: 1, until: 3, trim: 1, samples };
    const mix = mixAudio([clip], fps, fps);
    assert.equal(mix.length, 48000);
    assert.equal(mix[48000 / fps], 0.75);
    assert.equal(mix[(3 * 48000) / fps], 0);
    const fade = mixAudio([{ ...clip, fadeIn: 1, fadeOut: 1 }], fps, fps);
    assert.equal(fade[48000 / fps], 0);
    assert.equal(fade[(3 * 48000) / fps - 1], 0);
  }
  assert.throws(() => frameTime(-1, 24));
  assert.throws(() => mixAudio([], 8000, 60));
});
test("foundation fallbacks preserve the palette and spatial roughness", () => {
  for (const palette of Object.keys(palettes))
    for (const m of Object.keys(surfaces)) {
      const b = foundation(palette, m, true);
      assert.equal(b.opacity, 1);
      assert.equal(b.grain, 0);
      assert.equal(b.roughness, worldMaterials[m][0]);
    }
  for (const f of Object.keys(formats))
    assert.equal(dimensions(f, 8).outerWidth, formats[f][0] + 16);
});
test("AR preview loses and reacquires a plane, placement stays fixed until reposition", () => {
  let state = "searching";
  for (const [event, next] of [
    ["select", "searching"],
    ["hit", "preview"],
    ["miss", "searching"],
    ["hit", "preview"],
    ["select", "placed"],
    ["miss", "placed"],
    ["select", "searching"],
    ["hit", "preview"],
    ["reset", "searching"],
  ]) {
    state = worldPlacement(state, event);
    assert.equal(state, next);
  }
});
