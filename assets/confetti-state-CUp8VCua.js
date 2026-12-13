var e=`// The confetti of the victory banner: the pure part of src/lib/particles.ts (its bits, their launch values and where
// each is \`since\` seconds after the burst), and the 2D rule's words (.gz-confetti__bit in components.css). Pure: the
// same time always draws the same pieces. Dependency-free: the tests run without node_modules.

export type ConfettiOrigin = "corners" | "bottom";
export type ConfettiBit = { side: 1 | -1; color: number; w: number; h: number; spin: number; vx: number; vy: number };

/** The six palette colours the bits cycle through, as the 2D component's defaults. */
export const CONFETTI_COLOURS: readonly string[] = [
  "var(--gz-primary)",
  "var(--gz-reward)",
  "var(--gz-info)",
  "var(--gz-success-bright)",
  "var(--gz-surface-top)",
  "var(--gz-secondary)",
];

/** The 2D component's default count. */
export const CONFETTI_COUNT = 90;

/** .gz-confetti__bit: a 1px-or-0.15u outline in the outline colour, corners of 0.25u. */
export const CONFETTI_BIT = { outlineU: 0.15, outlinePx: 1, radiusU: 0.25, outline: "var(--gz-outline)" } as const;

/** Copy of hash01 in src/lib/particles.ts. */
export function hash01(i: number, salt = 0): number {
  return ((Math.imul(i + 1 + salt * 977, 2654435761) >>> 0) % 1000) / 1000;
}

/** Copy of confettiBits in src/lib/particles.ts. */
export function confettiBits(count: number, origin: ConfettiOrigin = "corners"): ConfettiBit[] {
  const bits: ConfettiBit[] = [];
  for (let i = 0; i < count; i++) {
    const r = hash01(i, 1);
    const r2 = hash01(i, 2);
    const side: 1 | -1 = i % 2 ? 1 : -1;
    const spin = side * (200 + r * 500);
    const vx = origin === "corners" ? side * (0.18 + r * 0.42) : side * (0.05 + r * 0.3);
    const vy = origin === "corners" ? -(0.6 + r2 * 0.7) : -(0.9 + r2 * 0.8);
    bits.push({
      side,
      color: i % 6,
      w: 0.0125 + r * 0.0135,
      h: 0.0075 + r2 * 0.0075,
      spin,
      vx,
      vy,
    });
  }
  return bits;
}

/** Copy of confettiAt in src/lib/particles.ts: where a bit is \`since\` seconds after its launch (fractions of the box). */
export function confettiAt(bit: ConfettiBit, since: number, origin: ConfettiOrigin = "corners"): { x: number; y: number; rotation: number; visible: boolean } {
  if (since < 0) return { x: 0, y: 0, rotation: 0, visible: false };
  const x0 = origin === "corners" ? 0.5 - 0.42 * bit.side : 0.5;
  const x = x0 + bit.vx * since * 0.9;
  const y = 0.95 + bit.vy * since + 0.9 * since * since;
  return { x, y, rotation: bit.spin * since, visible: y < 1.2 && x > -0.2 && x < 1.2 };
}

/** A bit's size in design px: the 2D width and height are the fractions times 100 u (the box is 100u wide). */
export function confettiSizeU(bit: ConfettiBit): { w: number; h: number } {
  return { w: bit.w * 100, h: bit.h * 100 };
}

/** The clock step the burst is repainted at: a full-view texture is made again on each change (30 times a second). */
export const CONFETTI_FPS = 30;
`;export{e as default};