// The 2D parallax scene, layer and paper tear held against their stylesheet, the registry, the package entry and their
// pages. Read as text, so this file stays dependency-free.
// Run: node --import ./tests/resolve-ts.mjs --test tests/parallax.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const scene = code(source("../src/components/ui/parallax-scene.tsx"));
const tear = code(source("../src/components/ui/paper-tear.tsx"));

test("the camera moves a layer with translate, rotate and scale, never transform", () => {
  assert.ok(scene.includes("...layerStyle(cam, depth)"));
  assert.ok(!/\btransform\s*:/.test(scene) && !/\btransform\b\s*=/.test(scene), "no transform property");
  assert.match(scene, /rotate: `1 0 0 /);
  assert.match(scene, /rotate: `0 1 0 /);
  assert.ok(!/\btransform\s*:/.test(tear));
});

test("a scene reads the kit clock only when something moves, and holds still under reduced motion", () => {
  assert.ok(scene.includes("useMoment({ at, rest: 0 })"), "the moment clock, resting on the first key");
  assert.ok(scene.includes("m.reduced ? held"), "no drift or shake under reduced motion");
  assert.match(scene, /if \(!timed\) return <Stage/, "a static camera starts no clock");
});

test("the tear becomes a fade under reduced motion, and a GoozzFrame ignores the setting", () => {
  assert.ok(tear.includes("useReducedMotion() && !frame"));
  assert.ok(tear.includes("tearFade(p)"));
  assert.ok(tear.includes("useGoozzTime()"), "the clock still runs live, so the fade can play");
});

test("the stylesheet gives the scene, layer and tear their rules with --gz-* values only", () => {
  const rules = [".gz-parallax", ".gz-parallax__stage", ".gz-parallax__tilt", ".gz-parallax__layer", ".gz-paper-tear", ".gz-paper-tear__scene", ".gz-paper-tear__edge", ".gz-paper-tear__shadow", ".gz-paper-tear__rim", ".gz-paper-tear__fibre"];
  for (const selector of rules) {
    const body = plastic.rulesOf(selector).join(" ");
    assert.ok(body, `${selector} has a rule`);
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(body) && !/\brgba?\(/.test(body), `${selector} holds no colour literal`);
  }
  plastic.declares(".gz-parallax", "overflow: hidden", "container-type: inline-size");
  plastic.declares(".gz-parallax__stage", "perspective: 160cqw");
  plastic.declares(".gz-parallax__tilt", "transform-style: preserve-3d");
  plastic.declares(".gz-paper-tear__edge path", "vector-effect: non-scaling-stroke");
});

test("the components are exported, installable and documented", () => {
  const index = source("../src/index.ts");
  for (const name of ["parallax-scene", "paper-tear"]) assert.ok(index.includes(`./components/ui/${name}`), `${name} is exported`);
  assert.ok(index.includes('from "./lib/camera"'));
  const registry = JSON.parse(source("../registry.json"));
  const item = (name) => registry.items.find((i) => i.name === name);
  assert.ok(item("camera") && item("parallax-scene") && item("paper-tear"));
  assert.ok(item("parallax-scene").registryDependencies.includes("goozz-ui/goozz-ui/camera"));
  assert.ok(item("paper-tear").registryDependencies.includes("goozz-ui/goozz-ui/camera"));
  const content = source("../src/docs/content.ts");
  for (const slug of ["parallax-scene", "parallax-layer", "paper-tear"]) assert.ok(content.includes(`./entries/${slug}`), `${slug} has a page`);
  const layer = source("../src/docs/entries/parallax-layer.ts");
  for (const prop of ["depth", "blur"]) assert.ok(layer.includes(`{ name: "${prop}"`));
});
