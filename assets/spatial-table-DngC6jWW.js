var e=`// The kit's plain table (.gz-table__* in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/table.tsx): a board (.gz-table-wrap) with a head strip 44px tall and the rows a window
// scrolls — the header sticks where the 2D one sticks, at the top of the scrolling body (.gz-table--data
// .gz-table__head) — while a SpatialList mounts only the rows the window shows. A column that sorts carries
// the 2D sort button (.gz-table__sort): pressing it runs the column ascending, descending, then back to its
// own order, its arrow-up swinging about its centre on the rule's own rotate transition. A row is a control
// when the app opens rows, as the 2D data table's is-clickable rows take their tab stop then: it takes its
// place on the mirror, and the tints of the rule — the hovered --gz-secondary, the chosen --gz-reward — lie
// over the board. The app gives plain columns and rows: no TanStack Table, no dependency beyond the kit.
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { cssColor, cssColorString } from "../css";
import { paintTableRow, type TableRowFace } from "../table-paint";
import {
  TABLE,
  TABLE_GLASS_PAINT,
  TABLE_PAINT,
  columnStarts,
  columnWidths,
  cycleSort,
  rowLabel,
  sortGlyphTurn,
  sortRows,
  tableRowHeight,
  type SortDirection,
} from "../table-state";
import { SpatialGlyph } from "../glyph";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialList } from "../list";
import { SPATIAL_REST, type GoozzSpatialMaterial, type SpatialAccent, type SpatialPose } from "../material";
import { SpatialPaint } from "../paint-plane";
import { SPATIAL_SCROLLBAR_PX } from "../scroll-state";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, spatialBorderPx, useSpatialFrame, type SpatialBox } from "../surface";
import { useSpatialValue } from "../state";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";

/** How a cell of the kit's table sits (.is-num right-aligns numbers and dates). */
export type SpatialTableAlign = "start" | "end";

export type SpatialTableColumn = {
  /** The words of the head cell (.gz-table__head). */
  title: string;
  /** How wide the column stands, in design px; "fill" shares what is left of the board equally. Default "fill". */
  width?: number | "fill";
  /** How the cells and their head sit. Default "start"; "end" is the .is-num of the 2D one. */
  align?: SpatialTableAlign;
  /** The head carries the 2D sort button: pressing it cycles ascending → descending → off. */
  sortable?: boolean;
};

/** The words of one cell, with the ink of the kit it is read in. */
export type SpatialTableCell = string | { text: string; ink?: "auto" | "muted" | SpatialAccent };

export type SpatialTableRow = {
  /** What identifies the row (the 2D demo's \`key={r.plot}\`). */
  id: string;
  /** One cell per column, as the words the cell shows. */
  cells: SpatialTableCell[];
};

export type SpatialTableFooterCell = {
  /** The words of the cell. */
  text: string;
  /** How many columns the cell runs over, as colSpan does. Default 1. */
  span?: number;
  /** How the cell sits. */
  align?: SpatialTableAlign;
};

/** A column that sorts, as the head holds it: which column, and which way it runs. */
export type SpatialTableSort = { column: number; dir: "asc" | "desc" };

/** The words a cell shows. */
const cellText = (cell: SpatialTableCell): string => (typeof cell === "string" ? cell : cell.text);
/** The ink a cell is read in. */
const cellInk = (cell: SpatialTableCell): "auto" | "muted" | SpatialAccent => (typeof cell === "string" ? "auto" : cell.ink ?? "auto");

/** The face a row wears, from the rule's words: the hovered or chosen tint over the board, and the 2px rule under every row but the last. */
function rowFace(last: boolean, hovered: boolean, selected: boolean, words: { hover: string; chosen: string; border: string }): TableRowFace {
  return {
    tint: hovered ? words.hover : selected ? words.chosen : null,
    border: last ? null : words.border,
    ring: null,
  };
}

/**
 * The 2D TableSortButton (.gz-table__sort): the head's words and the kit's arrow-up on nothing at all, inside
 * its 4px of padding, the button swung out over the head's own padding (margin-left -6px; an is-num head swings
 * it the other way). Hovered, the surface face lies behind it and the words take the table's own ink; pressed,
 * the column's sort cycles. The arrow swings about its centre on the rule's rotate transition
 * (var(--gz-motion-base) var(--gz-motion-ease-bounce)); a column at rest shows no arrow at all.
 */
function SpatialTableSortButton({
  box,
  title,
  direction = "none",
  align = "start",
  onToggle,
  material,
}: {
  /** The head cell's box, in design px of the face the head stands on. */
  box: SpatialBox;
  title: string;
  direction?: SortDirection;
  align?: SpatialTableAlign;
  onToggle?: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const { state, pointerHandlers } = useSpatialControl({
    id: \`spatial-table-sort-\${React.useId()}\`,
    // The name the 2D data table gives its own sort button (data-table.tsx, DataTableColumnHeader).
    label: \`Sort by \${title}\${direction === "none" ? "" : direction === "asc" ? ", ascending" : ", descending"}\`,
    onPress: onToggle,
  });
  // .gz-table__sort svg: transition rotate var(--gz-motion-base) var(--gz-motion-ease-bounce).
  const turn = useSpatialTween(sortGlyphTurn(direction), tokens.motion.base, tokens.motion.easeBounce);
  const pose = React.useRef<SpatialPose>({ ...SPATIAL_REST });
  useFrame(() => {
    pose.current.turn = turn.current;
  });

  if (!frame || !box) return null;
  const hovered = state.phase === "hovered";
  const words = measure(title, "tiny");
  // .gz-table__sort[data-dir="none"] svg { display: none }: a column at rest carries no arrow.
  const arrow = direction === "none" ? 0 : TABLE.sortGlyph;
  const width = 2 * TABLE.sortPadX + words.width + (arrow ? TABLE.sortGap + arrow : 0);
  const height = 2 * TABLE.sortPadY + words.height;
  // .gz-table__sort: margin-left -6px; .gz-table__head.is-num .gz-table__sort: margin-left 0, margin-right -6px.
  const pad = tokens.space["3"];
  const at: SpatialBox = {
    x: align === "end" ? box.x + box.width - pad + TABLE.sortPadX - width : box.x + pad - TABLE.sortPadX,
    y: box.y + (box.height - height) / 2,
    width,
    height,
  };
  // .gz-table__sort:hover: background var(--gz-surface), the surface face lying behind the words.
  const paintHover = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const colour = cssColor(TABLE_PAINT.sortHover, read);
      if (!colour) return;
      ctx.fillStyle = cssColorString(colour);
      ctx.fillRect(0, 0, width * k, height * k);
    },
    [read, width, height],
  );

  return (
    <group position={frame.place(at)}>
      <SpatialSurface
        size={[width * px(1), height * px(1)]}
        material={material}
        relief="flat"
        finish="none"
        border={0}
        band={0}
        depth={0}
        radius={tokens.radius.sm}
        animate={false}
        paint={hovered ? paintHover : undefined}
        handlers={pointerHandlers}
        hitPadding={0}
      >
        <SpatialText variant="tiny" tone={hovered ? "auto" : "muted"} box={{ x: TABLE.sortPadX, y: height / 2 }}>
          {title}
        </SpatialText>
        {arrow > 0 && (
          <SpatialGlyph glyph="arrow-up" size={TABLE.sortGlyph} tone={hovered ? "auto" : "muted"} pose={pose} at={{ x: TABLE.sortPadX + words.width + TABLE.sortGap + arrow / 2, y: height / 2 }} material={material} />
        )}
      </SpatialSurface>
    </group>
  );
}

/**
 * 3D table, the .gz-table of the kit with real depth: the board of the rule, the grey sentence-case heads
 * on their 2px outline rule, and the rows a window scrolls with the header standing at its top — where the 2D
 * sticky header stands. Rows show one line of the table's small text each; the hover and chosen tints of the
 * rule lie over the board behind them.
 */
function SpatialTable({
  label,
  columns,
  rows,
  caption,
  footer,
  sort: sortProp,
  defaultSort,
  onSortChange,
  selectedIds,
  onRowPress,
  height: bodyHeight = 560,
  width,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  /** The accessible name of the table, as the 2D one takes one. */
  label: string;
  columns: SpatialTableColumn[];
  rows: SpatialTableRow[];
  /** The caption of the table (.gz-table__caption, caption-side: bottom). */
  caption?: string;
  /** The cells of the footer strip (.gz-table__footer). */
  footer?: SpatialTableFooterCell[];
  /** The column that sorts and the way it runs; leave it out and the table keeps its own. */
  sort?: SpatialTableSort | null;
  defaultSort?: SpatialTableSort | null;
  onSortChange?: (sort: SpatialTableSort | null) => void;
  /** The rows whose data-state is "selected" (the chosen tint of the rule). */
  selectedIds?: readonly string[];
  /** Opens the row: the rows become controls that take their place on the mirror, as the 2D is-clickable rows take their tab stop. */
  onRowPress?: (row: SpatialTableRow) => void;
  /** How tall the scrolling body stands, in design px: the 2D data table's own default for the scrolling body (560). */
  height?: number;
  /** How wide the board stands, in design px. */
  width: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const tableId = \`spatial-table-\${React.useId()}\`;
  // The table reads as one set under its name (the 2D <table>'s aria-label), its rows stepping by the list's arrows.
  const grid = useSpatialGroup(tableId, label, "grid");
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const glass = colors.isGlass;
  const border = spatialBorderPx("plain", glass, tokens);
  const cellPad = tokens.space["3"];

  // The way a column sorts, kept by the table when the app does not.
  const [sort, setSort] = useSpatialValue<SpatialTableSort | null>(sortProp, defaultSort ?? null, onSortChange);
  const toggleOf = (at: number) => () => {
    const current: SortDirection = sort?.column === at ? sort.dir : "none";
    const next = cycleSort(current);
    setSort(next === "none" ? null : { column: at, dir: next });
  };

  // The rows in the order the sort runs them (numbers by their value, words by the collator).
  const ordered = React.useMemo(() => {
    if (!sort || sort.column >= columns.length) return rows;
    return sortRows(rows, (row) => cellText(row.cells[sort.column] ?? ""), sort.dir);
  }, [rows, sort, columns.length]);

  // How wide each column stands, and where it starts: the fills share what the scrollbar does not take, as a
  // 2D table's columns share the room the body's scrollbar leaves them.
  const rowLine = tableRowHeight(tokens);
  const footerLine = footer ? rowLine : 0;
  const captionLine = caption ? measure(caption, "small").height : 0;
  const scrolls = ordered.length * rowLine > bodyHeight;
  const contentWidth = Math.max(0, width - 2 * border - (scrolls ? SPATIAL_SCROLLBAR_PX : 0));
  const widths = columnWidths(columns, contentWidth);
  const starts = columnStarts(widths);
  const aligns = columns.map((column) => column.align);
  const boardHeight = 2 * border + TABLE.headHeight + bodyHeight + footerLine + (caption ? 2 * cellPad + captionLine : 0);

  return (
    <group position={position} rotation={rotation} scale={scale} name={tableId} userData={{ spatialLabel: label }}>
      {/* .gz-table-wrap: the board on its wall of --gz-surface-wall and the outline band, --gz-depth-lift-sm of it; under Liquid Glass the clear board of the panels, still cut radius-lg. */}
      <SpatialSurface
        size={[width * px(1), boardHeight * px(1)]}
        tone="surface"
        material={material}
        relief={glass ? "flat" : "raised"}
        finish="plain"
        border={border}
        band={glass ? 0 : tokens.border.thick}
        depth={glass ? tokens.depth.lift : tokens.depth.liftSm}
        radius={tokens.radius.lg}
        animate={false}
      >
        {/* The grid stands round what the board holds on the mirror: its sort buttons and its rows are read inside it. */}
        <SpatialGroupContext.Provider value={grid}>
          {/* .gz-table__head: the strip of heads, and the 2px outline rule under it (glass.css takes a quarter of the outline there). */}
          <TableHeads columns={columns} widths={widths} starts={starts} sort={sort} toggleOf={toggleOf} border={border} contentWidth={contentWidth} material={material} />
          {/* The rows: a window that scrolls, the header standing at its top where the 2D sticky header stands,
              and the rows a list that mounts only the ones the window shows. */}
          {/* The window is as wide as the board inside its border; the scrollbar stands in the room the rows leave
              at its right edge, over no column of theirs. */}
          <SpatialScroller box={{ x: border, y: border + TABLE.headHeight, width: width - 2 * border, height: bodyHeight }}>
            <SpatialList items={ordered} itemSize={rowLine} itemAcross={contentWidth} keyOf={(row) => row.id}>
              {(row, index, box) =>
                onRowPress ? (
                  <LiveRow
                    key={row.id}
                    box={box}
                    row={row}
                    aligns={aligns}
                    widths={widths}
                    starts={starts}
                    cellPad={cellPad}
                    line={rowLine}
                    last={index === ordered.length - 1}
                    selected={selectedIds?.includes(row.id) ?? false}
                    label={rowLabel(row.cells.map(cellText))}
                    material={material}
                    onPress={() => onRowPress(row)}
                  />
                ) : (
                  <StaticRow
                    key={row.id}
                    box={box}
                    row={row}
                    aligns={aligns}
                    widths={widths}
                    starts={starts}
                    cellPad={cellPad}
                    line={rowLine}
                    last={index === ordered.length - 1}
                    selected={selectedIds?.includes(row.id) ?? false}
                    material={material}
                  />
                )
              }
            </SpatialList>
          </SpatialScroller>
          {footer && <TableFooter cells={footer} widths={widths} starts={starts} cellPad={cellPad} at={{ x: border, y: border + TABLE.headHeight + bodyHeight, width: contentWidth, height: footerLine }} material={material} />}
          {caption && (
            // .gz-table__caption: the small muted words of the rule, centred under the body.
            <SpatialText variant="small" tone="muted" align="center" box={{ x: contentWidth / 2, y: border + TABLE.headHeight + bodyHeight + footerLine + cellPad + captionLine / 2 }}>
              {caption}
            </SpatialText>
          )}
        </SpatialGroupContext.Provider>
      </SpatialSurface>
    </group>
  );
}

/** The strip of heads: the 2px outline rule under it, then each head's words, or the sort button of a column that sorts. */
function TableHeads({
  columns,
  widths,
  starts,
  sort,
  toggleOf,
  border,
  contentWidth,
  material,
}: {
  columns: SpatialTableColumn[];
  widths: number[];
  starts: number[];
  sort: SpatialTableSort | null;
  toggleOf: (at: number) => () => void;
  border: number;
  contentWidth: number;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { colors, read } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  const glass = colors.isGlass;
  // .gz-table__head: border-bottom 2px solid var(--gz-outline); under Liquid Glass a quarter of it (glass.css).
  const rule = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const colour = cssColor(glass ? TABLE_GLASS_PAINT.headBorder : TABLE_PAINT.headBorder, read);
      if (!colour) return;
      ctx.fillStyle = cssColorString(colour);
      ctx.fillRect(0, 0, contentWidth * k, TABLE.headBorder * k);
    },
    [glass, read, contentWidth],
  );
  return (
    <group>
      <group position={frame.place({ x: 0, y: border + TABLE.headHeight - TABLE.headBorder, width: contentWidth, height: TABLE.headBorder })}>
        <SpatialPaint size={{ width: contentWidth, height: TABLE.headBorder }} paint={rule} />
      </group>
      {columns.map((column, at) => {
        const box: SpatialBox = { x: starts[at], y: border, width: widths[at], height: TABLE.headHeight };
        const direction: SortDirection = sort?.column === at ? sort.dir : "none";
        if (column.sortable) {
          return <SpatialTableSortButton key={column.title} box={box} title={column.title} direction={direction} align={column.align} onToggle={toggleOf(at)} material={material} />;
        }
        // .gz-table__head: the words of a column that does not sort, in --gz-text-muted.
        return <HeadWords key={column.title} box={box} title={column.title} align={column.align} material={material} />;
      })}
    </group>
  );
}

/** The words of a head that does not sort (.gz-table__head, on its cell's --gz-space-3 of padding). */
function HeadWords({ box, title, align, material }: { box: SpatialBox; title: string; align?: SpatialTableAlign; material?: GoozzSpatialMaterial }) {
  const { tokens } = useGoozzSpatialTheme(material);
  const pad = tokens.space["3"];
  return (
    <SpatialText variant="tiny" tone="muted" align={align === "end" ? "right" : "left"} box={align === "end" ? { x: box.x + box.width - pad, y: box.y + TABLE.headHeight / 2 } : { x: box.x + pad, y: box.y + TABLE.headHeight / 2 }}>
      {title}
    </SpatialText>
  );
}

/** The cells of one row, as its face lays them out: one line of the table's small text each, on the cell's --gz-space-3 of padding, at the right where the column is an .is-num one. */
function RowCells({ row, aligns, widths, starts, cellPad, line }: { row: SpatialTableRow; aligns: (SpatialTableAlign | undefined)[]; widths: number[]; starts: number[]; cellPad: number; line: number }) {
  return (
    <>
      {row.cells.slice(0, widths.length).map((cell, at) => {
        const end = aligns[at] === "end";
        return (
          <SpatialText key={at} variant="small" tone={cellInk(cell)} align={end ? "right" : "left"} box={{ x: end ? starts[at] + widths[at] - cellPad : starts[at] + cellPad, y: line / 2 }}>
            {cellText(cell)}
          </SpatialText>
        );
      })}
    </>
  );
}

/** A row that opens nothing, as the 2D table's own rows are: content of the board, on no mirror of its own. */
function StaticRow({
  box,
  row,
  aligns,
  widths,
  starts,
  cellPad,
  line,
  last,
  selected,
  material,
}: {
  box: SpatialBox;
  row: SpatialTableRow;
  aligns: (SpatialTableAlign | undefined)[];
  widths: number[];
  starts: number[];
  cellPad: number;
  line: number;
  last: boolean;
  selected: boolean;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { px, read } = useGoozzSpatialTheme(material);
  const face = React.useMemo(() => rowFace(last, false, selected, { hover: TABLE_PAINT.rowHover, chosen: TABLE_PAINT.rowSelected, border: TABLE_PAINT.rowBorder }), [last, selected]);
  const paint = React.useCallback((ctx: CanvasRenderingContext2D, k: number) => paintTableRow(ctx, k, box.width, box.height, face, read), [box.width, box.height, face, read]);
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} material={material} relief="flat" finish="none" border={0} band={0} depth={0} radius={0} animate={false} paint={paint} hitPadding={0}>
        <RowCells row={row} aligns={aligns} widths={widths} starts={starts} cellPad={cellPad} line={line} />
      </SpatialSurface>
    </group>
  );
}

/** A row the app opens (.gz-table--data .is-clickable): a control of the mirror under the row's own words, the cursor of the rule over it, the hovered and chosen tints over the board, and the kit's focus ring inside the row. */
function LiveRow({
  box,
  row,
  aligns,
  widths,
  starts,
  cellPad,
  line,
  last,
  selected,
  label,
  material,
  onPress,
}: {
  box: SpatialBox;
  row: SpatialTableRow;
  aligns: (SpatialTableAlign | undefined)[];
  widths: number[];
  starts: number[];
  cellPad: number;
  line: number;
  last: boolean;
  selected: boolean;
  label: string;
  material?: GoozzSpatialMaterial;
  onPress?: () => void;
}) {
  const frame = useSpatialFrame();
  const { px, read } = useGoozzSpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({
    id: \`spatial-table-row-\${React.useId()}\`,
    label,
    role: "button",
    onPress,
  });
  const hovered = state.phase === "hovered";
  const face = React.useMemo(
    () => ({ ...rowFace(last, hovered, selected, { hover: TABLE_PAINT.rowHover, chosen: TABLE_PAINT.rowSelected, border: TABLE_PAINT.rowBorder }), ring: state.focused ? RING_WORDS : null }),
    [last, hovered, selected, state.focused],
  );
  const paint = React.useCallback((ctx: CanvasRenderingContext2D, k: number) => paintTableRow(ctx, k, box.width, box.height, face, read), [box.width, box.height, face, read]);
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        material={material}
        relief="flat"
        finish="none"
        border={0}
        band={0}
        depth={0}
        radius={0}
        animate={false}
        paint={paint}
        handlers={pointerHandlers}
        hitPadding={0}
      >
        <RowCells row={row} aligns={aligns} widths={widths} starts={starts} cellPad={cellPad} line={line} />
      </SpatialSurface>
    </group>
  );
}

/** .gz-table--data .gz-table__row.is-clickable:focus-visible: outline 3px solid var(--gz-ring), offset -3px in. */
const RING_WORDS = "var(--gz-ring)";

/** The footer strip (.gz-table__footer): the sunken face with the rule's light line along its top, and its cells. */
function TableFooter({
  cells,
  widths,
  starts,
  cellPad,
  at,
  material,
}: {
  cells: SpatialTableFooterCell[];
  widths: number[];
  starts: number[];
  cellPad: number;
  at: SpatialBox;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { px, read } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const face = cssColor(TABLE_PAINT.footer, read);
      const light = cssColor(TABLE_PAINT.headBorder, read);
      if (face) {
        ctx.fillStyle = cssColorString(face);
        ctx.fillRect(0, 0, at.width * k, at.height * k);
      }
      // .gz-table__footer: box-shadow inset 0 2px 0 var(--gz-outline), the light line along its top edge.
      if (light) {
        ctx.fillStyle = cssColorString(light);
        ctx.fillRect(0, 0, at.width * k, TABLE.rowBorder * k);
      }
    },
    [read, at.width, at.height],
  );
  return (
    <group position={frame.place(at)}>
      <SpatialSurface size={[at.width * px(1), at.height * px(1)]} material={material} relief="flat" finish="none" border={0} band={0} depth={0} radius={0} animate={false} paint={paint} hitPadding={0}>
        {cells.map((cell, index) => {
          const first = cells.slice(0, index).reduce((sum, prior) => sum + (prior.span ?? 1), 0);
          const span = Math.min(cell.span ?? 1, widths.length - first);
          if (span <= 0) return null;
          const end = cell.align === "end";
          const x = end ? starts[first] + widths.slice(first, first + span).reduce((sum, width) => sum + width, 0) - cellPad : starts[first] + cellPad;
          return (
            <SpatialText key={index} variant="small" align={end ? "right" : "left"} box={{ x, y: at.height / 2 }}>
              {cell.text}
            </SpatialText>
          );
        })}
      </SpatialSurface>
    </group>
  );
}

export { SpatialTable, SpatialTableSortButton };
`;export{e as default};