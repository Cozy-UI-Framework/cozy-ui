// Drift gates for the token layer: tokens.json is the single source for the stylesheet and for Goozz Spatial.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadTokens, parseTokensCss, renderSpatialTokens } from "../scripts/tokens.mjs";
import { readSpatialTokens } from "../src/spatial/units.ts";
import { SPATIAL_FALLBACK_COLORS } from "../src/spatial/material.ts";
import {
  SPATIAL_DEFAULT_PALETTE,
  SPATIAL_DEFAULT_SCHEME,
  SPATIAL_TOKEN_DEFAULTS,
  SPATIAL_TOKEN_ENTRIES,
} from "../src/spatial/tokens.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const tokens = loadTokens();
const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

test("src/spatial/tokens.ts is what scripts/build-tokens.mjs generates from tokens.json", () => {
  assert.equal(read("../src/spatial/tokens.ts"), renderSpatialTokens(tokens), "run: pnpm tokens");
});

test("tokens.css declares every base token with the value tokens.json gives it", () => {
  const css = parseTokensCss(read("../src/styles/tokens.css"));
  for (const [group, entries] of Object.entries(tokens.base)) {
    for (const [name, { value }] of Object.entries(entries)) {
      assert.equal(css[`${group}-${name}`], value, `--gz-${group}-${name}`);
    }
  }
});

test("readSpatialTokens reads the stylesheet back into exactly the generated defaults", () => {
  const css = parseTokensCss(read("../src/styles/tokens.css"));
  assert.deepEqual(readSpatialTokens((property) => css[property.slice(5)] ?? ""), SPATIAL_TOKEN_DEFAULTS);
  assert.equal(SPATIAL_TOKEN_ENTRIES.length, Object.values(tokens.base).reduce((n, g) => n + Object.keys(g).length, 0));
});

test("readSpatialTokens falls back property by property and parses what it is given", () => {
  assert.deepEqual(readSpatialTokens(() => ""), SPATIAL_TOKEN_DEFAULTS);
  const live = readSpatialTokens((property) => ({
    "--gz-depth-lift": " 9px ",
    "--gz-motion-base": "300ms",
    "--gz-glass-tint": "64%",
    "--gz-motion-ease-out": "cubic-bezier(0.1, 0.2, 0.3, 0.4)",
    "--gz-font-line-height": "1.5",
    "--gz-font-family": "\"Goozz\", sans-serif",
    "--gz-radius-md": "not a length",
  })[property] ?? "");
  assert.equal(live.depth.lift, 9);
  assert.equal(live.motion.base, 300);
  assert.equal(live.glass.tint, 0.64);
  assert.deepEqual(live.motion.easeOut, [0.1, 0.2, 0.3, 0.4]);
  assert.equal(live.font.lineHeight, 1.5);
  assert.equal(live.font.family, '"Goozz", sans-serif');
  assert.equal(live.radius.md, SPATIAL_TOKEN_DEFAULTS.radius.md, "an unreadable value keeps the default");
  assert.equal(live.space["12"], 48, "untouched properties keep their defaults");
});

test("the spatial fallback palette is the default palette of tokens.json, not a hand-typed copy", () => {
  const [name, palette] = Object.entries(tokens.palettes)[0];
  assert.equal(name, "village");
  assert.deepEqual(SPATIAL_DEFAULT_PALETTE, Object.fromEntries(Object.entries(palette.colors).map(([k, v]) => [camel(k), v])));
  assert.equal(SPATIAL_DEFAULT_SCHEME, palette.scheme);
  const { material, scheme, reducedTransparency, isGlass, isPaper, ...roles } = SPATIAL_FALLBACK_COLORS;
  assert.deepEqual(roles, SPATIAL_DEFAULT_PALETTE);
  assert.deepEqual({ material, scheme, reducedTransparency, isGlass, isPaper }, { material: "plastic", scheme: "light", reducedTransparency: false, isGlass: false, isPaper: false });
});

test("the modules the PR workflow loads without node_modules import nothing but each other", () => {
  for (const file of ["tokens", "material", "units", "motion", "layout", "text-style"]) {
    const source = read(`../src/spatial/${file}.ts`);
    const imports = [...source.matchAll(/^\s*import\s[^;]*?from\s+["']([^"']+)["']/gm)].map((m) => m[1]);
    assert.ok(imports.every((specifier) => specifier.startsWith("./")), `${file}.ts: ${imports.join(", ")}`);
    for (const specifier of imports) assert.match(specifier, /^\.\/[\w-]+$/, `${file}.ts imports "${specifier}" without an extension, as the registry copies them`);
  }
  assert.doesNotMatch(read("../src/spatial/tokens.ts"), /^import /m, "tokens.ts is the dependency-free root");
});
