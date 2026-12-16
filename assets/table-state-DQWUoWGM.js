var e=`// The arithmetic of the kit's table (.gz-table__* in components.css and glass.css, drawn in 2D by
// src/components/ui/table.tsx): the lengths its rules write, how a head's sort button cycles, and how the
// columns share the width of the board. Dependency-free: the PR workflow runs the tests without node_modules.

/** The direction of a sortable column, as .gz-table__sort's data-dir writes it. */
export type SortDirection = "asc" | "desc" | "none";

/** The lengths and faces of the table's rules, in design px, as components.css writes them. */
export const TABLE = {
  /** .gz-table__head: height 44px, with the 2px rule of --gz-outline under the strip, inside the 44px (measured on the 2D docs page). */
  headHeight: 44,
  headBorder: 2,
  /**
   * .gz-table--data .gz-table__cell: height 52px, its own 2px rule under the row. Every kit element is border-box
   * (:where([class*="gz-"])), so the 6px of padding above and below and that rule are inside the 52px. A row whose
   * content stands taller grows in 2D (the docs demo's rows, with two stacked actions: 58px); the rows here hold one
   * line and keep the 52px.
   */
  dataCellHeight: 52,
  /** .gz-table__row: border-bottom 2px; .gz-table--data .gz-table__cell: border-bottom 2px. */
  rowBorder: 2,
  dataCellBorder: 2,
  /** .gz-table__cell: padding var(--gz-space-3); the plain row stands one line of the table's small text tall. */
  /** .gz-table__sort: gap 4px, padding 4px 6px, margin-left -6px; svg 14px square. */
  sortGap: 4,
  sortPadY: 4,
  sortPadX: 6,
  sortMargin: -6,
  sortGlyph: 14,
  /** .gz-table--data .gz-checkbox: 24px square; .gz-table--data .gz-checkbox svg: 15px. */
  checkbox: 24,
  /** The loading bar of a selection cell (data-table.tsx draws Skeleton with width 22px there). */
  loadingSelect: 22,
  /** .gz-table--data .gz-table__row.is-clickable:focus-visible: outline 1px solid var(--gz-text), offset -3px in. */
  focusOutline: 1,
  focusOffset: 3,
  /** .gz-table__head.is-num .gz-table__sort: margin-left 0, margin-right -6px — the button swings the other way. */
  sortMarginNum: 6,
} as const;

/** What the table's rows paint themselves with in plastic, as .gz-table__row writes it, and the strip of head under it. */
export const TABLE_PAINT = {
  /** .gz-table__body .gz-table__row:hover: background color-mix(in srgb, var(--gz-secondary) 22%, transparent). */
  rowHover: "color-mix(in srgb, var(--gz-secondary) 22%, transparent)",
  /** .gz-table__row[data-state="selected"]: background color-mix(in srgb, var(--gz-reward) 26%, transparent). */
  rowSelected: "color-mix(in srgb, var(--gz-reward) 26%, transparent)",
  /** .gz-table__row: border-bottom 2px solid color-mix(in srgb, var(--gz-surface-sunken) 80%, transparent). */
  rowBorder: "color-mix(in srgb, var(--gz-surface-sunken) 80%, transparent)",
  /** .gz-table__head: border-bottom 2px solid var(--gz-outline). */
  headBorder: "var(--gz-outline)",
  /** .gz-table__sort:hover: background var(--gz-surface). */
  sortHover: "var(--gz-surface)",
  /** .gz-table__footer: background var(--gz-surface-sunken). */
  footer: "var(--gz-surface-sunken)",
  /** .gz-table__footer: box-shadow inset 0 2px 0 var(--gz-outline) — the light line along its top edge. */
  footerLight: "inset 0 2px 0 var(--gz-outline)",
} as const;

/** What the data table's cells paint themselves with (.gz-table--data), where each cell carries its own face. */
export const TABLE_DATA_PAINT = {
  /** .gz-table--data .gz-table__cell: background var(--gz-surface). */
  cell: "var(--gz-surface)",
  /** .gz-table--data .gz-table__body .gz-table__row:hover .gz-table__cell. */
  cellHover: "color-mix(in srgb, var(--gz-secondary) 22%, var(--gz-surface))",
  /** .gz-table--data .gz-table__row[data-state="selected"] .gz-table__cell. */
  cellSelected: "color-mix(in srgb, var(--gz-reward) 24%, var(--gz-surface))",
  /** .gz-table--data .gz-table__cell: border-bottom 2px solid color-mix(in srgb, var(--gz-surface-sunken) 80%, transparent). */
  cellBorder: "color-mix(in srgb, var(--gz-surface-sunken) 80%, transparent)",
} as const;

/** What the head's rule under the strip is under Liquid Glass (glass.css: .gz-table__head). */
export const TABLE_GLASS_PAINT = {
  headBorder: "color-mix(in srgb, var(--gz-outline) 25%, transparent)",
} as const;

/** How a head's sort button cycles (data-table.tsx: click cycles ascending → descending → off). */
export function cycleSort(direction: SortDirection): SortDirection {
  return direction === "none" ? "asc" : direction === "asc" ? "desc" : "none";
}

/** How far the sort glyph is turned about its centre, in degrees (.gz-table__sort[data-dir="desc"] svg: rotate 180deg). */
export function sortGlyphTurn(direction: SortDirection): number {
  return direction === "desc" ? 180 : 0;
}

/**
 * How wide each column of a board stands, in design px: the fixed widths are kept, the "fill" ones share what
 * is left of \`room\` equally, and a room too small for the fixed ones leaves the fill columns nothing.
 */
export function columnWidths(columns: readonly { width?: number | "fill" }[], room: number): number[] {
  const wanted = columns.map((column) => column.width ?? "fill");
  const fixed = wanted.reduce<number>((sum, width) => (width === "fill" ? sum : sum + width), 0);
  const fills = wanted.filter((width) => width === "fill").length;
  const each = fills > 0 ? Math.max(0, (room - fixed) / fills) : 0;
  return wanted.map((width) => (width === "fill" ? each : width));
}

/** Where each column of the widths starts, from the left edge of the row. */
export function columnStarts(widths: readonly number[]): number[] {
  const starts: number[] = [];
  let cursor = 0;
  for (const width of widths) {
    starts.push(cursor);
    cursor += width;
  }
  return starts;
}

/** Where a column of a board stands, in design px from the row's left edge. */
export type TableColumnBox = {
  /** Where the column starts, and how wide it stands. */
  x: number;
  width: number;
  /** Where the words of its cells begin, and where they end: a padding in from its edges. */
  start: number;
  end: number;
};

/**
 * The column at \`at\` among a board's columns (\`columnStarts\`, \`columnWidths\`), with the room the words of its cells
 * have: .gz-table__cell and .gz-table__head are padded \`pad\` (--gz-space-3), and a cell that ends its words
 * (.is-num) ends them a padding in from where the column ends. A column that is not there stands nowhere and has
 * nothing — never NaN, which would carry into every place worked out from it.
 */
export function tableColumnBox(starts: readonly number[], widths: readonly number[], at: number, pad: number): TableColumnBox {
  const x = starts[at] ?? 0;
  const width = widths[at] ?? 0;
  return { x, width, start: x + pad, end: x + width - pad };
}

/** How tall a row of the plain table stands: the cell's --gz-space-3 above and below one line of the table's small text (.gz-table__cell, .gz-table). */
export function tableRowHeight(tokens: { space: { "3": number }; font: { sizeSm: number; lineHeight: number } }): number {
  return 2 * tokens.space["3"] + tokens.font.sizeSm * tokens.font.lineHeight;
}

/**
 * How the rows of a sorted column stand: numbers by their value, words by the collator the 2D one sorts with
 * (String.localeCompare), rows the column leaves wordless last.
 */
export function sortRows<T>(rows: readonly T[], read: (row: T) => string, direction: "asc" | "desc"): T[] {
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const rank = (row: T): number => {
    const value = read(row);
    return value === "" ? 1 : 0;
  };
  const ordered = [...rows].sort((a, b) => {
    const wordless = rank(a) - rank(b);
    if (wordless !== 0) return wordless;
    const byValue = collator.compare(read(a), read(b));
    return direction === "asc" ? byValue : -byValue;
  });
  return ordered;
}

/**
 * The words of a row, as the mirror reads the row as one control's name (the 2D <tr> is named by its cells):
 * the cells joined with ", ".
 */
export function rowLabel(cells: readonly string[]): string {
  return cells.filter((cell) => cell.trim() !== "").join(", ");
}
`;export{e as default};