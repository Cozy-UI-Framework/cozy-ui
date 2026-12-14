// Drawing helpers for icon sources: each returns centreline path data on the 24 grid. Dependency-free.

const n = (v: number) => String(Math.round(v * 1000) / 1000);

/** A circle as two arcs (a path, so the whole icon is paths). */
export const circle = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;

/** A rectangle with round corners of radius `r`. */
export const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(-(w - 2 * r))}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(-(h - 2 * r))}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}Z`;

/** A small heart centred on (cx, cy), `s` its scale (1 is about 4.4 units wide). */
export const smallHeart = (cx: number, cy: number, s: number) =>
  `M${n(cx)} ${n(cy + 1.4 * s)}s${n(-2.2 * s)} ${n(-1.3 * s)} ${n(-2.2 * s)} ${n(-2.8 * s)}a${n(1.1 * s)} ${n(1.1 * s)} 0 0 1 ${n(2.2 * s)} ${n(-0.5 * s)}a${n(1.1 * s)} ${n(1.1 * s)} 0 0 1 ${n(2.2 * s)} ${n(0.5 * s)}c0 ${n(1.5 * s)} ${n(-2.2 * s)} ${n(2.8 * s)} ${n(-2.2 * s)} ${n(2.8 * s)}Z`;

/** A five-pointed star centred on (cx, cy), outer radius `ro`, inner radius `ri`. */
export const star = (cx: number, cy: number, ro: number, ri: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? ri : ro;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}Z`;
};

/** `count` short rays round (12, 12), from radius `from` to radius `to`. */
export const rays = (count: number, from: number, to: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i * 2 * Math.PI) / count;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return `M${(12 + from * c).toFixed(2)} ${(12 + from * s).toFixed(2)}L${(12 + to * c).toFixed(2)} ${(12 + to * s).toFixed(2)}`;
  });

/** A soft face for sky things only (sun, cloud, star): two dot eyes at height `y` and a small smile under them. */
export const face = (y: number) => [`M10.3 ${n(y)}h.01`, `M13.7 ${n(y)}h.01`, `M10.9 ${n(y + 1.8)}a1.3 1.3 0 0 0 2.2 0`];

/** A detail of the line, drawn only at `minSize` px and up (20 by default): below it, it would blob at stroke 2. */
export const detail = (d: string, minSize = 20) => ({ d, minSize }) as const;
