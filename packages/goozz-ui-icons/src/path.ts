// SVG path geometry for the lint and the anti-copy guard: parse a `d` string, flatten it into polylines, measure its
// bounds. Dependency-free; it handles every path command (M L H V C S Q T A Z, absolute and relative).

export type Point = readonly [number, number];

const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** The commands of a path with their numbers, as written. Throws on anything that is not path data. */
export function tokenize(d: string): { cmd: string; args: number[] }[] {
  const out: { cmd: string; args: number[] }[] = [];
  let i = 0;
  let cmd = "";
  const skip = () => {
    while (i < d.length && /[\s,]/.test(d[i])) i++;
  };
  const number = (flag: boolean) => {
    skip();
    // Arc flags may be written without separators ("a1 1 0 011 1").
    if (flag && (d[i] === "0" || d[i] === "1")) return Number(d[i++]);
    NUMBER.lastIndex = i;
    const m = NUMBER.exec(d);
    if (!m) throw new Error(`bad path data at ${i}: ${JSON.stringify(d.slice(i, i + 12))}`);
    i = NUMBER.lastIndex;
    return Number(m[0]);
  };
  skip();
  while (i < d.length) {
    if (/[a-zA-Z]/.test(d[i])) {
      cmd = d[i++];
      if (!(cmd.toUpperCase() in ARGS)) throw new Error(`unknown path command ${cmd}`);
    } else if (!cmd) throw new Error("path data must start with a command");
    const count = ARGS[cmd.toUpperCase()];
    if (count === 0) {
      out.push({ cmd, args: [] });
      skip();
      continue;
    }
    do {
      const args: number[] = [];
      for (let k = 0; k < count; k++) args.push(number(cmd.toUpperCase() === "A" && (k === 3 || k === 4)));
      out.push({ cmd, args });
      // Extra pairs after a moveto are linetos.
      if (cmd === "M") cmd = "L";
      else if (cmd === "m") cmd = "l";
      skip();
    } while (i < d.length && !/[a-zA-Z]/.test(d[i]));
  }
  return out;
}

const arcPoints = (from: Point, rx: number, ry: number, angle: number, large: number, sweep: number, to: Point, steps: number): Point[] => {
  // SVG implementation notes, F.6.5: endpoint to centre parameterisation.
  const [x1, y1] = from;
  const [x2, y2] = to;
  if (rx === 0 || ry === 0 || (x1 === x2 && y1 === y2)) return [to];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const phi = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy;
  const y1p = -sin * dx + cos * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (coef * rx * y1p) / ry;
  const cyp = (-coef * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const pts: Point[] = [];
  for (let k = 1; k <= steps; k++) {
    const t = t1 + (dt * k) / steps;
    const [ex, ey] = [rx * Math.cos(t), ry * Math.sin(t)];
    pts.push([cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]);
  }
  return pts;
};

/**
 * The path as polylines in absolute coordinates, one per subpath, curves cut into `steps` pieces each. A closed
 * subpath ends back on its first point.
 */
export function flatten(d: string, steps = 24): Point[][] {
  const out: Point[][] = [];
  let current: Point[] = [];
  let [x, y] = [0, 0];
  let start: Point = [0, 0];
  let lastControl: Point | null = null;
  let lastQuad: Point | null = null;
  const push = (p: Point) => current.push(p);
  for (const { cmd, args } of tokenize(d)) {
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const ax = (v: number) => (rel ? x + v : v);
    const ay = (v: number) => (rel ? y + v : v);
    let control: Point | null = null;
    let quad: Point | null = null;
    switch (C) {
      case "M": {
        if (current.length) out.push(current);
        [x, y] = [ax(args[0]), ay(args[1])];
        start = [x, y];
        current = [[x, y]];
        break;
      }
      case "L":
        [x, y] = [ax(args[0]), ay(args[1])];
        push([x, y]);
        break;
      case "H":
        x = rel ? x + args[0] : args[0];
        push([x, y]);
        break;
      case "V":
        y = rel ? y + args[0] : args[0];
        push([x, y]);
        break;
      case "C":
      case "S": {
        const c1: Point =
          C === "C" ? [ax(args[0]), ay(args[1])] : lastControl ? [2 * x - lastControl[0], 2 * y - lastControl[1]] : [x, y];
        const rest = C === "C" ? args.slice(2) : args;
        const c2: Point = [ax(rest[0]), ay(rest[1])];
        const end: Point = [ax(rest[2]), ay(rest[3])];
        const p0: Point = [x, y];
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          const u = 1 - t;
          push([
            u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * end[0],
            u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * end[1],
          ]);
        }
        control = c2;
        [x, y] = end;
        break;
      }
      case "Q":
      case "T": {
        const c: Point = C === "Q" ? [ax(args[0]), ay(args[1])] : lastQuad ? [2 * x - lastQuad[0], 2 * y - lastQuad[1]] : [x, y];
        const rest = C === "Q" ? args.slice(2) : args;
        const end: Point = [ax(rest[0]), ay(rest[1])];
        const p0: Point = [x, y];
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          const u = 1 - t;
          push([u * u * p0[0] + 2 * u * t * c[0] + t * t * end[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * end[1]]);
        }
        quad = c;
        [x, y] = end;
        break;
      }
      case "A": {
        const end: Point = [ax(args[5]), ay(args[6])];
        for (const p of arcPoints([x, y], args[0], args[1], args[2], args[3], args[4], end, steps)) push(p);
        [x, y] = end;
        break;
      }
      case "Z":
        push(start);
        [x, y] = start;
        break;
    }
    lastControl = control;
    lastQuad = quad;
  }
  if (current.length) out.push(current);
  return out;
}

