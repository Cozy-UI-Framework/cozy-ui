// The round tree of Goozz Spatial held against its foundation and its page: the component assembles the kit's materials
// and decides no colour of its own, its defaults are the ones the page states, every prop has a row on the page, the
// sway reads time only when it is on, and the three tones give three greens. The page is read as text, as the other
// Spatial tests read theirs, so this file stays dependency-free.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { treePaint } from "../src/spatial/prop-look.ts";
import { SPATIAL_DEFAULT_PALETTE } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const component = source("../src/spatial/components/spatial-tree.tsx");
const entry = source("../src/docs/entries/spatial-tree.ts");
/** The code, not what it says about itself: block and line comments are left out. */
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** The names of the fields of `export type Name = { … }`, however the body is laid out (one line or many). */
function fieldsOf(text, name) {
  const head = `export type ${name} = {`;
  const start = text.indexOf(head);
  assert.ok(start >= 0, `${name} is declared`);
  const body = code(text.slice(start + head.length));
  return body
    .slice(0, body.indexOf("};"))
    .split(/[;\n]/)
    .map((line) => line.trim().match(/^(\w+)\??:/)?.[1])
    .filter(Boolean);
}

/** The names of the rows of `props` on the page: each row opens with its `name`. */
const rowNames = [...entry.matchAll(/\{ name: "([^"]+)"/g)].map((match) => match[1]);

test("the component assembles the kit's materials and decides no colour of its own", () => {
  const stripped = code(component);
  assert.ok(!stripped.includes('"#'), "no colour literal");
  assert.ok(!/\brgba?\(/.test(stripped), "no rgb() colour");

  const materials = [...new Set(stripped.match(/\w*Material\w*/g) ?? [])].sort();
  assert.deepEqual(materials, ["SpatialLitMaterial", "SpatialUnlitMaterial"], "only the two kit materials are used");

  const imports = [...stripped.matchAll(/from "([^"]+)"/g)].map((match) => match[1]).sort();
  assert.deepEqual(imports, ["../clock", "../materials", "../prop-look", "../theme", "react"]);

  for (const fragment of ["treePaint(colors, tone)", "useSpatialTime(t, { active: sway > 0 })"]) {
    assert.ok(stripped.includes(fragment), `the component uses ${fragment}`);
  }
  assert.ok(component.trimEnd().endsWith("export { SpatialTree };"), "it ends with the export line the collect script reads");
});

test("the API defaults are the ones the page states", () => {
  for (const fragment of ["position = [0, 0, 0]", "scale = 1", "tone = 0", "sway = 0", "shadow = true"]) {
    assert.ok(component.includes(fragment), `default ${fragment}`);
  }
});

test("the page matches the component", () => {
  const field = (key) => entry.match(new RegExp(`^\\s+${key}: "([^"]+)"`, "m"))?.[1];
  assert.equal(field("slug"), "spatial-tree");
  assert.equal(field("file"), "spatial-tree");
  assert.equal(field("title").replace(/\s+/g, ""), "SpatialTree");
  assert.equal(field("section"), "Props & camera");
  assert.equal(entry.match(/^\s+order: (\d+),/m)?.[1], "20", "the page is order 20");
  assert.ok(/card: \{\s*what: "[^"]+",\s*props: "[^"]+"/.test(entry), "the overview card is written");
  assert.ok(field("short").length > 0, "the registry line is written");

  const propsKeys = fieldsOf(component, "SpatialTreeProps");
  assert.deepEqual(propsKeys, ["t", "position", "scale", "tone", "sway", "shadow"]);
  for (const key of propsKeys) assert.ok(rowNames.includes(key), `the page documents the prop ${key}`);

  assert.match(entry, /examples: \[\s*\{\s*id: "spatial-tree-demo"/, "the first example is the demo");
  const demo = new URL("../src/docs/examples/spatial-tree-demo.tsx", import.meta.url);
  assert.ok(existsSync(demo), "the demo file exists");
  assert.ok(readFileSync(demo, "utf8").includes("SpatialDemoFrame"), "the demo is in the demo frame");
});

test("the three tones give three greens, and the tone wraps", () => {
  const leaves = [0, 1, 2].map((tone) => treePaint(SPATIAL_DEFAULT_PALETTE, tone).leaf);
  assert.equal(new Set(leaves).size, 3, `three different leaf colours, got ${leaves.join(", ")}`);
  assert.equal(treePaint(SPATIAL_DEFAULT_PALETTE, 3).leaf, leaves[0], "tone 3 is tone 0");
  assert.equal(treePaint(SPATIAL_DEFAULT_PALETTE, -1).leaf, leaves[2], "tone -1 is tone 2");
});
