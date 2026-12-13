// Liquid Glass has no wall: when plastic draws one in a hover, press or forced state (box-shadow), the glass rule for
// that same state must say its own box-shadow, or the plastic wall and outline show under the glass face.
// (Bug: a glass CTA showed a coloured slab under it on hover and after a click, because glass.css restyled
// .gz-button:hover without box-shadow.)
import assert from "node:assert/strict";
import { test } from "node:test";
import { glass, plastic } from "./kit-css.mjs";

const interaction = /:hover|:active|\[data-force=|\[data-state=/;

test("every interaction or data-state rule plastic draws with a box-shadow and glass restyles also gets a glass box-shadow", () => {
  const plasticShadow = new Set();
  plastic.eachRule((selectors, body) => { if (/box-shadow\s*:/.test(body)) for (const s of selectors) if (interaction.test(s)) plasticShadow.add(s); });
  const glassRules = new Map();
  glass.eachRule((selectors, body) => { for (const s of selectors) glassRules.set(s, (glassRules.get(s) ?? false) || /box-shadow\s*:/.test(body)); });
  const leaks = [...plasticShadow].filter((s) => glassRules.has(s) && !glassRules.get(s));
  assert.deepEqual(leaks, [], "glass restyles these states but lets the plastic wall shadow through");
});

test("the glass CTA hover keeps only the glass rim and float", () => {
  glass.declares(".gz-button:hover:not(:disabled)", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
});
