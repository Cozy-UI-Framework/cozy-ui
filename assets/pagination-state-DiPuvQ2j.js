var e=`// The arithmetic of the kit's pager (.gz-pagination in components.css, drawn in 2D by
// src/components/ui/pagination.tsx on the kit's button): the pages the window of three shows, and the
// lengths of the pieces of its row. Dependency-free: pnpm test.

/** .gz-pagination and the pieces its row holds, as the rules write them. */
export const PAGINATION = {
  /** .gz-pagination__ellipsis: a 36px square, the dots glyph centred in it. */
  ellipsis: 36,
  /** .gz-button svg: 1.15em — the chevron of a step button, of its label's own size (font-size-sm on .gz-button--sm). */
  glyphEm: 1.15,
  /** aria-label of the two steps, as the 2D PaginationPrevious and PaginationNext name themselves. */
  previousLabel: "Previous page",
  nextLabel: "Next page",
  /** The words the two steps show from sm up (PaginationPrevious and PaginationNext: \`<span class="hidden sm:inline">\`): the step back with its chevron before them, the step forward with its chevron after. */
  previousText: "Previous",
  nextText: "Next",
} as const;

export type PagerWindow = {
  /** The pages the row shows, in order. */
  pages: number[];
  /** Whether a row of hidden pages stands before the shown ones (an ellipsis). */
  leading: boolean;
  /** Whether a row of hidden pages stands after them. */
  trailing: boolean;
  /** Whether there is a page before this one (the 2D demo's aria-disabled on Previous). */
  previous: boolean;
  /** Whether there is a page after this one. */
  next: boolean;
};

/**
 * The pages the 2D pager's own demo shows: the window [page - 1, page, page + 1], held to the count, the first or
 * the last page added when it is the only one outside it, with an ellipsis at each end where pages stand hidden
 * between the window and the ends.
 */
export function paginationPages(page: number, pageCount: number): PagerWindow {
  const pages = [page - 1, page, page + 1].filter((at) => at >= 1 && at <= pageCount);
  // An ellipsis stands where more than one page is hidden, as in the 2D demo: where the first or the last page is
  // the only one outside the window, it shows itself.
  if (pages[0] === 2) pages.unshift(1);
  if (pages[pages.length - 1] === pageCount - 1) pages.push(pageCount);
  return {
    pages,
    leading: pages.length > 0 ? pages[0] > 1 : false,
    trailing: pages.length > 0 ? pages[pages.length - 1] < pageCount : false,
    previous: pages.includes(page) && page > 1,
    next: pages.includes(page) && page < pageCount,
  };
}

/** .gz-button--icon .gz-button--sm: the square a page link is, --gz-size-touch each way. */
export function pageLinkSize(tokens: { size: { touch: number } }): { width: number; height: number } {
  return { width: tokens.size.touch, height: tokens.size.touch };
}

/** The width of a step button (.gz-button--icon .gz-button--sm with \`w-auto px-3\`): its padding, the chevron
 * 1.15em of its small label, the --gz-space-1 gap between them, and the label — or the padding around the
 * chevron alone, where the 2D demo hides the label under 640px. */
export function stepSize(
  labelWidth: number,
  tokens: { space: Record<"1" | "3", number>; font: { sizeSm: number }; size: { touch: number } },
  { label = true, glyphEm = PAGINATION.glyphEm }: { label?: boolean; glyphEm?: number } = {},
): { width: number; height: number } {
  const glyph = glyphEm * tokens.font.sizeSm;
  return label
    ? { width: 2 * tokens.space["3"] + glyph + tokens.space["1"] + labelWidth, height: tokens.size.touch }
    : { width: 2 * tokens.space["3"] + glyph, height: tokens.size.touch };
}
`;export{e as default};