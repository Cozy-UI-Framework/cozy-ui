var e=`// The kit's badge (.gz-badge in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/badge.tsx): the face and label colours its variants set, the words it paints itself with,
// the size a label gives it, and the animation it plays while it bounces. Dependency-free: pnpm test.

/** The variants of the badge, as the 2D component's cva names them. */
export type BadgeVariant = "default" | "reward" | "primary" | "secondary" | "success" | "info" | "accent" | "destructive" | "outline";

/** The variants, in the order the 2D component lists them. \`reward\` is the default's face, named on its own (.gz-badge--reward). */
export const BADGE_VARIANTS: BadgeVariant[] = ["default", "reward", "primary", "secondary", "success", "info", "accent", "destructive", "outline"];

/** --face of each variant, as its rule sets it (.gz-badge, .gz-badge--reward, .gz-badge--primary, …). */
export const BADGE_FACE: Record<BadgeVariant, string> = {
  default: "var(--gz-reward)",
  // .gz-badge--reward: --face: var(--gz-reward); --fg: var(--gz-reward-text)
  reward: "var(--gz-reward)",
  primary: "var(--gz-primary)",
  secondary: "var(--gz-secondary)",
  success: "var(--gz-success)",
  info: "var(--gz-info)",
  accent: "var(--gz-accent)",
  destructive: "var(--gz-danger)",
  // .gz-badge--outline: --face: var(--gz-surface); --fg: var(--gz-text)
  outline: "var(--gz-surface)",
};

/** --fg of each variant, as its rule sets it. */
export const BADGE_FG: Record<BadgeVariant, string> = {
  default: "var(--gz-reward-text)",
  reward: "var(--gz-reward-text)",
  primary: "var(--gz-primary-text)",
  secondary: "var(--gz-secondary-text)",
  success: "var(--gz-success-text)",
  info: "var(--gz-info-text)",
  accent: "var(--gz-accent-text)",
  destructive: "var(--gz-danger-text)",
  outline: "var(--gz-text)",
};

/** What a badge is cut from, for every variant: the tone of the rule's --face. */
export const BADGE_TONE: Record<BadgeVariant, "reward" | "primary" | "secondary" | "success" | "info" | "accent" | "danger" | "surface"> = {
  default: "reward",
  reward: "reward",
  primary: "primary",
  secondary: "secondary",
  success: "success",
  info: "info",
  accent: "accent",
  destructive: "danger",
  outline: "surface",
};

/** .gz-badge, as its rule writes it: \`padding: 2px var(--gz-space-3)\` (the side padding is --gz-space-3), and its solid drop, \`0 3px 0 var(--gz-outline)\`. */
export const BADGE = { padY: 2, drop: 3 } as const;

/** What .gz-badge paints itself with in plastic, as its rule writes it: the dome over the face, the two inset lines, the drop and the contact shadow. */
export const BADGE_PLASTIC = {
  background: "var(--gz-shadow-plastic), var(--face)",
  boxShadow:
    "inset 0 2px 0 rgb(255 255 255 / 0.4), inset 0 -2px 0 rgb(0 0 0 / 0.14), 0 3px 0 var(--gz-outline), 0 7px 8px -4px var(--gz-contact)",
} as const;

/** What .gz-badge--outline paints itself with: the plain face, and no shadow at all. */
export const BADGE_OUTLINE = {
  background: "var(--face)",
  boxShadow: "none",
} as const;

/** What the glass badge keeps apart from what a glass surface paints (its tint, its sheen, its rim): the soft drop its rule adds, and none else. */
export const BADGE_GLASS = {
  drop: "0 3px 8px -3px rgb(0 0 0 / 0.25)",
} as const;

/** The animations a badge plays, as its rule writes them. */
export const BADGE_ANIMATION = {
  /** .gz-badge--bounce: gz-bob, the gentle bob that draws the eye. */
  bounce: "gz-bob 1.6s ease-in-out infinite",
} as const;

/**
 * How wide and how tall a badge is, in design px, as the 2D rule lays it out: the label, the side padding
 * (--gz-space-3) and the vertical padding (2px) round it, and the border (--gz-border-thin, none under Liquid
 * Glass) stands outside them. The 2D chip sizes itself about its content (border-box, auto width and height).
 */
export function badgeSize(text: { width: number; height: number }, padX: number, padY: number, border: number): { width: number; height: number } {
  return { width: text.width + 2 * padX + 2 * border, height: text.height + 2 * padY + 2 * border };
}
`;export{e as default};