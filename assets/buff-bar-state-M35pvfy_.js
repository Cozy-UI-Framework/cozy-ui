var e=`// The arithmetic of the kit's buff bar (.gz-buffs and its parts in components.css, glass.css, drawn in 2D by
// src/components/ui/buff-bar.tsx): the lengths its rule writes (the rem ones resolved against the 16px root), what a
// buff shows for the time it has left, the order the bar keeps them in, which buffs have ended, what a screen reader and
// a tooltip say, and where the chips stand. A copy of the 2D component's pure parts, held to its source by
// tests/spatial-buff-bar.test.mjs. Dependency-free: pnpm test.
import { formatDuration } from "./game-time";
import type { TipRow } from "./tooltip-state";

export type BuffKind = "buff" | "debuff";
export type BuffBarSize = "sm" | "md" | "lg";
/** The kit's root font size, in px: the rem the rule's text sizes are written in. */
export const REM = 16;

/** The words of .gz-buffs, as the rule writes them. Lengths in design px. */
export const BUFF_RULE = {
  /** --buff: 52px, 40px at sm, 64px at lg. */
  size: { sm: 40, md: 52, lg: 64 } as Record<BuffBarSize, number>,
  /** .gz-buffs: gap 8px; padding-bottom 8px (the room the time pill hangs in). */
  gap: 8,
  padBottom: 8,
  /** .gz-buffs__buff: box-shadow 0 3px 0 var(--gz-outline); hovered 0 5px 0 and up 2px; pressed 0 1px 0 and down 2px. */
  drop: 3,
  dropHover: 5,
  dropPress: 1,
  /** .gz-buffs__icon: 64% of the buff. .gz-buffs__letter: 0.36 of --buff, weight 800. */
  iconShare: 0.64,
  letterShare: 0.36,
  letterWeight: 800,
  /** .gz-buffs__time: bottom -9px, min-width 2.4em, padding 0 5px, border 2px, 0.68rem, weight 800, line-height 1.35. */
  time: { bottom: 9, minEm: 2.4, padX: 5, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 },
  /** .gz-buffs__stacks: right -6px, top -6px, min-width 1.6em, padding 0 4px, border 2px, 0.68rem, weight 800, line-height 1.35. */
  stacks: { right: 6, top: 6, minEm: 1.6, padX: 4, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 },
  /** .gz-buffs__mark: left -5px, top -5px, 16px round, border 2px, 0.8rem, weight 900. */
  mark: { left: 5, top: 5, size: 16, border: 2, rem: 0.8, weight: 900 },
  /** .gz-buffs__chip (the "+3"): 0.85rem, weight 800. */
  chipRem: 0.85,
  chipWeight: 800,
  /** A buff with under 10 s left blinks (data-urgent). */
  urgentMs: 10_000,
  /** The tooltip: TooltipProvider delayDuration 150; .gz-buffs__tip max-width 280px; .gz-buffs__tipbody 0.85rem on a 1.35 line, rows 3px apart. */
  tip: { delay: 150, maxWidth: 280, rem: 0.85, lineHeight: 1.35, rowGap: 3, headGap: 6, metaRem: 0.8, metaDim: 0.85, debuffRem: 0.72, debuffWeight: 800, headWeight: 700 },
  /** The ring: stroke #1 of the track in --gz-text at 14%, its arc in --tone. */
  trackWords: "color-mix(in srgb, var(--gz-text) 14%, transparent)",
  /** .gz-buffs__buff[data-kind="debuff"]: a face of 18% danger over --gz-surface-top. */
  debuffFace: "color-mix(in srgb, var(--gz-danger) 18%, var(--gz-surface-top))",
} as const;

/** The animation of an urgent buff, as its rule writes it. */
export const BUFF_ANIMATION = { blink: "gz-buff-blink 1s ease-in-out infinite" } as const;

/** What the ring's arc is drawn with, by kind: --tone is --gz-success, and --gz-danger on a debuff. */
export const BUFF_TONE: Record<BuffKind, "success" | "danger"> = { buff: "success", debuff: "danger" };
/** The ring's own numbers: viewBox 40, r 17, stroke 4.5; a permanent buff's arc is dashed "3 4.5". */
export const BUFF_RING = { view: 40, radius: 17, stroke: 4.5, permanentDash: [3, 4.5] as [number, number] } as const;

/** One active effect, as the 2D component takes it (its text and node fields are plain strings here). */
export type BuffInput = { id: string; name: string; label?: string; kind?: BuffKind; stacks?: number; endsAt?: number; duration?: number; source?: string; description?: string };

/** Every built-in string, as the 2D component writes them. \`{time}\` and \`{count}\` are replaced. */
export type BuffBarLabels = { bar: string; timeLeft: string; permanent: string; debuff: string; source: string; more: string };
export const BUFF_LABELS: BuffBarLabels = { bar: "Active effects", timeLeft: "{time} left", permanent: "Permanent", debuff: "Debuff", source: "From", more: "{count} more effects" };
export const fillBuff = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** The plain name of a buff: its label, else its name, else its id. */
export const plainName = (b: BuffInput) => b.label ?? (typeof b.name === "string" ? b.name : b.id);

/** Short label for the icon: "0:45", "4:32", "2h", "3d". */
export function compactTime(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 86400) return \`\${Math.floor(s / 86400)}d\`;
  if (s >= 3600) return \`\${Math.floor(s / 3600)}h\`;
  return formatDuration(ms, "clock");
}

/** "time": debuffs first, then the soonest to end, permanent last. "none": the order given. */
export function sortBuffs<B extends BuffInput>(alive: B[], sort: "time" | "none"): B[] {
  if (sort === "none") return alive;
  const end = (b: B) => b.endsAt ?? Infinity;
  return alive
    .map((b, i) => ({ b, i }))
    .sort((x, y) => {
      const dx = x.b.kind === "debuff" ? 0 : 1;
      const dy = y.b.kind === "debuff" ? 0 : 1;
      if (dx !== dy) return dx - dy;
      const ex = end(x.b);
      const ey = end(y.b);
      return ex === ey ? x.i - y.i : ex < ey ? -1 : 1;
    })
    .map((o) => o.b);
}

/** A buff's key for the bookkeeping of its total and of its expiry: the id and the end time. */
export const buffKey = (b: BuffInput) => \`\${b.id}:\${b.endsAt}\`;

/** The buffs that have not ended at \`now\`. */
export const aliveBuffs = <B extends BuffInput>(buffs: B[], now: number): B[] => buffs.filter((b) => b.endsAt == null || b.endsAt > now);

/** The buffs whose time has run out and that were not reported yet. */
export const endedBuffs = <B extends BuffInput>(buffs: B[], now: number, fired: ReadonlySet<string>): B[] => buffs.filter((b) => b.endsAt != null && b.endsAt <= now && !fired.has(buffKey(b)));

/** What a buff shows now: the time left, the ring's fraction, whether it blinks, whether it is permanent. */
export function buffNow(b: BuffInput, now: number, total: number) {
  const left = b.endsAt != null ? Math.max(0, b.endsAt - now) : null;
  const t = b.duration ?? total;
  return { left, fraction: left == null ? 1 : left / Math.max(1, t), urgent: left != null && left < BUFF_RULE.urgentMs, permanent: left == null };
}

/** What a screen reader hears of a buff: its name, its count, "Debuff", and the time it has left. */
export function buffSpoken(b: BuffInput, left: number | null, labels: BuffBarLabels): string {
  return \`\${plainName(b)}\${b.stacks && b.stacks > 1 ? \`, ×\${b.stacks}\` : ""}\${b.kind === "debuff" ? \`, \${labels.debuff}\` : ""}, \${left != null ? fillBuff(labels.timeLeft, { time: formatDuration(left, "short") }) : labels.permanent}\`;
}

const style = (rem: number, weight: number, lineHeight: number) => ({ size: rem * REM, weight, lineHeight });

/** The rows of a buff's tooltip: its head (name, count, "Debuff"), its description, where it comes from, the time left. */
export function buffTip(b: BuffInput, left: number | null, labels: BuffBarLabels, weightRegular: number): TipRow[] {
  const t = BUFF_RULE.tip;
  const body = style(t.rem, weightRegular, t.lineHeight);
  const meta = style(t.metaRem, weightRegular, t.lineHeight);
  const head: TipRow = { gap: t.headGap, parts: [{ text: b.name, style: style(t.rem, t.headWeight, t.lineHeight) }] };
  if (b.stacks != null && b.stacks > 1) head.parts.push({ text: \`×\${b.stacks}\`, style: body });
  if (b.kind === "debuff") head.parts.push({ text: labels.debuff.toUpperCase(), style: style(t.debuffRem, t.debuffWeight, t.lineHeight), dim: t.metaDim });
  const rows: TipRow[] = [head];
  if (b.description != null) rows.push({ parts: [{ text: b.description, style: body }] });
  if (b.source != null) rows.push({ parts: [{ text: \`\${labels.source} \${b.source}\`, style: meta, dim: t.metaDim }] });
  rows.push({ parts: [{ text: left != null ? fillBuff(labels.timeLeft, { time: formatDuration(left, "short") }) : labels.permanent, style: meta, dim: t.metaDim }] });
  return rows;
}

/** The rows of the overflow chip's tooltip: each hidden buff's name (with its count) and its time, "∞" for a permanent one. */
export function overflowTip(hidden: BuffInput[], now: number, weightRegular: number): TipRow[] {
  const t = BUFF_RULE.tip;
  const body = style(t.rem, weightRegular, t.lineHeight);
  return hidden.map((b) => ({
    gap: 12,
    parts: [
      { text: \`\${b.kind === "debuff" ? "− " : ""}\${b.name}\${b.stacks != null && b.stacks > 1 ? \` ×\${b.stacks}\` : ""}\`, style: body },
      { text: b.endsAt != null ? formatDuration(b.endsAt - now, "short") : "∞", style: body, dim: t.metaDim },
    ],
  }));
}

/**
 * Where the chips stand, in design px from the bar's top-left corner: side by side with the gap, or stacked, each as
 * big as --buff. The bar is as tall as its row and the 8px of padding-bottom the time pills hang in.
 */
export function layoutBuffs(count: number, size: BuffBarSize, orientation: "horizontal" | "vertical"): { width: number; height: number; at: { x: number; y: number }[]; side: number } {
  const side = BUFF_RULE.size[size];
  const at = Array.from({ length: count }, (_, i) => (orientation === "horizontal" ? { x: i * (side + BUFF_RULE.gap), y: 0 } : { x: 0, y: i * (side + BUFF_RULE.gap) }));
  if (count === 0) return { width: 0, height: 0, at, side };
  return orientation === "horizontal"
    ? { width: count * side + (count - 1) * BUFF_RULE.gap, height: side + BUFF_RULE.padBottom, at, side }
    : { width: side, height: count * side + (count - 1) * BUFF_RULE.gap + BUFF_RULE.padBottom, at, side };
}

/** A pill hung on a chip (the time, the count), as wide as its text, its padding and borders, and at least its min-width in em. */
export function pillSize(text: { width: number; height: number }, spec: { minEm: number; padX: number; border: number; rem: number }): { width: number; height: number } {
  const min = spec.minEm * spec.rem * REM;
  return { width: Math.max(min, text.width + 2 * spec.padX + 2 * spec.border), height: text.height + 2 * spec.border };
}
`;export{e as default};