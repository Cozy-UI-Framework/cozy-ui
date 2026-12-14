// The anti-copy guard: is a Goozz drawing a near copy of a reference icon? Dependency-free; the reference set is
// handed in (the package's test reads Lucide from its devDependency, so no Lucide path data lives in this repo).
import { flatten, samplePoints, type Point } from "./path";
import { lineD, type IconSource } from "./types";

/** An element of a reference icon, as Lucide's icon nodes write them: [tag, attributes]. */
export type ReferenceNode = readonly [string, Record<string, string | number>];

/**
 * Icons too simple to draw any other way on a 24 grid: one or two straight strokes that every set lands on. They are
 * exempt from the guard, each with the reason. Add a name only for a shape this trivial.
 */
export const TRIVIAL_SHAPES: Readonly<Record<string, string>> = {
  x: "two diagonals corner to corner of the 12 px square: the only way to draw it",
  check: "one tick of two strokes",
  "chevron-down": "one V of two strokes on the grid's centre line",
  "chevron-up": "one V of two strokes",
  "chevron-left": "one V of two strokes",
  "chevron-right": "one V of two strokes",
  plus: "two centred strokes",
  minus: "one centred stroke",
};

/**
 * How close is close: a drawing whose points lie on average within MEAN of a reference's, none further than MAX,
 * is a near copy (a trace, a nudge, a rounding). A reference whose every point lies that close to the Goozz drawing
 * is contained in it: copied, then added to. In grid units, at stroke 2 (a stroke is 2 units wide, so these sit
 * inside one line's own width).
 */
export const TOLERANCE = { mean: 0.35, max: 1.0 } as const;

const n = (v: string | number | undefined) => Number(v ?? 0);

/** A reference node as path data. */
export function nodeToPath([tag, a]: ReferenceNode): string | null {
  switch (tag) {
    case "path":
      return String(a.d);
    case "circle":
    case "ellipse": {
      const [cx, cy] = [n(a.cx), n(a.cy)];
      const [rx, ry] = tag === "circle" ? [n(a.r), n(a.r)] : [n(a.rx), n(a.ry)];
      return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
    }
    case "rect": {
      const [x, y, w, h] = [n(a.x), n(a.y), n(a.width), n(a.height)];
      const r = Math.min(n(a.rx ?? a.ry), w / 2, h / 2);
      if (!r) return `M${x} ${y}h${w}v${h}h${-w}Z`;
      return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
    }
    case "line":
      return `M${n(a.x1)} ${n(a.y1)}L${n(a.x2)} ${n(a.y2)}`;
    case "polyline":
    case "polygon": {
      const pts = String(a.points).trim().split(/[\s,]+/).map(Number);
      let d = "";
      for (let i = 0; i + 1 < pts.length; i += 2) d += `${i ? "L" : "M"}${pts[i]} ${pts[i + 1]}`;
      return tag === "polygon" ? `${d}Z` : d;
    }
    default:
      return null;
  }
}

/** A path's geometry written one way, so two spellings of the same path compare equal. */
export const canonical = (d: string) =>
  flatten(d, 8)
    .map((poly) => poly.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" "))
    .join("|");

/**
 * A primitive: one dot, one straight stroke or one full ring. Hundreds of icons in any set hold the same ones (an
 * ellipsis dot, a centred ring), so a primitive written the same is no evidence of copying; whole drawings still go
 * through the distance checks.
 */
export const isPrimitive = (d: string) => {
  const polys = flatten(d, 8);
  if (polys.length !== 1) return false;
  const poly = polys[0];
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const [w, h] = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  if (w <= 0.1 && h <= 0.1) return true;
  const [first, last] = [poly[0], poly[poly.length - 1]];
  const chord = Math.hypot(last[0] - first[0], last[1] - first[1]);
  const length = poly.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - poly[i][0], p[1] - poly[i][1]), 0);
  if (length - chord < 1e-6) return true;
  const [cx, cy] = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
  const radii = poly.map(([x, y]) => Math.hypot(x - cx, y - cy));
  return chord < 1e-6 && Math.max(...radii) - Math.min(...radii) < 0.02;
};

export type Finding = { icon: string; reference: string; kind: "same path" | "near copy" | "contained"; mean: number; max: number };

type Prepared = { name: string; points: Point[]; paths: Set<string>; distinct: Set<string>; box: [number, number, number, number]; grid: Map<string, Point[]> };

const CELL = 1;
const key = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;

const prepare = (name: string, paths: readonly string[]): Prepared => {
  const points = samplePoints(paths);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const grid = new Map<string, Point[]>();
  for (const p of points) {
    const k = key(p[0], p[1]);
    const cell = grid.get(k);
    if (cell) cell.push(p);
    else grid.set(k, [p]);
  }
  const distinct = new Set(paths.filter((d) => !isPrimitive(d)).map(canonical));
  return { name, points, paths: new Set(paths.map(canonical)), distinct, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], grid };
};

