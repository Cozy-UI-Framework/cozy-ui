var e=`// The kit's status indicator (.gz-status in components.css, drawn in 2D by
// src/components/ui/status-indicator.tsx): its kinds, the shape and colour of the lamp each draws, when it
// pulses, and the lengths and the words its rules are read in. Dependency-free: pnpm test.
import type { SpatialAccent } from "./material";

/** The status of a machine, a valve or a server, as StatusIndicator takes it. */
export type StatusKind = "online" | "idle" | "pending" | "warning" | "error" | "offline";

/** .gz-status, as its rule and its component draw it. */
export const STATUS = {
  /** .gz-status__lamp: 12px square, its ring 2px of --gz-outline. */
  lamp: 12,
  lampRing: 2,
  /** A warning's lamp is a diamond: a square whose corners are 3px round, turned 45 degrees (.gz-status--warning). */
  squareCorner: 3,
  diamondTurn: 45,
  /** The pulse ring (.gz-status[data-pulse="true"] .gz-status__lamp::after): inset -4px round the lamp's padding box, 2px of --lamp. */
  pulseOutset: 4,
  pulseRing: 2,
  /** .gz-status__spin: 8px, its ring 2px, the right quarter of it clear. */
  spin: 8,
  spinRing: 2,
  /** .gz-status--pill: 4px of its padding above and below its row (the sides are --gz-space-3, the theme's). */
  pillPadY: 4,
  /** The pill stands 3px on its --gz-surface-wall, on a 1.5px band of --gz-outline (its box-shadow). */
  pillWall: 3,
  pillBand: 1.5,
} as const;

/**
 * How wide the pulse ring's box is, in design px: the ::after is inset -4px round the lamp's padding box, and
 * the kit sizes a lamp border-box (.gz-status__lamp is 12px with its own 2px ring inside that), so the box is the
 * lamp less its ring, grown 4px each way: 16px, as the 2D page lays it out. Its 2px lie inside the box, from 2px
 * outside the lamp to its edge.
 */
export const STATUS_RING_SIDE: number = STATUS.lamp - 2 * STATUS.lampRing + 2 * STATUS.pulseOutset;

/**
 * What each kind draws: the shape of its lamp, and the accent its --lamp is (.gz-status--online is
 * --gz-success-bright, --idle --gz-info, --pending and --warning --gz-reward, --error --gz-danger). An
 * offline lamp has no accent: its background is --gz-surface-sunken (the theme's outlineSoft stands in --lamp).
 */
export const STATUS_LAMP: Record<StatusKind, { shape: "circle" | "diamond" | "square"; accent: SpatialAccent | "offline" }> = {
  online: { shape: "circle", accent: "success" },
  idle: { shape: "circle", accent: "info" },
  pending: { shape: "circle", accent: "reward" },
  warning: { shape: "diamond", accent: "reward" },
  error: { shape: "square", accent: "danger" },
  offline: { shape: "circle", accent: "offline" },
};

/** What each status reads when no label is given (the 2D component's DEFAULT_STATUS_LABELS). */
export const STATUS_LABELS: Record<StatusKind, string> = {
  online: "Online",
  idle: "Idle",
  pending: "Pending",
  warning: "Warning",
  error: "Error",
  offline: "Offline",
};

/** The kinds that pulse unless a \`pulse\` prop says otherwise (the 2D component's shouldPulse). */
export const STATUS_PULSE_KINDS: readonly StatusKind[] = ["online", "pending", "warning", "error"];

/** Whether a status pulses: what the prop says, or its kind's own way. */
export function statusPulse(status: StatusKind, pulse?: boolean): boolean {
  return pulse ?? STATUS_PULSE_KINDS.includes(status);
}

/** The animations its rules play, as they write them. */
export const STATUS_ANIMATION = {
  /** gz-status-ring: the pulse ring runs out from the lamp and fades (.gz-status[data-pulse] .gz-status__lamp::after). */
  ring: "gz-status-ring 1.8s ease-out infinite",
  /** gz-spin: the spinner of a pending status turns (.gz-status__spin). */
  spin: "gz-spin 0.8s linear infinite",
} as const;

/**
 * What its rules paint the lamp with, as they write it; read by the kit's own reader (cssGradient,
 * cssOuterShadows), never retyped.
 */
export const STATUS_PAINT = {
  /** .gz-status__lamp background: the jewel gradient, from the light at 35% 30% out over --lamp. */
  face: "radial-gradient(circle at 35% 30%, #fff 0 18%, var(--lamp) 55%)",
  /** .gz-status__lamp box-shadow: the glow round the lamp, 8px of --lamp at 65%. */
  glow: "0 0 8px color-mix(in srgb, var(--lamp) 65%, transparent)",
} as const;
`;export{e as default};