// The icon lint: the Lucide grid rules for the line layer and the role rules for the tint layer. Returns the
// problems, one line each; an empty list is a pass. Dependency-free: tests/icons-lint.test.mjs runs it without
// node_modules, and the build refuses to run while it reports anything.
import { bounds, tokenize } from "./path";
import { TINT_ROLES } from "./roles";
import { iconToSvg, SVG_DEFAULTS } from "./svg";
import { lineD, type IconCategory, type IconSource } from "./types";
import { pascalName } from "./icons/index";

/** The canvas and the clear edge every icon keeps, stroke included: with the default stroke of 2 the centreline stays in [2, 22]. */
export const GRID = { size: 24, padding: 1, stroke: SVG_DEFAULTS["stroke-width"] } as const;
const CATEGORIES: readonly IconCategory[] = ["actions", "arrows", "status", "files", "people", "commerce", "media", "world", "goozz"];
const EPSILON = 1e-6;

export function lintIcons(icons: readonly IconSource[]): string[] {
  const problems: string[] = [];
  const low = GRID.padding + GRID.stroke / 2;
  const high = GRID.size - low;
  const taken = new Map<string, string>();
  const claim = (key: string, owner: string, what: string) => {
    const before = taken.get(key);
    if (before) problems.push(`${owner}: ${what} "${key}" is already taken by ${before}`);
    else taken.set(key, owner);
  };
  for (const icon of icons) {
    const at = icon.name;
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(icon.name)) problems.push(`${at}: the name must be kebab-case`);
    claim(icon.name, at, "name");
    claim(pascalName(icon.name), at, "export name");
    for (const alias of icon.aliases) {
      if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(alias)) problems.push(`${at}: alias "${alias}" must be kebab-case`);
      claim(alias, at, "alias");
      claim(pascalName(alias), at, "alias export name");
    }
    if (!CATEGORIES.includes(icon.category)) problems.push(`${at}: unknown category "${icon.category}"`);
    if (!icon.tags.length) problems.push(`${at}: give it at least one search tag`);
    if (!icon.provenance.trim()) problems.push(`${at}: record its provenance`);
    if (!icon.line.length) problems.push(`${at}: it has no line paths`);
    if (icon.style === "plain" && icon.tint.length) problems.push(`${at}: a plain icon stays untinted, so it reads at 16 px`);
    if (icon.style === "cozy" && !icon.tint.length) problems.push(`${at}: a cozy icon has a tint layer`);

    const parsed = (d: string, layer: string) => {
      try {
        if (!/^[Mm]/.test(d.trim())) throw new Error("a path starts with a moveto");
        tokenize(d);
        return true;
      } catch (error) {
        problems.push(`${at}: ${layer} path "${d.slice(0, 24)}…" is not valid path data (${(error as Error).message})`);
        return false;
      }
    };
    const inside = (paths: readonly string[], layer: string) => {
      const box = bounds(paths);
      const edges: [string, number, boolean][] = [
        ["left", box.minX, box.minX < low - EPSILON],
        ["top", box.minY, box.minY < low - EPSILON],
        ["right", box.maxX, box.maxX > high + EPSILON],
        ["bottom", box.maxY, box.maxY > high + EPSILON],
      ];
      for (const [edge, value, out] of edges) {
        if (out) problems.push(`${at}: the ${layer} reaches ${value.toFixed(2)} on the ${edge}; keep it within [${low}, ${high}] (24 grid, ${GRID.padding} px clear, stroke ${GRID.stroke})`);
      }
    };
    const minSizes = [...icon.line.map((l) => (typeof l === "string" ? undefined : l.minSize)), ...icon.tint.map((t) => t.minSize)];
    for (const m of minSizes) if (m !== undefined && !(Number.isFinite(m) && m > 0 && m <= 64)) problems.push(`${at}: minSize must be a number of px between 1 and 64, not ${m}`);
    if (icon.line.length && icon.line.every((l) => typeof l !== "string")) problems.push(`${at}: every line path is a detail; keep at least one path drawn at every size`);
    const lines = icon.line.map(lineD).filter((d) => parsed(d, "line"));
    if (lines.length) inside(lines, "line");
    const tints = icon.tint.filter((t) => parsed(t.d, "tint"));
    if (tints.length) inside(tints.map((t) => t.d), "tint");
    for (const t of icon.tint) {
      if (!(TINT_ROLES as readonly string[]).includes(t.role)) problems.push(`${at}: tint role "${t.role}" is not one of ${TINT_ROLES.join(", ")}`);
      if (!/^#[0-9A-Fa-f]{6}$/.test(t.natural)) problems.push(`${at}: the natural colour of a tint path must be a #rrggbb hex, not "${t.natural}"`);
    }

    // What the line layer renders as: round caps and joins, stroked in currentColor, never filled.
    const svg = iconToSvg(icon, { tint: false, size: 64 });
    for (const rule of ['fill="none"', 'stroke="currentColor"', 'stroke-linecap="round"', 'stroke-linejoin="round"', 'viewBox="0 0 24 24"']) {
      if (!svg.includes(rule)) problems.push(`${at}: the rendered root lacks ${rule}`);
    }
    for (const path of svg.match(/<path [^>]*>/g) ?? []) {
      if (/\b(fill|stroke|stroke-linecap|stroke-linejoin|style)=/.test(path)) problems.push(`${at}: a line path sets its own paint (${path.slice(0, 40)}…); the root's round stroke and no fill must reach it`);
    }
  }
  return problems;
}
