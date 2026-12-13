// Pure token generators, shared by scripts/build-tokens.mjs and tests/spatial-tokens.test.mjs (drift gate).
// tokens.json is the single source of truth: the CSS and the Goozz Spatial defaults below are both derived from it.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const loadTokens = () => JSON.parse(readFileSync(join(root, "src/tokens/tokens.json"), "utf8"));

export const camelCase = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** Maps a token value to how Goozz Spatial reads it: [kind, TypeScript literal]. */
export function spatialValue(raw) {
  const v = raw.trim();
  let m;
  if ((m = v.match(/^-?\d*\.?\d+px$/))) return ["px", m[0].slice(0, -2)];
  if ((m = v.match(/^-?\d*\.?\d+ms$/))) return ["ms", m[0].slice(0, -2)];
  if ((m = v.match(/^(\d*\.?\d+)%$/))) return ["percent", String(parseFloat(m[0]) / 100)];
  if ((m = v.match(/^cubic-bezier\(([^)]+)\)$/))) {
    const parts = m[1].split(/[,\s]+/).filter(Boolean).map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) throw new Error(`bad cubic-bezier token: ${v}`);
    return ["bezier", `[${parts.join(", ")}]`];
  }
  if (/^-?\d*\.?\d+$/.test(v)) return ["number", v];
  return ["raw", JSON.stringify(v)];
}

const TYPE_OF = {
  px: "number",
  ms: "number",
  percent: "number",
  number: "number",
  bezier: "readonly [number, number, number, number]",
  raw: "string",
};

// [css suffix, group, camelCase key, kind, literal]
const baseEntries = (tokens) =>
  Object.entries(tokens.base).flatMap(([group, entries]) =>
    Object.entries(entries).map(([name, { value }]) => {
      const [kind, literal] = spatialValue(value);
      return [`${group}-${name}`, group, camelCase(name), kind, literal];
    }),
  );

/** src/spatial/tokens.ts: the default palette and every base token as typed TypeScript, plus the read list. */
export function renderSpatialTokens(tokens) {
  const entries = baseEntries(tokens);
  const groups = [...new Set(entries.map((e) => e[1]))];
  const roles = Object.keys(tokens.palettes[Object.keys(tokens.palettes)[0]].colors);
  const out = [];

  out.push(
    "// Goozz Spatial token defaults. GENERATED from src/tokens/tokens.json by scripts/build-tokens.mjs — do not edit.",
    "// Goozz Spatial paints from the live --gz-* custom properties (readSpatialTokens, readGoozzSpatialColors), so every",
    "// palette and theme pack applies. These values are the fallback for SSR and for runtimes that cannot read CSS.",
    "// Dependency-free on purpose: the PR workflow runs the tests without node_modules.",
    "",
    'export type SpatialScheme = "light" | "dark";',
    "",
    "/** Colour roles of a palette, keyed by the camelCase form of their tokens.json names (--gz-surface-top -> surfaceTop). */",
    "export type SpatialPalette = {",
    ...roles.map((r) => `  readonly ${camelCase(r)}: string;`),
    "};",
    "",
    "/** Colour roles in tokens.json order. readGoozzSpatialColors walks this list against the live --gz-* properties. */",
    `export const SPATIAL_PALETTE_ROLES = [${roles.map(camelCase).map((r) => JSON.stringify(r)).join(", ")}] as const;`,
    "",
  );

  const [defaultName, first] = Object.entries(tokens.palettes)[0];
  out.push(
    `/** ${first.label} palette, the default. */`,
    `export const SPATIAL_DEFAULT_PALETTE: SpatialPalette = {`,
    ...Object.entries(first.colors).map(([role, hex]) => `  ${camelCase(role)}: ${JSON.stringify(hex)},`),
    "};",
    "",
    "/** Scheme of the default palette. */",
    `export const SPATIAL_DEFAULT_SCHEME: SpatialScheme = ${JSON.stringify(first.scheme)};`,
    "",
    "/** Name of the default palette (data-palette value). */",
    `export const SPATIAL_DEFAULT_PALETTE_NAME = ${JSON.stringify(defaultName)};`,
    "",
    "/** Every base token in numeric form. Lengths are design px, durations are ms, percentages are fractions. */",
    "export type SpatialTokens = {",
    ...groups.flatMap((g) => {
      const keys = entries.filter((e) => e[1] === g);
      return [`  readonly ${g}: {`, ...keys.map((e) => `    readonly ${/^[\d.]+$/.test(e[2]) ? JSON.stringify(e[2]) : e[2]}: ${TYPE_OF[e[3]]};`), "  };"];
    }),
    "};",
    "",
    "/** Base tokens as tokens.json defines them. */",
    "export const SPATIAL_TOKEN_DEFAULTS: SpatialTokens = {",
    ...groups.flatMap((g) => {
      const keys = entries.filter((e) => e[1] === g);
      return [`  ${g}: {`, ...keys.map((e) => `    ${/^[\d.]+$/.test(e[2]) ? JSON.stringify(e[2]) : e[2]}: ${e[4]},`), "  },"];
    }),
    "};",
    "",
    'export type SpatialTokenKind = "px" | "ms" | "percent" | "number" | "bezier" | "raw";',
    "",
    "/** Every base token as [css suffix, kind], in tokens.json order. --gz-<suffix> is the live property. */",
    "export const SPATIAL_TOKEN_ENTRIES = [",
    ...entries.map((e) => `  [${JSON.stringify(e[0])}, ${JSON.stringify(e[3])}],`),
    "] as const;",
    "",
  );

  return out.join("\n");
}

/** The :root { ... } block of tokens.css, as [css custom property, value] pairs. */
export function parseTokensCss(css) {
  const block = css.slice(css.indexOf(":root {") + ":root {".length, css.indexOf("}"));
  return Object.fromEntries(
    [...block.matchAll(/--gz-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].replace(/\s*\/\*.*?\*\/\s*/g, "").trim()]),
  );
}