/** Distance from a point to the nearest point of a drawing, looked up in its grid; anything past `cap` reads as `cap`. */
const nearestDistance = ([x, y]: Point, to: Prepared, cap: number) => {
  let best = cap * cap;
  const reach = Math.ceil(cap / CELL);
  const [cx, cy] = [Math.floor(x / CELL), Math.floor(y / CELL)];
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      for (const [qx, qy] of to.grid.get(`${cx + i},${cy + j}`) ?? []) best = Math.min(best, (x - qx) ** 2 + (y - qy) ** 2);
    }
  }
  return Math.sqrt(best);
};

/**
 * One way: the mean and the largest distance from each point of `from` to the nearest point of `to`. With `stopAbove`,
 * it gives up (returning Infinity) at the first point further than that: no match is possible any more.
 */
function oneWay(from: Prepared, to: Prepared, stopAbove = Infinity, cap = 4) {
  let sum = 0;
  let max = 0;
  for (const p of from.points) {
    const d = nearestDistance(p, to, cap);
    if (d > stopAbove) return { mean: Infinity, max: Infinity };
    sum += d;
    max = Math.max(max, d);
  }
  return { mean: sum / from.points.length, max };
}

const both = (a: Prepared, b: Prepared, stopAbove = Infinity) => {
  const ab = oneWay(a, b, stopAbove);
  if (ab.max === Infinity) return ab;
  const ba = oneWay(b, a, stopAbove);
  return { mean: (ab.mean + ba.mean) / 2, max: Math.max(ab.max, ba.max) };
};

const prepareAll = (references: Readonly<Record<string, readonly ReferenceNode[]>>) =>
  Object.entries(references)
    .map(([name, nodes]) => prepare(name, nodes.map(nodeToPath).filter((d): d is string => !!d)))
    .filter((ref) => ref.points.length);

/**
 * Every Goozz icon that matches a reference: a path written the same, a drawing within TOLERANCE of a reference, or a
 * reference contained in the drawing. Exempt names are skipped.
 */
export function findCopies(icons: readonly IconSource[], references: Readonly<Record<string, readonly ReferenceNode[]>>, exempt: Readonly<Record<string, string>> = TRIVIAL_SHAPES): Finding[] {
  const refs = prepareAll(references);
  const findings: Finding[] = [];
  for (const icon of icons) {
    if (icon.name in exempt) continue;
    const ours = prepare(icon.name, icon.line.map(lineD));
    const distinctOurs = prepare(icon.name, icon.line.map(lineD).filter((d) => !isPrimitive(d)));
    for (const ref of refs) {
      if ([...ours.distinct].some((p) => ref.paths.has(p))) {
        findings.push({ icon: icon.name, reference: ref.name, kind: "same path", mean: 0, max: 0 });
        continue;
      }
      const near = both(ours, ref, TOLERANCE.max);
      if (near.mean < TOLERANCE.mean && near.max < TOLERANCE.max) {
        findings.push({ icon: icon.name, reference: ref.name, kind: "near copy", ...near });
        continue;
      }
      // Contained: the reference traced whole inside a bigger drawing. Only a reference of some substance counts,
      // so a lone stroke or dot that any icon could hold does not.
      // A reference made only of primitives (a minus, a plus) is not counted as contained either.
      // Measured against our own non-primitive paths: a reference arc that lies on one of our rings is no copy.
      if (distinctOurs.points.length && ref.points.length >= ours.points.length * 0.4) {
        const into = oneWay(ref, distinctOurs, TOLERANCE.max);
        if (into.mean < TOLERANCE.mean / 2 && into.max < TOLERANCE.max) findings.push({ icon: icon.name, reference: ref.name, kind: "contained", ...into });
      }
    }
  }
  return findings;
}

/**
 * Each icon against the reference of the same name or alias (Lucide's own house for the house): the margin a
 * reviewer reads. Distances past 4 grid units count as 4.
 */
export function margins(icons: readonly IconSource[], references: Readonly<Record<string, readonly ReferenceNode[]>>, refName: (name: string) => string) {
  const out: { icon: string; reference: string; mean: number; max: number; exempt: boolean }[] = [];
  for (const icon of icons) {
    const ours = prepare(icon.name, icon.line.map(lineD));
    for (const name of [icon.name, ...icon.aliases]) {
      const nodes = references[refName(name)];
      if (!nodes) continue;
      const d = both(ours, prepare(refName(name), nodes.map(nodeToPath).filter((x): x is string => !!x)));
      out.push({ icon: icon.name, reference: refName(name), ...d, exempt: icon.name in TRIVIAL_SHAPES });
    }
  }
  return out;
}
