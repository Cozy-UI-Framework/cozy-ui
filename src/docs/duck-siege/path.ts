export type Point = { x: number; y: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const pads = [
  [880, 245],
  [786, 232],
  [790, 370],
  [620, 301],
  [544, 431],
  [488, 365],
  [345, 384],
  [386, 310],
  [389, 226],
  [237, 176],
  [220, 297],
  [154, 430],
].map(([x, y]) => ({ x, y }));
export const radius = [168, 116, 143, 181, 130, 0, 230];
const curve = [
  [1040, 160],
  [915, 160, 890, 146, 798, 151],
  [628, 161, 759, 392, 628, 392],
  [489, 392, 567, 145, 392, 145],
  [218, 145, 369, 367, 188, 367],
  [144, 367, 110, 358, 76, 358],
];
const samples: Point[] = [];
let [x, y] = curve[0];
for (const [a, b, c, d, e, f] of curve.slice(1)) {
  for (let i = 0; i <= 240; i++) {
    const t = i / 240,
      s = 1 - t;
    samples.push({
      x: s ** 3 * x + 3 * s * s * t * a + 3 * s * t * t * c + t ** 3 * e,
      y: s ** 3 * y + 3 * s * s * t * b + 3 * s * t * t * d + t ** 3 * f,
    });
  }
  x = e;
  y = f;
}
const route = [samples[0]];
let total = 0;
for (let i = 1; i < samples.length; i++) {
  const a = samples[i - 1],
    b = samples[i],
    len = distance(a, b);
  while (route.length <= total + len) {
    const t = (route.length - total) / len;
    route.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  total += len;
}
export const end = route.length - 1;
export const at = (s: number) =>
  route[Math.min(end, Math.max(0, Math.round(s)))];
export const road = route
  .filter((_, i) => i % 4 === 0)
  .map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1))
  .join(" ");
