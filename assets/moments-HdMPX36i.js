var e=`// Pure arithmetic for game moments: a manga cut-in, letters that pop in one by one, a shaking charge, a counter that
// pops when it changes, a bump, a flash. Each takes a clock time in seconds and returns numbers, so a moment inside a
// GoozzFrame draws the same picture every time, and a live moment animates from the same formulas.

import { ease, pop, progress, pulse } from "./timeline";

export type Side = "left" | "right";
export type CutInTiming = { at: number; hold?: number; slideIn?: number; slideOut?: number };
export type CutInState = {
  visible: boolean;
  phase: "before" | "in" | "hold" | "out" | "after";
  enter: number; exit: number; offset: number; portraitTilt: number; titleShift: number;
};

/** A cut-in panel: slides in from its side at \`at\`, holds, then slides out. */
export function cutInState(t: number, timing: CutInTiming, side: Side = "left"): CutInState {
  const { at, hold = 1.05, slideIn = 0.22, slideOut = 0.25 } = timing;
  const enter = progress(t, at, at + slideIn, ease.out);
  const exit = progress(t, at + hold, at + hold + slideOut, ease.in);
  const sign = side === "left" ? -1 : 1;
  const phase: CutInState["phase"] =
    t < at ? "before" : t < at + slideIn ? "in" : t < at + hold ? "hold" : t < at + hold + slideOut ? "out" : "after";
  return {
    visible: t >= at - 0.05 && t <= at + hold + slideOut + 0.05,
    phase,
    enter,
    exit,
    offset: sign * (1 - enter) * 1.2 - sign * exit * 1.2,
    portraitTilt: sign * (1 - enter) * 30,
    titleShift: 1 - enter,
  };
}

/** Per-letter pop, rise, tilt and bob for a word that appears one letter at a time from \`at\`. */
export function letterState(
  t: number,
  at: number,
  index: number,
  count: number,
  opts: { stagger?: number; duration?: number } = {},
): { scale: number; rise: number; rotate: number; bob: number } {
  const { stagger = 0.06, duration = 0.4 } = opts;
  const p = pop(t, at + index * stagger, duration);
  return {
    scale: p,
    rise: Math.min(1, Math.max(0, 1 - p)),
    rotate: (index - (count - 1) / 2) * 4,
    bob: t < at ? 0 : Math.sin((t - at) * 8 - index * 0.8) * Math.min(1, (t - at) * 2),
  };
}

/** How hard a shake is, from 0 at \`from\` and below, rising to 1 as the charge goes past it. */
export function shakeAmount(charge: number, from = 0.7): number {
  return charge <= from ? 0 : Math.min(1, (charge - from) * 3);
}

/** A small shake offset at time \`t\`; \`y\` mirrors \`x\`. Amount 0 gives exactly zero (never -0). */
export function shakeOffset(t: number, amount: number): { x: number; y: number } {
  const x = Math.sin(t * 120) * amount || 0;
  return { x, y: x === 0 ? 0 : -x };
}

export type ChargeTiming = { at: number; from: number; to: number; until?: number; nameAt?: number };
export type ChargeState = { visible: boolean; open: number; close: number; charge: number; percent: number; ready: boolean; shake: number; nameScale: number; portraitScale: number };

/** A skill charge panel: opens at \`at\`, fills from \`from\` to \`to\`, and closes at \`until\` if it is given. */
export function chargeState(t: number, timing: ChargeTiming): ChargeState {
  const { at, from, to, until = Infinity, nameAt = at + 0.3 } = timing;
  const open = progress(t, at, at + 0.18, ease.out);
  const close = Number.isFinite(until) ? progress(t, until, until + 0.17) : 0;
  const charge = progress(t, from, to, ease.inOut);
  return {
    visible: t >= at - 0.05 && (Number.isFinite(until) ? t <= until + 0.17 + 0.05 : true),
    open,
    close,
    charge,
    percent: Math.round(charge * 100),
    ready: charge >= 0.98,
    shake: shakeAmount(charge),
    nameScale: pop(t, nameAt, 0.4),
    portraitScale: 0.9 + charge * 0.12,
  };
}

/** A counter that dips to 0.4 when it changes at \`changedAt\` and springs back to 1. */
export function counterScale(t: number, changedAt?: number, duration = 0.35): number {
  return changedAt === undefined ? 1 : 0.4 + 0.6 * pop(t, changedAt, duration);
}

/** A bump that swells by \`amount\` at \`changedAt\` and returns to 1 over \`duration\`. */
export function bumpScale(t: number, changedAt?: number, opts: { duration?: number; amount?: number } = {}): number {
  const { duration = 0.4, amount = 0.3 } = opts;
  if (changedAt === undefined) return 1;
  const x = (t - changedAt) / duration;
  if (x < 0 || x >= 1) return 1;
  return 1 + amount * Math.sin(Math.PI * x);
}

/** A white flash opacity: peaks at each time in \`at\` and fades over \`width\` seconds either side. */
export function flashOpacity(t: number, at: number | readonly number[], opts: { width?: number; peak?: number } = {}): number {
  const { width = 0.1, peak = 0.85 } = opts;
  const ats = typeof at === "number" ? [at] : at;
  return Math.max(0, ...ats.map((a) => pulse(t, a, width))) * peak;
}
`;export{e as default};