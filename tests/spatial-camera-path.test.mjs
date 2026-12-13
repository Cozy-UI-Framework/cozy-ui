// The keyed camera of Goozz Spatial held against its foundation, its page and its demo: the component assigns the camera
// from the pure arithmetic of camera-state and draws nothing, every prop has a row on the page, and the grove demo keeps
// its camera at least 0.6 metres from every tree on the way between its keys. The page and the demo are read as text,
// as the other Spatial tests read theirs, so this file stays dependency-free.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const component = source("../src/spatial/components/spatial-camera-path.tsx");
const entry = source("../src/docs/entries/spatial-camera-path.ts");
const demoPath = "../src/docs/examples/spatial-camera-path-demo.tsx";
const demo = source(demoPath);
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

test("the component assigns the camera from the pure arithmetic and draws nothing", () => {
  const stripped = code(component);
  assert.ok(!stripped.includes('"#'), "no colour literal");
  assert.ok(!/\brgba?\(/.test(stripped), "no rgb() colour");
  assert.ok(!/Material/.test(stripped), "no material is used");

  const imports = [...stripped.matchAll(/from "([^"]+)"/g)].map((match) => match[1]).sort();
  assert.deepEqual(imports, ["../camera-state", "../clock", "@react-three/fiber", "react", "three"]);

  for (const fragment of ["cameraFrame(time, keys", "useSpatialTime(t, { rest: last, active: enabled })", "lens.lookAt"]) {
    assert.ok(stripped.includes(fragment), `the component uses ${fragment}`);
  }
  assert.match(stripped, /\}\);\s*return null;/, "the camera is set in an effect and the component renders nothing");
  assert.ok(component.trimEnd().endsWith("export { SpatialCameraPath };"), "it ends with the export line the collect script reads");
});

test("the API defaults are the ones the page states", () => {
  for (const fragment of ['portrait = "auto"', "enabled = true"]) {
    assert.ok(component.includes(fragment), `default ${fragment}`);
  }
});

test("the page matches the component", () => {
  const field = (key) => entry.match(new RegExp(`^\\s+${key}: "([^"]+)"`, "m"))?.[1];
  assert.equal(field("slug"), "spatial-camera-path");
  assert.equal(field("file"), "spatial-camera-path");
  assert.equal(field("title").replace(/\s+/g, ""), "SpatialCameraPath");
  assert.equal(field("section"), "Props & camera");
  assert.equal(entry.match(/^\s+order: (\d+),/m)?.[1], "30", "the page is order 30");
  assert.ok(/card: \{\s*what: "[^"]+",\s*props: "[^"]+"/.test(entry), "the overview card is written");
  assert.ok(field("short").length > 0, "the registry line is written");

  const propsKeys = fieldsOf(component, "SpatialCameraPathProps");
  assert.deepEqual(propsKeys, ["keys", "t", "shakes", "portrait", "enabled", "loop"]);
  for (const key of propsKeys) assert.ok(rowNames.includes(key), `the page documents the prop ${key}`);
  for (const key of ["keys[].at", "keys[].position", "keys[].target", "keys[].fov", "shakes[].at", "shakes[].amount", "shakes[].width"]) {
    assert.ok(rowNames.includes(key), `the page documents the row ${key}`);
  }

  assert.match(entry, /examples: \[\s*\{\s*id: "spatial-camera-path-demo"/, "the first example is the demo");
  const file = new URL(demoPath, import.meta.url);
  assert.ok(existsSync(file), "the demo file exists");
  assert.ok(demo.includes("SpatialDemoFrame"), "the demo is in the demo frame");
});

test("the demo drives the camera from the clock and hands the orbit over", () => {
  for (const fragment of ["SpatialClock", "enabled: !ride", "SpatialCameraPath", "SpatialLabel", "SpatialTree", "Slider"]) {
    assert.ok(demo.includes(fragment), `the demo uses ${fragment}`);
  }
  assert.ok(!demo.includes(" t={"), "no piece is given a t of its own: the clock sets the time");
});

test("the camera keeps 0.6 metres from every tree between its keys", () => {
  const keysBlock = demo.slice(demo.indexOf("const KEYS"), demo.indexOf("];", demo.indexOf("const KEYS")));
  const times = [...keysBlock.matchAll(/at: (-?[\d.]+)/g)].map((match) => Number(match[1]));
  const positions = [...keysBlock.matchAll(/position: \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].map((match) => match.slice(1).map(Number));
  assert.equal(times.length, 6, "six keys");
  assert.equal(positions.length, 6, "six positions");
  for (let i = 1; i < times.length; i++) assert.ok(times[i] >= times[i - 1], "keys are sorted by time");

  const groveBlock = demo.slice(demo.indexOf("const GROVE"), demo.indexOf("];", demo.indexOf("const GROVE")));
  const trees = [...groveBlock.matchAll(/\[(-?[\d.]+), (-?[\d.]+)\]/g)].map((match) => [Number(match[1]), Number(match[2])]);
  assert.ok(trees.length >= 1, "the grove has trees");

  for (let k = 0; k + 1 < positions.length; k++) {
    const [ax, , az] = positions[k];
    const [bx, , bz] = positions[k + 1];
    for (let step = 0; step <= 100; step++) {
      const s = step / 100;
      const x = ax + (bx - ax) * s;
      const z = az + (bz - az) * s;
      for (const [tx, tz] of trees) {
        const distance = Math.hypot(x - tx, z - tz);
        assert.ok(distance >= 0.6, `segment ${k} at step ${step} is ${distance.toFixed(3)} m from the tree at [${tx}, ${tz}]`);
      }
    }
  }
});
