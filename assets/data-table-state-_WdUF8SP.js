var e=`// The arithmetic of the kit's data table (.gz-dt__* in components.css and glass.css, drawn in 2D by
// src/components/ui/data-table.tsx on TanStack Table): the lengths its rules write, what the search and the
// facets leave on the rows, how the pages count and cut, and what a facet button says it holds. The Spatial
// one takes plain columns and rows and imports no package; this module is dependency-free, as the PR workflow
// runs the tests without node_modules.

/** The lengths of .gz-dt__* in design px, as components.css writes them. */
export const DT = {
  /** .gz-dt: gap var(--gz-space-3) between the toolbar, the board and the pager. */
  /** .gz-dt__search: flex 1 1 220px, max-width 320px; svg 18px at left 12px; .gz-input min-height 40px, padding-left 38px. */
  searchWidth: 320,
  searchGlyph: 18,
  searchGlyphLeft: 12,
  searchFieldHeight: 40,
  searchPadLeft: 38,
  /** .gz-dt__facet: gap 6px; min-height 40px; padding 0 12px; svg 16px; :hover translate 0 -1px; [data-active] box-shadow 0 3px 0. */
  facetGap: 6,
  facetHeight: 40,
  facetPadX: 12,
  facetGlyph: 16,
  facetHoverLift: 1,
  facetActiveDrop: 3,
  /** .gz-dt__facet-values: gap 4px, padding-left 6px, border-left 2px. */
  facetValuesGap: 4,
  facetValuesPad: 6,
  facetValuesBorder: 2,
  /** .gz-dt__chip: padding 0 6px; border-radius 6px; line-height 20px. */
  chipPadX: 6,
  chipRadius: 6,
  chipLine: 20,
  /** .gz-dt__pop: width 260px, padding var(--gz-space-2); .gz-dt__pop-search min-height 38px; .gz-dt__pop-list max-height 260px; .gz-dt__pop-item min-height 40px. */
  popWidth: 260,
  popPad: 8,
  popSearchHeight: 38,
  popListHeight: 260,
  popItemHeight: 40,
  /** .gz-dt__pop-foot: margin-top var(--gz-space-2); padding-top var(--gz-space-2); border-top 2px. */
  popFootBorder: 2,
  /** .gz-dt__select-bar: min-height 48px; padding 2px var(--gz-space-2) 0 var(--gz-space-4); border-bottom 2px. */
  selectBarHeight: 48,
  selectBarPadTop: 2,
  selectBarBorder: 2,
  /** .gz-dt__action.gz-button: margin-bottom 4px. */
  actionMargin: 4,
  /** .gz-button--sm, the toolbar's Reset and the facet board's Clear filter: min-height var(--gz-size-control-sm), margin-bottom calc(var(--gz-depth-lift-sm) + 3px). */
  smallButtonMargin: 3,
  /** .gz-dt__board: margin-bottom calc(var(--gz-depth-lift-sm) + 4px), room for the wall under its shadow; it stands between the board and the pager, on top of the grid's gap. */
  boardMargin: 4,
  /** .gz-dt__size-trigger.gz-select: width 78px; min-height 38px. */
  sizeTriggerWidth: 78,
  sizeTriggerHeight: 38,
  /** .gz-dt__state: min-height 160px; .gz-dt__state--error svg: 24px. */
  stateMinHeight: 160,
  errorGlyph: 24,
  /** The selection column the 2D one adds (data-table.tsx: size 52), its checkbox 24px (.gz-table--data .gz-checkbox). */
  selectColumn: 52,
  /** The loading bar of a selection cell (data-table.tsx draws Skeleton with width 22px there). */
  loadingSelect: 22,
  /** The columns menu opens from the 44px square of .gz-button--icon .gz-button--sm; its glyph 1.15em of size-sm. */
  iconButton: 44,
  /** The loading rows the 2D one draws (data-table.tsx: Math.min(pagination.pageSize, 8)). */
  loadingRows: 8,
  /** data-table.tsx: maxHeight 560, pageSizes [10, 20, 50]. */
  bodyHeight: 560,
  pageSizes: [10, 20, 50],
} as const;

/** The animation the selection bar comes in with, as .gz-dt__select-bar plays it. */
export const DT_ANIMATION = { selectBar: "gz-rise var(--gz-motion-base) var(--gz-motion-ease-out)" } as const;

/** The tokens .gz-dt is laid out with: its gaps, the small lift under its boards, and the sizes its buttons stand. */
export type DataTableLineTokens = {
  border: { thick: number };
  depth: { liftSm: number };
  space: { "2": number; "3": number };
  size: { controlSm: number; touch: number };
};

/** One flex line of .gz-dt: how tall it stands, and where what it holds stands in it. */
export type DataTableLine = {
  /** How tall the line stands: as tall as the tallest margin box in it. */
  height: number;
  /** Where a thing \`box\` tall, with \`margin\` under it, stands from the top of the line (align-items: center). */
  top: (box: number, margin?: number) => number;
};

/**
 * Where the toolbar, the board and the pager of .gz-dt stand, in design px from the top of the table, as the
 * grid and its flex lines lay them out. A flex line stands as tall as the tallest margin box in it, and what a
 * line holds is centred in it by its margin box: an icon action (.gz-button--icon.gz-button--sm, 44px, with the
 * 4px .gz-dt__action puts under it) fills the 48px line from its top, and the 40px search is centred beside it.
 * The grid's gap stands between the margin boxes of two rows, so the board's own margin-bottom (lift-sm + 4px)
 * comes on top of the gap before the pager.
 */
export function dataTableLines(
  tokens: DataTableLineTokens,
  { border, selectBar = 0, headHeight, bodyHeight }: { border: number; selectBar?: number; headHeight: number; bodyHeight: number },
) {
  const line = (tallest: number, margin: number): DataTableLine => {
    const height = tallest + margin;
    return { height, top: (box, under = 0) => (height - box - under) / 2 };
  };
  // .gz-dt__toolbar and .gz-dt__pager: the tallest thing in each is an icon action, 44px and 4px under it. The search
  // and a facet (40px) and .gz-button--sm (36px and lift-sm + 3px under it: 44px) fit under that.
  const toolbar = line(tokens.size.touch, DT.actionMargin);
  const pager = line(tokens.size.touch, DT.actionMargin);
  const gap = tokens.space["3"];
  const boardMargin = tokens.depth.liftSm + DT.boardMargin;
  // .gz-dt__board: its border, the selection bar while rows are chosen, the head and the scrolling body.
  const board = 2 * border + selectBar + headHeight + bodyHeight;
  const boardTop = toolbar.height + gap;
  const pagerTop = boardTop + board + boardMargin + gap;
  return {
    toolbar,
    pager,
    board,
    boardTop,
    boardMargin,
    pagerTop,
    height: pagerTop + pager.height,
    /** What stands under .gz-button--sm: the toolbar's Reset and the facet board's Clear filter. */
    smallButtonMargin: tokens.depth.liftSm + DT.smallButtonMargin,
  };
}

/** What the data table's own pieces paint themselves with in plastic, as their rules write them. */
export const DT_PAINT = {
  /** .gz-dt__select-bar: background color-mix(in srgb, var(--gz-reward) 30%, var(--gz-surface)); border-bottom 2px solid var(--gz-outline). */
  selectBar: "color-mix(in srgb, var(--gz-reward) 30%, var(--gz-surface))",
  selectBarRule: "var(--gz-outline)",
  /** .gz-dt__facet: border var(--gz-border-thin) dashed var(--gz-outline-soft), background var(--gz-surface); :hover border-color var(--gz-outline). */
  facetFace: "var(--gz-surface)",
  facetBorder: "var(--gz-outline-soft)",
  facetBorderHover: "var(--gz-outline)",
  /** .gz-dt__facet[data-active]: border-style solid, border-color var(--gz-outline), box-shadow 0 3px 0 var(--gz-outline). */
  facetBorderActive: "var(--gz-outline)",
  facetDrop: "0 3px 0 var(--gz-outline)",
  /** .gz-dt__facet-values: border-left 2px solid var(--gz-surface-sunken). */
  facetValuesRule: "var(--gz-surface-sunken)",
  /** .gz-dt__chip: background var(--gz-secondary), color var(--gz-secondary-text). */
  chip: "var(--gz-secondary)",
  /** .gz-dt__pop-item:hover: background color-mix(in srgb, var(--gz-secondary) 35%, transparent). */
  popItemHover: "color-mix(in srgb, var(--gz-secondary) 35%, transparent)",
  /** .gz-dt__pop-foot: border-top 2px solid var(--gz-surface-sunken). */
  popFootRule: "var(--gz-surface-sunken)",
  /** .gz-dt__state: border var(--gz-border-thin) dashed var(--gz-outline-soft); --error border-color var(--gz-danger). */
  stateBorder: "var(--gz-outline-soft)",
  stateBorderError: "var(--gz-danger)",
} as const;

/** What they paint themselves with under Liquid Glass (glass.css: .gz-dt__select-bar). */
export const DT_GLASS_PAINT = {
  selectBar: "color-mix(in srgb, var(--gz-reward) 24%, transparent)",
} as const;

/**
 * What the global search leaves on the rows, as the 2D one's "includesString" does: the query whole,
 * case-insensitively, in any of the row's words.
 */
export function rowMatchesQuery(query: string, values: readonly string[]): boolean {
  const q = query.trim().toLowerCase();
  return q === "" || values.some((value) => value.toLowerCase().includes(q));
}

/** What a facet leaves on the rows (data-table.tsx, facetFilter): nothing chosen keeps everything. */
export function facetKeeps(chosen: readonly string[], value: string): boolean {
  return chosen.length === 0 || chosen.includes(value);
}

/** The rows the search and the facets leave, in their own order. */
export function filterRows<T>(
  rows: readonly T[],
  query: string,
  facets: readonly { column: number; chosen: readonly string[] }[],
  read: (row: T, column: number) => string,
  cells: (row: T) => readonly string[],
): T[] {
  return rows.filter((row) => rowMatchesQuery(query, cells(row)) && facets.every((facet) => facetKeeps(facet.chosen, read(row, facet.column))));
}

/** One value a facet offers, and how many rows hold it. */
export type FacetOption = { value: string; count: number };

/** The options of a facet: the column's distinct values with their counts, by the collator, as the 2D one sorts them. */
export function facetOptions<T>(rows: readonly T[], read: (row: T) => string): FacetOption[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = read(row);
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

/** The counts of a facet over the rows its own filter does not apply to, as the 2D faceted row model counts them. */
export function facetCounts<T>(
  rows: readonly T[],
  query: string,
  facets: readonly { column: number; chosen: readonly string[] }[],
  except: number,
  read: (row: T, column: number) => string,
  cells: (row: T) => readonly string[],
): FacetOption[] {
  return facetOptions(filterRows(rows, query, facets.filter((facet) => facet.column !== except), read, cells), (row) => read(row, except));
}

/** The chips a facet button shows (data-table.tsx): up to two chosen values, then "N selected". */
export function facetChips(chosen: readonly string[]): string[] {
  return chosen.length > 2 ? [\`\${chosen.length} selected\`] : [...chosen];
}

/** What checking or unchecking one value leaves chosen (a facet's value, a row's checkbox): \`on\` is the state the checkbox turns to. */
export function toggleValue(chosen: readonly string[], value: string, on: boolean): string[] {
  const rest = chosen.filter((kept) => kept !== value);
  return on ? [...rest, value] : rest;
}

/** Whether every row of the page is among the chosen ones (the select-all checkbox of the head). */
export function allSelected(selection: readonly string[], pageIds: readonly string[]): boolean {
  return pageIds.length > 0 && pageIds.every((id) => selection.includes(id));
}

/** What choosing every row of the page, or clearing them all, leaves chosen: the rest of the selection keeps its own order. */
export function togglePage(selection: readonly string[], pageIds: readonly string[], on: boolean): string[] {
  return on ? [...new Set([...selection, ...pageIds])] : selection.filter((id) => !pageIds.includes(id));
}

/** The rows a selection names, in the order they are chosen; ids the table no longer holds fall away. */
export function chosenRows<T>(byId: ReadonlyMap<string, T>, selection: readonly string[]): T[] {
  return selection.flatMap((id) => (byId.has(id) ? [byId.get(id) as T] : []));
}

/** How many pages the rows fill, one at the least (data-table.tsx: Math.max(1, getPageCount())). */
export function pageCountOf(filtered: number, pageSize: number): number {
  return Math.max(1, Math.ceil(filtered / Math.max(1, pageSize)));
}

/** The rows of one page. */
export function pageSlice<T>(rows: readonly T[], pageIndex: number, pageSize: number): T[] {
  return rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
}

/** The page the user is on, held inside the count (data-table.tsx keeps the page in range when filters shrink the list). */
export function clampPage(page: number, pageCount: number): number {
  return Math.min(Math.max(0, page), pageCount - 1);
}

/** What the pager says: "from–to of filtered", from 1, nothing when there are no rows (data-table.tsx). */
export function pagerRange(pageIndex: number, pageSize: number, filtered: number): { from: number; to: number } {
  return {
    from: filtered === 0 ? 0 : pageIndex * pageSize + 1,
    to: Math.min(filtered, (pageIndex + 1) * pageSize),
  };
}
`;export{e as default};