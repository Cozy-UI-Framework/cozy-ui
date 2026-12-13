var e=`// The arithmetic of the kit's breadcrumb trail (.gz-breadcrumb in components.css, drawn in 2D by
// src/components/ui/breadcrumb.tsx): how wide its pieces are, and where each stands, as its
// flex-wrap: wrap wraps whole pieces when the trail is given less width than it wants.
// Dependency-free: pnpm test.

/** .gz-breadcrumb and its pieces, as the rule writes them. */
export const BREADCRUMB = {
  /** .gz-breadcrumb: gap: 6px — between neighbours on a line, and between the lines it wraps into. */
  gap: 6,
  /** .gz-breadcrumb__link: padding: 2px 4px (its margin: -2px -4px only widens the 2D hit area). */
  linkPadX: 4,
  linkPadY: 2,
  /** .gz-breadcrumb__link: border-radius: 6px — the link keeps its own, where --gz-radius-sm is 8px. */
  radius: 6,
  /** .gz-breadcrumb__sep svg: 14px square. */
  sep: 14,
} as const;

/** What a hovered link paints itself with in plastic, as .gz-breadcrumb__link:hover writes it. */
export const BREADCRUMB_PLASTIC = { hoverBackground: "var(--gz-surface-sunken)" } as const;

/** What a hovered link paints itself with under Liquid Glass, as glass.css writes it. */
export const BREADCRUMB_GLASS = { hoverBackground: "var(--gz-glass-fill)" } as const;

/** A box of the trail, in design px from its top-left corner. */
export type BreadcrumbBox = { x: number; y: number; width: number; height: number };

/** One piece of the trail: a link of it, the page at its end, or a separator between neighbours. */
export type BreadcrumbPiece =
  | { kind: "link"; index: number; box: BreadcrumbBox }
  | { kind: "page"; box: BreadcrumbBox }
  | { kind: "sep"; box: BreadcrumbBox };

/** .gz-breadcrumb__link: its label plus the 4px of padding at each side. */
export function linkWidth(labelWidth: number): number {
  return labelWidth + 2 * BREADCRUMB.linkPadX;
}

/** .gz-breadcrumb__link: its label plus the 2px of padding above and below. */
export function linkHeight(labelHeight: number): number {
  return labelHeight + 2 * BREADCRUMB.linkPadY;
}

/**
 * Where every piece of the trail stands, as flex-wrap: wrap lays it out: the links, a separator between
 * neighbours, and the page at the end, side by side on the gap the rule keeps, wrapping a whole piece to the
 * next line when \`maxWidth\` cuts the line short (a lone piece never wraps; null lays one line out, as long as
 * the trail is). The wrapped lines stand \`gap\` apart, as the rule's gap does for the rows too.
 */
export function breadcrumbLayout(
  links: { width: number; height: number }[],
  page: { width: number; height: number },
  maxWidth: number | null = null,
): { pieces: BreadcrumbPiece[]; width: number; height: number } {
  type Child = { piece: { kind: "link"; index: number } | { kind: "page" } | { kind: "sep" }; width: number; height: number };
  const children: Child[] = [];
  links.forEach((link, index) => {
    if (index > 0) children.push({ piece: { kind: "sep" }, width: BREADCRUMB.sep, height: BREADCRUMB.sep });
    children.push({ piece: { kind: "link", index }, width: link.width, height: link.height });
  });
  if (links.length > 0) children.push({ piece: { kind: "sep" }, width: BREADCRUMB.sep, height: BREADCRUMB.sep });
  children.push({ piece: { kind: "page" }, width: page.width, height: page.height });

  const pieces: BreadcrumbPiece[] = [];
  let x = 0;
  let y = 0;
  let lineHeight = 0;
  let widest = 0;
  const place = (child: Child) => {
    pieces.push({ ...child.piece, box: { x, y, width: child.width, height: child.height } } as BreadcrumbPiece);
    x += child.width + BREADCRUMB.gap;
    widest = Math.max(widest, x - BREADCRUMB.gap);
    lineHeight = Math.max(lineHeight, child.height);
  };
  for (const child of children) {
    if (maxWidth !== null && x > 0 && x + child.width > maxWidth) {
      x = 0;
      y += lineHeight + BREADCRUMB.gap;
      lineHeight = 0;
    }
    place(child);
  }
  return { pieces, width: widest, height: children.length > 0 ? y + lineHeight : 0 };
}
`;export{e as default};