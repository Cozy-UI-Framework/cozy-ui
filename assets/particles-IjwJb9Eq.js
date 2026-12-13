var e=`// Pure particle helpers for game moments: speed lines and confetti. They take a time and return geometry or state, with
// no randomness, so the same moment always draws the same picture. Positions are fractions of the box (0 to 1), so the
// caller scales them to px. Nothing here imports anything.

export function hash01(i: number, salt = 0): number {
  return ((Math.imul(i + 1 + salt * 977, 2654435761) >>> 0) % 1000) / 1000;
}

export type RadialLine = { angle: number; inner: number; halfWidth: number };
export type StreakLine = { x: number; y: number; length: number; thickness: number };

/** Lines that fan out from the centre. \`inner\` is a fraction of the reach, so the caller multiplies by the box diagonal. */
export function speedLinesRadial(count: number, t: number, speed = 1): RadialLine[] {
  const lines: RadialLine[] = [];
  for (let i = 0; i < count; i++) {
    const r = hash01(i);
    lines.push({
      angle: (i / count) * 2 * Math.PI + r * 0.05,
      inner: 0.28 + 0.12 * ((((r * 13 + t * 9 * speed) % 1) + 1) % 1),
      halfWidth: 0.012 + r * 0.02,
    });
  }
  return lines;
}

/** Horizontal streaks that move right to left. \`x\` may be negative or above 1 while a line wraps. */
export function speedLinesStreak(count: number, t: number, speed = 1): StreakLine[] {
  const lines: StreakLine[] = [];
  for (let i = 0; i < count; i++) {
    const r = hash01(i);
    const length = 0.2 + r * 0.4;
    const travel = (((r * 5 + t * 3.5 * speed) % 1.6) + 1.6) % 1.6;
    lines.push({
      x: 1 - (travel - length) - length,
      y: hash01(i, 3),
      length,
      thickness: 0.007 + r * 0.021,
    });
  }
  return lines;
}

export type ConfettiOrigin = "corners" | "bottom";
export type ConfettiBit = { side: 1 | -1; color: number; w: number; h: number; spin: number; vx: number; vy: number };

/** Confetti pieces with fixed launch values. \`w\` and \`h\` are fractions of the box width; \`vx\` and \`vy\` are per second. */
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

/** Where a piece is \`since\` seconds after it launches. Hidden before launch and once it falls off the box. */
export function confettiAt(
  bit: ConfettiBit,
  since: number,
  origin: ConfettiOrigin = "corners",
): { x: number; y: number; rotation: number; visible: boolean } {
  if (since < 0) return { x: 0, y: 0, rotation: 0, visible: false };
  const x0 = origin === "corners" ? 0.5 - 0.42 * bit.side : 0.5;
  const x = x0 + bit.vx * since * 0.9;
  const y = 0.95 + bit.vy * since + 0.9 * since * since;
  return { x, y, rotation: bit.spin * since, visible: y < 1.2 && x > -0.2 && x < 1.2 };
}
`;export{e as default};