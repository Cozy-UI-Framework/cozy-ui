var e=`// The kit's alert (.gz-alert in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/alert.tsx): the four variants with the tone and icon ink each sets, the grid its glyph,
// title and description stand in, and what it paints itself with. Dependency-free: pnpm test.

/** The variants of the alert, as the 2D component's cva names them. */
export type AlertVariant = "default" | "success" | "info" | "destructive";

/** The variants, in the order the 2D component lists them. */
export const ALERT_VARIANTS: AlertVariant[] = ["default", "success", "info", "destructive"];

/** --tone of each variant, as its rule writes it (.gz-alert, .gz-alert--success, …). */
export const ALERT_TONE_WORDS: Record<AlertVariant, string> = {
  default: "var(--gz-surface)",
  success: "var(--gz-tint-success)",
  info: "var(--gz-tint-info)",
  destructive: "var(--gz-tint-danger)",
};

/** --tone of each variant, as the tone of the foundation that names the same role: the face of the board. */
export const ALERT_TONE: Record<AlertVariant, "surface" | "tint-success" | "tint-info" | "tint-danger"> = {
  default: "surface",
  success: "tint-success",
  info: "tint-info",
  destructive: "tint-danger",
};

/** --icon of each variant, as its rule sets it: the ink its glyph is drawn in. */
export const ALERT_ICON_INK: Record<AlertVariant, string> = {
  default: "var(--gz-outline)",
  success: "var(--gz-success)",
  info: "var(--gz-info)",
  destructive: "var(--gz-danger)",
};

/** The colour role of the theme each variant's --icon names, for the painter that draws the glyph with it. */
export const ALERT_ICON_ROLE: Record<AlertVariant, "outline" | "success" | "info" | "danger"> = {
  default: "outline",
  success: "success",
  info: "info",
  destructive: "danger",
};

/** .gz-alert, as its rule writes it: \`box-shadow: 0 4px 0 var(--gz-outline)\`, the 28px glyph of \`.gz-alert > svg\`,
 * the 2px row gap of its grid (\`gap: 2px var(--gz-space-3)\`), and the 4px a stacked alert keeps below itself. */
export const ALERT = { icon: 28, drop: 4, rowGap: 2, marginBottom: 4 } as const;

/** What .gz-alert paints itself with in plastic, as its rule writes it: the satin dome over --tone. */
export const ALERT_PLASTIC = {
  background: "var(--gz-shadow-plastic), var(--tone)",
} as const;

/** What the glass alert keeps apart from what a glass surface paints (its tint, its sheen, its rim): the two
 * float shadows its rule adds, and none else (glass.css, the panels row). */
export const ALERT_GLASS = {
  drop: "0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06)",
} as const;

/** A block of text measured the way SpatialText draws it, in design px. */
export type AlertText = { width: number; height: number };

/**
 * How tall an alert stands, in design px, as the 2D rule lays it out: the title and the description stacked 2px
 * apart (the grid's row gap), the padding of \`var(--gz-space-3)\` round them, and the border
 * (\`var(--gz-border-thick)\`, none under Liquid Glass) outside all of it. The 28px glyph spans the two rows and
 * is never the taller of the two (a title and its description together pass 28px); an alert with a title alone
 * is that title and the padding.
 */
export function alertHeight(title: AlertText, description: AlertText | null, padY: number, border: number): number {
  const words = description ? title.height + ALERT.rowGap + description.height : title.height;
  return 2 * padY + words + 2 * border;
}

/**
 * Where the pieces of an alert stand, in design px from the top-left corner of its border box, as the rule's
 * grid lays them out: the glyph at the left (\`auto\` column, 28px), then \`var(--gz-space-3)\` across to the words
 * (\`1fr\` column), the title on the first row and the description on the second, 2px apart.
 */
export function alertBoxes(
  width: number,
  title: AlertText,
  description: AlertText | null,
  hasGlyph: boolean,
  padY: number,
  padX: number,
  columnGap: number,
  border: number,
): { glyph: { x: number; y: number }; title: { x: number; y: number; width: number }; description: { x: number; y: number; width: number } | null } {
  const wordsX = border + padX + (hasGlyph ? ALERT.icon + columnGap : 0);
  const wordsWidth = Math.max(0, width - wordsX - padX - border);
  const top = border + padY;
  return {
    glyph: { x: border + padX, y: top },
    title: { x: wordsX, y: top, width: wordsWidth },
    description: description ? { x: wordsX, y: top + title.height + ALERT.rowGap, width: wordsWidth } : null,
  };
}
`;export{e as default};