export type Box = { minX: number; minY: number; maxX: number; maxY: number };

/** The bounds of the centreline of every path given. */
export function bounds(paths: readonly string[]): Box {
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const d of paths) {
    for (const poly of flatten(d, 64)) {
      for (const [px, py] of poly) {
        box.minX = Math.min(box.minX, px);
        box.minY = Math.min(box.minY, py);
        box.maxX = Math.max(box.maxX, px);
        box.maxY = Math.max(box.maxY, py);
      }
    }
  }
  return box;
}

/** Points along the paths, about `spacing` units apart, for comparing two drawings. */
export function samplePoints(paths: readonly string[], spacing = 0.25): Point[] {
  const out: Point[] = [];
  for (const d of paths) {
    for (const poly of flatten(d, 32)) {
      if (poly.length === 1) out.push(poly[0]);
      for (let i = 1; i < poly.length; i++) {
        const [a, b] = [poly[i - 1], poly[i]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const count = Math.max(1, Math.ceil(len / spacing));
        for (let k = i === 1 ? 0 : 1; k <= count; k++) out.push([a[0] + ((b[0] - a[0]) * k) / count, a[1] + ((b[1] - a[1]) * k) / count]);
      }
    }
  }
  return out;
}

/** How far apart two drawings are: the mean and the largest distance from a point of one to the nearest of the other, both ways. */
export function distance(a: readonly Point[], b: readonly Point[]): { mean: number; max: number } {
  const one = (from: readonly Point[], to: readonly Point[]) => {
    let sum = 0;
    let max = 0;
    for (const [px, py] of from) {
      let best = Infinity;
      for (const [qx, qy] of to) {
        const dd = (px - qx) * (px - qx) + (py - qy) * (py - qy);
        if (dd < best) best = dd;
      }
      const dist = Math.sqrt(best);
      sum += dist;
      if (dist > max) max = dist;
    }
    return { mean: sum / from.length, max };
  };
  const [ab, ba] = [one(a, b), one(b, a)];
  return { mean: (ab.mean + ba.mean) / 2, max: Math.max(ab.max, ba.max) };
}
