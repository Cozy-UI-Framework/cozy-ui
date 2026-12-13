# Spatial Data Table

3D data table, the `.gz-dt` of the kit with real depth, on plain columns and rows — no TanStack Table, no dependency beyond the kit. The toolbar: the search field, one faceted filter per fixed-value column (its dashed button and its board of checkboxes and counts), the ghost Reset, the count and the Columns menu. The board: the sticky head with a sort button on every column, rows one line of 52px each with their checkboxes, and the selection bar rising in on `gz-rise`. The pager: the range, Rows per page, the page and the four steps.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-data-table/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-data-table`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialDataTable } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 1.4, 2.6], fov: 38 }}>
    <SpatialDataTable
      label="Plots"
      width={700}
      columns={[
        { id: "id", title: "ID", accessor: (p) => p.id, width: 90 },
        { id: "name", title: "Plot", accessor: (p) => p.name, width: 170 },
        { id: "yield", title: "Yield", accessor: (p) => String(p.yield), align: "end" },
      ]}
      data={plots}
      getRowId={(p) => p.id}
      facets={[{ column: "status", title: "Status" }]}
      initialSort={{ id: "yield", desc: true }}
      bulkActions={[{ label: "Harvest selected", glyph: "rice", onPress: (rows) => harvest(rows) }]}
      onRowPress={(plot) => open(plot.id)}
    />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the table; the search field and the toolbar are named after it. |
| columns | `SpatialDataTableColumn<T>[]` | `required` | One per column: `id`, `title`, `accessor` (the words of the cell), `width`, `align: "end"` (.is-num), `sortable` (default true), `hideable` (default true), `skeleton` (the loading bar's width). |
| data / getRowId | `T[] / (row: T) => string` | `index` | Plain rows. The id identifies a row for the selection. |
| facets | `{ column, title, options? }[]` | `[]` | One faceted filter per fixed-value column. The options default to the column's own values, counted over what the other filters leave. |
| searchPlaceholder | `string` | `"Search…"` | The search field's placeholder. The search keeps the rows whose words hold the query whole, as the 2D one's includesString does. |
| bulkActions / enableSelection | `{ label, glyph, onPress(rows) }[] / boolean` | – | The bulk actions of the selection bar; giving any turns selection on, with the select-all and per-row checkboxes. |
| onRowPress | `(row: T) => void` | – | Opens the row: the rows become controls named by their cells, with the kit's ring inside the row the keyboard is on. |
| initialSort | `{ id, desc } \| null` | `null` | The column that sorts when the table arrives. Pressing a sortable head cycles ascending → descending → off. |
| status | `"ready" \| "loading" \| "error"` | `"ready"` | With `errorText` and `onRetry` for errors, `empty` replacing the empty message. |
| pageSizes / bodyHeight | `number[] / number` | `[10, 20, 50] / 560` | The choices of Rows per page, and how tall the scrolling body stands, in design px — the 2D one's own defaults. |
| width / material / position / rotation / scale | `` | – | The table's width in design px; the rest as every Spatial control takes them. |

Built from the same numbers as the 2D `.gz-dt__*`: the search field at 320px with its 18px glyph on the 40px field, the facet button 40px tall on 12px of padding with its 16px glyph, the chips on --gz-secondary at 20px of line, the facet board 260px wide with its 38px find field and its 260px list of 40px options, the selection bar 48px tall on the reward tint, the rows-per-page select at 78×38, and the state box at its 160px of min-height.

The rows are the table package's (.gz-table--data): the cells' own face over the board, the hovered --gz-secondary and chosen --gz-reward tints, the 2px rule under every row but the last, and the ring of .is-clickable:focus-visible inside a row the keyboard is on. The rows are a SpatialList in the board's own window, the header standing at its top where the 2D sticky header stands.

The selection bar comes in on the rule's own gz-rise (animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out)), once each time it appears.

Not carried from the 2D one: the URL state (sort, search, filters, page and size mirrored in the query string — a 3D scene has no page to address); the frozen columns (pin, and the narrow-board layout that drops all but the first left pin — the whole body scrolls, no column is pinned); `toolbarEnd`; `lastGood` beside the error; the cell renderers (a cell is the words its accessor reads — the 2D badges and the actions column of icon buttons are not carried); the row's own hover tint of .gz-dt__pop-item in the facet board (the checkbox is the row's one control there); the select-all checkbox's indeterminate mark (the kit's checkbox is on or off); the ghost variant of the toolbar Reset and the facet's Clear filter is carried as the rule paints it, but the 2D sm button's 4px drop is the icon actions' alone.

The "Columns" menu closes after each column is toggled, where the 2D one keeps itself open (onSelect preventDefault) — the kit's menu board closes on a choice.

The icon actions of the toolbar, the selection bar and the pager are not SpatialButton pieces: SpatialButton's face carries a label alone, where the 2D IconAction draws a glyph on .gz-button--icon .gz-button--sm. Their outline ones wear the surface's own button anatomy (the finish of .gz-button, cut --gz-radius-sm, a capsule under Liquid Glass); their ghost ones wear .gz-button--ghost as the rule paints it — nothing until touched, the --gz-secondary tint lying behind the glyph, the well of :active under it.

The facet board leans on its trigger's left edge, as PopoverContent's align="start" leans it in 2D. Its options' checkboxes take no group on the mirror, where the 2D list is role="group" named by the facet's title (the kit's checkbox carries no group); the "Columns" menu leans where .gz-menu leans (start), where the 2D content aligns it end; and the board says nothing of aria-busy while loading — the bars themselves are the loading.

### Example

```tsx
import * as React from "react";
import { SpatialDataTable, type SpatialDataTableColumn } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { plots, type Plot } from "./data-table-plots";
import { DT, dataTableLines } from "@/spatial/data-table-state";
import { TABLE } from "@/spatial/table-state";
import { SPATIAL_TOKEN_DEFAULTS } from "@/spatial/tokens";

const fmt = new Intl.NumberFormat("en");

/** The columns of the 2D data table demo, as words: ID and Plot, the Status a facet filters by, Area and Yield right-aligned. */
export const columns: SpatialDataTableColumn<Plot>[] = [
  { id: "id", title: "ID", accessor: (plot) => plot.id, width: 90 },
  { id: "name", title: "Plot", accessor: (plot) => plot.name, width: 180 },
  { id: "status", title: "Status", accessor: (plot) => plot.status },
  { id: "area", title: "Area", accessor: (plot) => `${plot.area} tiles`, align: "end", width: 80 },
  { id: "yield", title: "Yield", accessor: (plot) => fmt.format(plot.yield), align: "end" },
];

/** The table in design px: 720 wide, and as tall as the rule makes it once rows are chosen — its toolbar, its board
 * with the 260px body and the 48px bar of the bulk actions, and its pager (dataTableLines: the numbers of .gz-dt). */
const LINES = dataTableLines(SPATIAL_TOKEN_DEFAULTS, { border: SPATIAL_TOKEN_DEFAULTS.border.thick, selectBar: DT.selectBarHeight, headHeight: TABLE.headHeight, bodyHeight: 260 });
export const BOARD = { width: 720, height: LINES.height };

export default function SpatialDataTableDemo() {
  const [line, setLine] = React.useState("nothing yet");
  // The table fills the stage, standing on the console's wall.
  const stage = fitStage(BOARD.width, BOARD.height);
  return (
    <SpatialDemoFrame
      status={`Last done: ${line} · sort a head, search, filter by Status, select rows for the bulk actions, page under the board`}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      <SpatialDataTable<Plot>
        label="Plots"
        width={720}
        bodyHeight={260}
        scale={stage.scale}
        position={stage.position}
        columns={columns}
        data={plots}
        getRowId={(plot) => plot.id}
        facets={[{ column: "status", title: "Status" }]}
        searchPlaceholder="Search plots, statuses…"
        initialSort={{ id: "yield", desc: true }}
        bulkActions={[
          { label: "Water selected", glyph: "drop", onPress: (rows) => setLine(`watered ${rows.length} plots`) },
          { label: "Harvest selected", glyph: "rice", onPress: (rows) => setLine(`harvested ${rows.length} plots`) },
        ]}
        onRowPress={(plot) => setLine(`opened ${plot.id}`)}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-data-table.tsx)

```tsx
// The kit's data table (.gz-dt__* in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/data-table.tsx on TanStack Table): the toolbar of search and facets, the board of
// .gz-dt__board with the sticky head and the rows of .gz-table--data, the selection bar that rises in with
// the rule's gz-rise, and the pager under it. The Spatial one takes plain columns and rows — no TanStack
// Table, no dependency beyond the kit — and plays the kit's own parts: SpatialInput for the search,
// SpatialPopover and SpatialCheckbox for the facets, SpatialDropdownMenu for "Columns", SpatialSelect for
// rows per page, SpatialSkeleton for loading, SpatialTooltip for the icon actions, and the table package's
// sort buttons and row faces.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cssColor, cssColorString, cssOuterShadows } from "../css";
import { paintFacetFace, paintPopItemHover, paintSelectBar, paintStateBox, type FacetSkin } from "../data-table-paint";
import {
  DT,
  DT_ANIMATION,
  DT_GLASS_PAINT,
  DT_PAINT,
  allSelected,
  chosenRows,
  clampPage,
  dataTableLines,
  facetChips,
  facetCounts,
  filterRows,
  pageCountOf,
  pageSlice,
  pagerRange,
  togglePage,
  toggleValue,
} from "../data-table-state";
import { SpatialGlyph } from "../glyph";
import { paintTableRow } from "../table-paint";
import { TABLE, TABLE_DATA_PAINT, TABLE_GLASS_PAINT, TABLE_PAINT, columnStarts, columnWidths, cycleSort, rowLabel, sortRows, tableColumnBox, type SortDirection } from "../table-state";
import { SpatialGroupContext, useOptionalSpatialContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialList } from "../list";
import { colorWithAlpha, type GoozzSpatialMaterial, type SpatialSurfaceState } from "../material";
import { parseInsetShadows, paintInsetShadows, type SpatialGlyphName } from "../paint";
import { SpatialCast } from "../cast";
import { SpatialPaint } from "../paint-plane";
import { SpatialPoseGroup } from "../pose-group";
import { SPATIAL_SCROLLBAR_PX } from "../scroll-state";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, SpatialSurfaceFrameContext, innerFrame, spatialBorderPx, useSpatialFrame, type SpatialBox, type SpatialSurfaceFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialPose, useSpatialTween } from "../use-motion";
import { SpatialCheckbox } from "./spatial-checkbox";
import { SpatialDropdownMenu, SpatialMenuCheckboxItem, SpatialMenuLabel, SpatialMenuSeparator } from "./spatial-dropdown-menu";
import { SpatialInput } from "./spatial-input";
import { SpatialPopover } from "./spatial-popover";
import { SpatialSelect, SpatialSelectOption } from "./spatial-select";
import { SpatialSkeleton } from "./spatial-skeleton";
import { SpatialTableSortButton } from "./spatial-table";
import { SpatialTooltip } from "./spatial-tooltip";

export type SpatialDataTableColumn<T> = {
  /** Names the column: its head, its facet and its row in "Columns". */
  id: string;
  /** The words of the head cell, and of the column's row in "Columns". */
  title: string;
  /** Reads the words of the cell out of a row. */
  accessor: (row: T) => string;
  /** How wide the column stands, in design px; "fill" shares what is left of the board. Default "fill". */
  width?: number | "fill";
  /** How the cells and their head sit. Default "start"; "end" is the .is-num of the 2D one. */
  align?: "start" | "end";
  /** Whether the head sorts. Default true, as the 2D one sorts every column until told not to. */
  sortable?: boolean;
  /** Whether "Columns" can hide it. Default true. */
  hideable?: boolean;
  /** How wide the column's loading bar stands, in design px. Default: most of the column. */
  skeleton?: number;
};

export type SpatialDataTableFacet = {
  /** The id of the column the facet filters. */
  column: string;
  /** What the facet button says. */
  title: string;
  /** The fixed values the facet offers; they default to the column's own values, counted. */
  options?: string[];
};

/** One bulk action of the selection bar: an icon action with a tooltip, given the rows that are chosen. */
export type SpatialDataTableAction<T> = {
  label: string;
  glyph: SpatialGlyphName;
  onPress: (rows: T[]) => void;
};

/** The gap of the toolbar row (.gz-dt__toolbar: gap var(--gz-space-2)). */
const TOOLBAR_GAP = 8;

/**
 * The 2D IconAction (.gz-dt__action): a square icon button whose tooltip text is also its accessible name.
 * "outline" is the kit's outline button, the face the pager's steps wear; "ghost" is .gz-button--ghost, the
 * painted label of the rule — nothing at all until touched, the --gz-secondary tint lying behind the glyph,
 * the well of :active under it.
 */
function GlyphAction({
  box,
  label,
  glyph,
  variant = "ghost",
  disabled = false,
  rotation = 0,
  onPress,
  material,
}: {
  box: SpatialBox;
  label: string;
  glyph: SpatialGlyphName;
  variant?: "ghost" | "outline";
  disabled?: boolean;
  /** Turn about the centre, in degrees (the 2D pager's steps back stand turned 180deg). */
  rotation?: number;
  onPress?: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({ id: `spatial-dt-action-${React.useId()}`, label, disabled, onPress });
  if (!frame || !box) return null;
  const glass = colors.isGlass;
  const surfaceState: SpatialSurfaceState = disabled ? "disabled" : state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest";
  // .gz-button--ghost: background color-mix(in srgb, var(--gz-secondary) 45%, transparent) hovered, 75% held,
  // with the well of :active under the tint; nothing at all at rest.
  const paintGhost = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const held = state.phase === "pressed";
      const colour = cssColor(`color-mix(in srgb, var(--gz-secondary) ${held ? 75 : 45}%, transparent)`, read);
      if (colour) {
        ctx.fillStyle = cssColorString(colour);
        ctx.fillRect(0, 0, box.width * k, box.height * k);
      }
      if (held) paintInsetShadows(ctx, parseInsetShadows(tokens.shadow.well), { x: 0, y: 0, w: box.width * k, h: box.height * k }, k, tokens.radius.sm * k);
    },
    [read, state.phase, box.width, box.height, tokens.shadow.well, tokens.radius.sm],
  );
  return (
    <group position={frame.place(box)}>
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="surface"
        state={surfaceState}
        material={material}
        relief="raised"
        finish={variant === "outline" ? "button" : "none"}
        radius={glass ? tokens.radius.full : tokens.radius.sm}
        animate={!disabled}
        focus={state.focused && !disabled}
        paint={variant === "ghost" && !disabled && state.phase !== "idle" ? paintGhost : undefined}
        handlers={disabled ? undefined : pointerHandlers}
        hitPadding={tokens.space["2"]}
      >
        {/* .gz-button svg: 1.15em of the button's size-sm text, centred on the face. */}
        <SpatialGlyph glyph={glyph} size={1.15 * tokens.font.sizeSm} rotation={rotation} at={{ x: box.width / 2, y: box.height / 2 }} material={material} />
      </SpatialSurface>
    </group>
  );
}

/** The ghost text button of the toolbar and the facet board (.gz-button--ghost .gz-button--sm): the words on nothing at all, tinted while it is touched. */
function TextAction({ box, words, onPress, material }: { box: SpatialBox; words: string; onPress?: () => void; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, px, read } = useGoozzSpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({ id: `spatial-dt-text-${React.useId()}`, label: words, onPress });
  if (!frame || !box) return null;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const colour = cssColor(`color-mix(in srgb, var(--gz-secondary) ${state.phase === "pressed" ? 75 : 45}%, transparent)`, read);
      if (colour) {
        ctx.fillStyle = cssColorString(colour);
        ctx.fillRect(0, 0, box.width * k, box.height * k);
      }
    },
    [read, state.phase, box.width, box.height],
  );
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
        radius={tokens.radius.sm}
        animate={false}
        paint={state.phase !== "idle" ? paint : undefined}
        handlers={pointerHandlers}
        hitPadding={0}
      >
        {/* .gz-button--sm: font-size var(--gz-font-size-sm), padding 0 var(--gz-space-3). */}
        <SpatialText variant="small" box={{ x: tokens.space["3"], y: box.height / 2 }}>
          {words}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** The trigger of one facet (.gz-dt__facet): the kit's filter glyph, the title, and the chips of what is chosen, on the dashed face of the rule — solid, and 3px out, once values are chosen. */
function FacetTrigger({ box, title, chips, active, material }: { box: SpatialBox; title: string; chips: readonly string[]; active: boolean; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, px, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const { state, pointerHandlers } = useSpatialControl({ id: `spatial-dt-facet-${React.useId()}`, label: title });
  // .gz-dt__facet: transition translate var(--gz-motion-fast) var(--gz-motion-ease-bounce); :hover translate 0 -1px.
  const rise = useSpatialTween(state.phase === "hovered" ? DT.facetHoverLift : 0, tokens.motion.fast, tokens.motion.easeBounce);
  const lifted = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (lifted.current) lifted.current.position.y = -rise.current * px(1);
  });
  if (!frame || !box) return null;
  const hovered = state.phase === "hovered";
  const skin: FacetSkin = {
    face: DT_PAINT.facetFace,
    border: active ? DT_PAINT.facetBorderActive : hovered ? DT_PAINT.facetBorderHover : DT_PAINT.facetBorder,
    dashed: !hovered && !active,
  };
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintFacetFace(ctx, k, box.width, box.height, tokens.radius.md, skin, read),
    [box.width, box.height, tokens.radius.md, skin, read],
  );
  // .gz-dt__facet[data-active]: box-shadow 0 3px 0 var(--gz-outline), the flat drop of the rule.
  const drop = React.useMemo(() => {
    const entry = cssOuterShadows(DT_PAINT.facetDrop, read)?.[0];
    return entry ? `${entry.x}px ${entry.y}px ${entry.blur}px ${entry.spread}px ${colorWithAlpha(entry.color, entry.alpha)}` : null;
  }, [read]);
  const width = DT.facetPadX * 2 + DT.facetGlyph + DT.facetGap + measure(title, "small").width + (chips.length ? DT.facetValuesBorder + DT.facetValuesPad + chipRowWidth(chips, measure) : 0);
  const placed: SpatialBox = { x: box.x, y: box.y, width, height: DT.facetHeight };
  return (
    <group position={frame.place(placed)}>
      <group ref={lifted}>
        {active && drop && <SpatialCast size={[width * px(1), DT.facetHeight * px(1)]} radius={tokens.radius.md} shadow={drop} />}
        <SpatialSurface
          size={[width * px(1), DT.facetHeight * px(1)]}
          material={material}
          relief="flat"
          finish="none"
          border={0}
          band={0}
          depth={0}
          radius={tokens.radius.md}
          animate={false}
          paint={paint}
          handlers={pointerHandlers}
          hitPadding={0}
        >
          <FacetFace title={title} chips={chips} material={material} />
        </SpatialSurface>
      </group>
    </group>
  );
}

/** What the face of a facet button holds, laid on the button's own face: the 16px filter glyph, the title, then the chips behind their rule of --gz-surface-sunken. */
function FacetFace({ title, chips, material }: { title: string; chips: readonly string[]; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const titleWords = measure(title, "small");
  const at = DT.facetPadX;
  const valuesAt = at + DT.facetGlyph + DT.facetGap + titleWords.width + (chips.length ? DT.facetValuesPad : 0);
  const rule = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const colour = cssColor(DT_PAINT.facetValuesRule, read);
      if (!colour) return;
      ctx.fillStyle = cssColorString(colour);
      ctx.fillRect(0, 0, DT.facetValuesBorder * k, DT.chipLine * k);
    },
    [read],
  );
  return (
    <>
      {/* .gz-dt__facet svg: 16px, in --gz-text-muted, on the button's 12px of padding. */}
      <SpatialGlyph glyph="filter" size={DT.facetGlyph} tone="muted" at={{ x: at + DT.facetGlyph / 2, y: frame.height / 2 }} material={material} />
      <SpatialText variant="small" box={{ x: at + DT.facetGlyph + DT.facetGap, y: frame.height / 2 }}>
        {title}
      </SpatialText>
      {chips.length > 0 && (
        <>
          {/* .gz-dt__facet-values: border-left 2px solid var(--gz-surface-sunken), then the chips on 6px. */}
          <group position={frame.place({ x: valuesAt, y: (frame.height - DT.chipLine) / 2, width: DT.facetValuesBorder, height: DT.chipLine })}>
            <SpatialPaint size={{ width: DT.facetValuesBorder, height: DT.chipLine }} paint={rule} />
          </group>
          {chips.map((chip, index) => (
            <Chip key={chip} box={{ x: valuesAt + DT.facetValuesBorder + chipOffset(chips, index, measure), y: (frame.height - DT.chipLine) / 2, width: 2 * DT.chipPadX + measure(chip, "tiny").width, height: DT.chipLine }} words={chip} material={material} />
          ))}
        </>
      )}
    </>
  );
}

/** Where the chip at `index` stands among the chips: the widths of the ones before it, and the 4px of gap between each. */
function chipOffset(chips: readonly string[], index: number, measure: (text: string, variant: "tiny") => { width: number }): number {
  let at = 0;
  for (let before = 0; before < index; before++) at += 2 * DT.chipPadX + measure(chips[before], "tiny").width + DT.facetValuesGap;
  return at;
}

/** How wide a row of chips stands: each chip's words at size-xs on 6px of padding, 4px between chips. */
function chipRowWidth(chips: readonly string[], measure: (text: string, variant: "tiny") => { width: number }): number {
  return chips.reduce((sum, chip, index) => sum + (index > 0 ? DT.facetValuesGap : 0) + 2 * DT.chipPadX + measure(chip, "tiny").width, 0);
}

/** One chip of the facet button (.gz-dt__chip): the value on --gz-secondary in the tone's own ink, cut 6px. */
function Chip({ box, words, material }: { box: SpatialBox; words: string; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} tone="secondary" material={material} relief="flat" finish="plain" border={0} band={0} depth={0} radius={DT.chipRadius} animate={false}>
        {/* .gz-dt__chip: padding 0 6px, line-height 20px, at font-size-xs. */}
        <SpatialText variant="tiny" box={{ x: DT.chipPadX, y: box.height / 2 }}>
          {words}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** What a head cell of the strip is given: its box, its column, and the way its sort stands. */
export type HeadCell<T> = {
  box: SpatialBox;
  column: SpatialDataTableColumn<T>;
  direction: SortDirection;
  onToggle: () => void;
};

/** The strip of heads of the board (.gz-table--data .gz-table__head): the select-all box of the selection column, the sort buttons of the columns that sort, and the 2px outline rule under it all. */
function HeadStrip<T>({
  at,
  inset,
  contentWidth,
  cells,
  selectCol,
  allOn,
  onAll,
  material,
}: {
  /** Where the strip's top stands in the face of the board, in design px. */
  at: number;
  /** Where the body's content starts in from the board's edge, in design px: the head lines up with the columns below it. */
  inset: number;
  contentWidth: number;
  cells: HeadCell<T>[];
  /** How wide the selection column stands, or 0 when there is none. */
  selectCol: number;
  allOn: boolean;
  onAll: (on: boolean) => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, colors, px, read } = useGoozzSpatialTheme(material);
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
  const pad = tokens.space["3"];
  return (
    <group>
      <group position={frame.place({ x: inset, y: at + TABLE.headHeight - TABLE.headBorder, width: contentWidth, height: TABLE.headBorder })}>
        <SpatialPaint size={{ width: contentWidth, height: TABLE.headBorder }} paint={rule} />
      </group>
      {selectCol > 0 && (
        // .gz-table__head: padding 0 var(--gz-space-3): the checkbox stands a padding in from where the column starts.
        <group position={frame.place({ x: inset + pad, y: at + (TABLE.headHeight - TABLE.checkbox) / 2, width: TABLE.checkbox, height: TABLE.checkbox })}>
          <SpatialCheckbox size={px(1) * TABLE.checkbox} label="Select all rows on this page" checked={allOn} onCheckedChange={onAll} material={material} />
        </group>
      )}
      {cells.map((cell) =>
        cell.column.sortable === false ? (
          // .gz-table__head: the words of a column that does not sort, in --gz-text-muted, on --gz-space-3.
          <SpatialText
            key={cell.column.id}
            variant="tiny"
            tone="muted"
            align={cell.column.align === "end" ? "right" : "left"}
            box={cell.column.align === "end" ? { x: inset + cell.box.x + cell.box.width - pad, y: cell.box.y + TABLE.headHeight / 2 } : { x: inset + cell.box.x + pad, y: cell.box.y + TABLE.headHeight / 2 }}
          >
            {cell.column.title}
          </SpatialText>
        ) : (
          <SpatialTableSortButton key={cell.column.id} box={{ ...cell.box, x: cell.box.x + inset }} title={cell.column.title} direction={cell.direction} align={cell.column.align} onToggle={cell.onToggle} material={material} />
        ),
      )}
    </group>
  );
}

/** What either row of the body is given: its cells, its checkbox, and how its face stands. */
type RowProps = {
  box: SpatialBox;
  cells: { box: { x: number; y: number }; align: "start" | "end"; text: string; ink: "auto" | "muted" | "primary" | "reward" | "success" | "danger" | "info" }[];
  checkbox: SpatialBox | null;
  checked: boolean;
  onCheck: (on: boolean) => void;
  selected: boolean;
  last: boolean;
  material?: GoozzSpatialMaterial;
};

/** One row of the body (.gz-table--data): the cells' own face over the board, the hovered and chosen tints of the rule, the 2px rule under every row but the last, the kit's ring inside it on the keyboard, and the checkbox of the selection column. A control of the mirror, named by its cells, where the app opens rows. */
function DataTableRow({ box, label, cells, checkbox, checked, onCheck, selected, last, onPress, material }: Omit<RowProps, "cells" | "checkbox" | "checked" | "onCheck"> & { label: string; cells: RowProps["cells"]; checkbox: SpatialBox | null; checked: boolean; onCheck: (on: boolean) => void; onPress?: () => void }) {
  const { read } = useGoozzSpatialTheme(material);
  const control = useSpatialControl({
    id: `spatial-dt-row-${React.useId()}`,
    label,
    role: "button",
    onPress,
  });
  const hovered = control.state.phase === "hovered";
  const face = React.useMemo(
    () => ({
      tint: hovered ? TABLE_DATA_PAINT.cellHover : selected ? TABLE_DATA_PAINT.cellSelected : TABLE_DATA_PAINT.cell,
      border: last ? null : TABLE_DATA_PAINT.cellBorder,
      ring: control.state.focused ? RING_WORDS : null,
    }),
    [hovered, selected, last, control.state.focused],
  );
  return <RowFace box={box} face={face} cells={cells} checkbox={checkbox} checked={checked} onCheck={onCheck} material={material} read={read} handlers={control.pointerHandlers} />;
}

/** A row that opens nothing, as the 2D one without onRowClick: content of the board, its checkbox its only control. */
function StaticDataTableRow({ box, cells, checkbox, checked, onCheck, selected, last, material }: RowProps) {
  const { read } = useGoozzSpatialTheme(material);
  const face = React.useMemo(
    () => ({
      tint: selected ? TABLE_DATA_PAINT.cellSelected : TABLE_DATA_PAINT.cell,
      border: last ? null : TABLE_DATA_PAINT.cellBorder,
      ring: null,
    }),
    [selected, last],
  );
  return <RowFace box={box} face={face} cells={cells} checkbox={checkbox} checked={checked} onCheck={onCheck} material={material} read={read} />;
}

/** The face both rows are laid on: the cells' words, the checkbox of the selection column, the handlers where the row takes the pointer. */
function RowFace({
  box,
  face,
  cells,
  checkbox,
  checked,
  onCheck,
  material,
  handlers,
  read,
}: Pick<RowProps, "box" | "cells" | "checkbox" | "checked" | "onCheck" | "material"> & {
  face: { tint: string | null; border: string | null; ring: string | null };
  handlers?: Parameters<typeof SpatialSurface>[0]["handlers"];
  read: (name: string) => string | undefined;
}) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme(material);
  const paint = React.useCallback((ctx: CanvasRenderingContext2D, k: number) => paintTableRow(ctx, k, box.width, box.height, face, read), [box.width, box.height, face, read]);
  if (!frame) return null;
  // The list's window placed the row; the row's own face places what it holds, so the checkbox stands at its
  // box from the centre of the row and not from the centre of the window.
  const checkboxAt: [number, number, number] | null = checkbox
    ? [(checkbox.x - box.x + checkbox.width / 2 - box.width / 2) * px(1), (box.height / 2 - (checkbox.y - box.y) - checkbox.height / 2) * px(1), 0]
    : null;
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
        handlers={handlers}
        hitPadding={0}
      >
        {cells.map((cell, index) => (
          <SpatialText key={index} variant="small" tone={cell.ink} align={cell.align === "end" ? "right" : "left"} box={cell.box}>
            {cell.text}
          </SpatialText>
        ))}
        {checkboxAt && checkbox && (
          <group position={checkboxAt}>
            {/* .gz-table--data .gz-checkbox: 24px square (svg 15px, the checkbox's own rule gives it). */}
            <SpatialCheckbox size={px(1) * TABLE.checkbox} label="Select row" checked={checked} onCheckedChange={onCheck} material={material} />
          </group>
        )}
      </SpatialSurface>
    </group>
  );
}

/** .gz-table--data .gz-table__row.is-clickable:focus-visible: outline 3px solid var(--gz-ring), offset -3px in. */
const RING_WORDS = "var(--gz-ring)";

/**
 * One row of loading bars (data-table.tsx draws them aria-hidden at the real cell sizes): a bar per column, at
 * its own width, the selection column's 22px. The bars' boxes are the row's own, from its top-left corner: they
 * are placed by the window's frame as it stands inside the row (innerFrame), so the row is no group of its own —
 * a group moved to the row first would move every bar a second time.
 */
function SkeletonRow({ box, bars, material }: { box: SpatialBox; bars: { box: SpatialBox }[]; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>
      {/* .gz-table--data loading rows: Skeleton h-4, the bars at the cell sizes the columns give. */}
      {bars.map((bar, index) => (
        <SpatialSkeleton key={index} width={bar.box.width} height={bar.box.height} box={bar.box} material={material} />
      ))}
    </SpatialSurfaceFrameContext.Provider>
  );
}

/** What an empty or error state stands in (.gz-dt__state): the dashed box of the rule, its words, and the action beside them. */
function StateBox({ box, words, error, action, material }: {
  box: SpatialBox;
  words: string;
  error: boolean;
  /** The icon action of the state: the Retry of an error, the Reset filters of an empty, filtered one. */
  action?: { label: string; glyph: SpatialGlyphName; onPress: () => void };
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame || !box) return null;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintStateBox(ctx, k, box.width, box.height, tokens.radius.md, error ? DT_PAINT.stateBorderError : DT_PAINT.stateBorder, read),
    [box.width, box.height, tokens.radius.md, error, read],
  );
  if (error) {
    // .gz-dt__state--error: the box in --gz-danger, the words at its left, the 24px close glyph, and the Retry at the right.
    return (
      <group position={frame.place(box)}>
        <SpatialSurface size={[box.width * px(1), box.height * px(1)]} material={material} relief="flat" finish="none" border={0} band={0} depth={0} radius={tokens.radius.md} animate={false} paint={paint} hitPadding={0}>
          <SpatialGlyph glyph="close" size={DT.errorGlyph} tone="danger" at={{ x: tokens.space["4"] + DT.errorGlyph / 2, y: box.height / 2 }} material={material} />
          <SpatialText variant="small" box={{ x: tokens.space["4"] + DT.errorGlyph + tokens.space["3"], y: box.height / 2 }}>
            {words}
          </SpatialText>
          {action && (
            <SpatialTooltip content={action.label}>
              <GlyphAction box={{ x: box.width - tokens.space["4"] - DT.iconButton, y: (box.height - DT.iconButton) / 2, width: DT.iconButton, height: DT.iconButton }} label={action.label} glyph={action.glyph} variant="outline" onPress={action.onPress} material={material} />
            </SpatialTooltip>
          )}
        </SpatialSurface>
      </group>
    );
  }
  // .gz-dt__state: the muted words of the rule, centred, with the action beside them when there is one.
  const wordsWidth = measure(words, "small").width;
  const cluster = wordsWidth + (action ? tokens.space["3"] + DT.iconButton : 0);
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} material={material} relief="flat" finish="none" border={0} band={0} depth={0} radius={tokens.radius.md} animate={false} paint={paint} hitPadding={0}>
        <SpatialText variant="small" tone="muted" box={{ x: box.width / 2 - cluster / 2, y: box.height / 2 }}>
          {words}
        </SpatialText>
        {action && (
          <SpatialTooltip content={action.label}>
            <GlyphAction box={{ x: box.width / 2 + cluster / 2 - DT.iconButton, y: (box.height - DT.iconButton) / 2, width: DT.iconButton, height: DT.iconButton }} label={action.label} glyph={action.glyph} variant="outline" onPress={action.onPress} material={material} />
          </SpatialTooltip>
        )}
      </SpatialSurface>
    </group>
  );
}

/** The board of one facet (.gz-dt__pop): the find field of a long list, the options a window scrolls, and the clear of what is chosen. */
function FacetBoard({ title, options, counts, chosen, onToggle, onClear, material }: {
  title: string;
  options: readonly string[];
  counts: ReadonlyMap<string, number>;
  chosen: readonly string[];
  onToggle: (value: string, on: boolean) => void;
  onClear: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, read } = useGoozzSpatialTheme(material);
  const [finding, setFinding] = React.useState("");
  const measure = useSpatialMeasure();
  if (!frame || !frame.width) return null;
  const shown = options.filter((option) => option.toLowerCase().includes(finding.trim().toLowerCase()));
  // .gz-dt__pop: the search stands only where the 2D one puts it, over six options (data-table.tsx).
  const field = options.length > 6;
  let cursor = 0;
  if (field) {
    cursor = DT.popSearchHeight + tokens.space["2"];
  }
  const listHeight = Math.min(shown.length * DT.popItemHeight, DT.popListHeight);
  // .gz-dt__pop-foot: the 2px rule of --gz-surface-sunken, then the clear on --gz-space-2 of air.
  const footAt = cursor + listHeight + tokens.space["2"];
  return (
    <group>
      {field && (
        <SpatialInput
          box={{ x: 0, y: 0, width: frame.width, height: DT.popSearchHeight }}
          label={`Find ${title}`}
          placeholder={`Find ${title.toLowerCase()}…`}
          value={finding}
          onValueChange={setFinding}
          material={material}
        />
      )}
      {shown.length > 0 ? (
        <SpatialScroller box={{ x: 0, y: cursor, width: frame.width, height: listHeight }}>
          <SpatialList items={shown} itemSize={DT.popItemHeight} itemAcross={frame.width}>
            {(option, _index, box) => <FacetOptionRow box={box} option={option} count={counts.get(option) ?? 0} on={chosen.includes(option)} onToggle={onToggle} material={material} />}
          </SpatialList>
        </SpatialScroller>
      ) : (
        // "No match.": <p class="m-0 px-2 py-3"> in the list's place, its words 12px under where the list began.
        <SpatialText variant="small" tone="muted" box={{ x: tokens.space["2"], y: cursor + tokens.space["3"] + measure("No match.", "small").height / 2 }}>
          No match.
        </SpatialText>
      )}
      {chosen.length > 0 && (
        <group>
          <group position={frame.place({ x: 0, y: footAt, width: frame.width, height: DT.popFootBorder })}>
            <SpatialPaint size={{ width: frame.width, height: DT.popFootBorder }} paint={footRule(frame.width, read)} />
          </group>
          <TextAction box={{ x: 0, y: footAt + DT.popFootBorder + tokens.space["2"], width: frame.width, height: tokens.size.controlSm }} words="Clear filter" onPress={onClear} material={material} />
        </group>
      )}
    </group>
  );
}

/**
 * One option of a facet board (.gz-dt__pop-item: a label round a checkbox): the option's checkbox on --gz-space-2
 * of padding, its words beside it, and the count at the right in --gz-text-muted. The row is the label, and no
 * control of its own: the checkbox is the row's one control, named by the option. A pointer resting anywhere on
 * the row wears the rule's tint (.gz-dt__pop-item:hover), and a press anywhere on it toggles the checkbox, as
 * pressing a label does. The row's pieces are placed by the row's own frame, in its content coordinates.
 */
function FacetOptionRow({ box, option, count, on, onToggle, material }: { box: SpatialBox; option: string; count: number; on: boolean; onToggle: (value: string, on: boolean) => void; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const spatial = useOptionalSpatialContext();
  const holdNavigation = spatial?.holdNavigation;
  const releaseNavigation = spatial?.releaseNavigation;
  const { px, tokens, read } = useGoozzSpatialTheme(material);
  const [hovered, setHovered] = React.useState(false);
  // The press is the label's while the pointer stays a space of the kit from where it went down; past that it is
  // a drag of the camera, as a control's press is.
  const down = React.useRef<{ x: number; y: number; z: number } | null>(null);
  const width = frame?.width ?? 0;
  const tint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintPopItemHover(ctx, k, width, DT.popItemHeight, tokens.radius.sm, DT_PAINT.popItemHover, read),
    [width, tokens.radius.sm, read],
  );
  if (!frame) return null;
  return (
    <group position={frame.place({ x: box.x, y: box.y, width, height: DT.popItemHeight })}>
      <SpatialSurface
        size={[width * px(1), DT.popItemHeight * px(1)]}
        material={material}
        relief="flat"
        finish="none"
        border={0}
        band={0}
        depth={0}
        radius={tokens.radius.sm}
        hitPadding={0}
        animate={false}
        paint={hovered ? tint : undefined}
        handlers={{
          onPointerOver: (event) => {
            event.stopPropagation();
            setHovered(true);
          },
          onPointerOut: (event) => {
            event.stopPropagation();
            setHovered(false);
          },
          onPointerDown: (event) => {
            event.stopPropagation();
            down.current = event.point ?? null;
            if (event.pointerId !== undefined) holdNavigation?.(event.pointerId);
          },
          onPointerUp: (event) => {
            event.stopPropagation();
            if (event.pointerId !== undefined) releaseNavigation?.(event.pointerId);
          },
          onPointerCancel: (event) => {
            if (event.pointerId !== undefined) releaseNavigation?.(event.pointerId);
          },
          onClick: (event) => {
            event.stopPropagation();
            const from = down.current;
            const to = event.point;
            if (!from || !to || Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) > px(tokens.space["2"])) return;
            onToggle(option, !on);
          },
        }}
        name={`facet-option-${option}`}
      >
        <group position={frame.place({ x: tokens.space["2"], y: (DT.popItemHeight - TABLE.checkbox) / 2, width: TABLE.checkbox, height: TABLE.checkbox })}>
          <SpatialCheckbox size={px(1) * TABLE.checkbox} label={option} checked={on} onCheckedChange={(next) => onToggle(option, next)} material={material} />
        </group>
        <SpatialText variant="small" box={{ x: tokens.space["2"] + TABLE.checkbox + tokens.space["2"], y: DT.popItemHeight / 2 }}>
          {option}
        </SpatialText>
        {/* .gz-dt__count: --gz-text-muted, tabular-nums in 2D. */}
        <SpatialText variant="small" tone="muted" align="right" box={{ x: frame.width - tokens.space["2"], y: DT.popItemHeight / 2 }}>
          {String(count)}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** The 2px rule at the foot of a facet board (.gz-dt__pop-foot: border-top 2px solid var(--gz-surface-sunken)). */
function footRule(width: number, read: (name: string) => string | undefined) {
  return (ctx: CanvasRenderingContext2D, k: number) => {
    const colour = cssColor(DT_PAINT.popFootRule, read);
    if (!colour) return;
    ctx.fillStyle = cssColorString(colour);
    ctx.fillRect(0, 0, width * k, DT.popFootBorder * k);
  };
}

/** The board's selection bar (.gz-dt__select-bar): the chosen count, the bulk actions of the app, and the clear at its right, risen in on the rule's gz-rise each time it comes. */
function SelectBar({ box, count, actions, onClear, material }: {
  box: SpatialBox;
  count: number;
  actions: readonly { label: string; glyph: SpatialGlyphName; onPress: () => void }[];
  onClear: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame || !box) return null;
  const glass = colors.isGlass;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintSelectBar(ctx, k, box.width, box.height, glass ? DT_GLASS_PAINT.selectBar : DT_PAINT.selectBar, DT_PAINT.selectBarRule, read),
    [box.width, box.height, glass, read],
  );
  // .gz-dt__select-bar: animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out).
  const pose = useSpatialPose(useKitAnimation(DT_ANIMATION.selectBar), count, true);
  const words = measure(`${count} selected`, "small");
  const actionsAt = tokens.space["4"] + words.width + tokens.space["3"];
  // The bar's own line: inside its 2px of padding above and its 2px rule below, its pieces centred (.gz-dt__select-bar: align-items center).
  const line = box.height - DT.selectBarPadTop - DT.selectBarBorder;
  const inLine = (piece: number) => DT.selectBarPadTop + (line - piece) / 2;
  // .gz-dt__row-actions .gz-button: margin-bottom 0, so the bulk actions are centred as they stand. The clear is an
  // IconAction (.gz-dt__action: 4px under it): its 48px margin box is centred in the 44px line, and it stands from the bar's top.
  const clearTop = DT.selectBarPadTop + (line - DT.iconButton - DT.actionMargin) / 2;
  return (
    <SpatialPoseGroup pose={pose}>
      <group position={frame.place(box)}>
        <SpatialSurface size={[box.width * px(1), box.height * px(1)]} material={material} relief="flat" finish="none" border={0} band={0} depth={0} radius={0} animate={false} paint={paint} hitPadding={0}>
          <SpatialText variant="small" box={{ x: tokens.space["4"], y: DT.selectBarPadTop + line / 2 }}>{`${count} selected`}</SpatialText>
          {actions.map((action, index) => (
            <SpatialTooltip key={action.label} content={action.label}>
              {/* .gz-dt__row-actions: the icon actions on 4px of gap between them (.gz-button gap-1). */}
              <GlyphAction box={{ x: actionsAt + index * (DT.iconButton + 4), y: inLine(DT.iconButton), width: DT.iconButton, height: DT.iconButton }} label={action.label} glyph={action.glyph} onPress={action.onPress} material={material} />
            </SpatialTooltip>
          ))}
          <SpatialTooltip content="Clear selection">
            <GlyphAction box={{ x: box.width - tokens.space["2"] - DT.iconButton, y: clearTop, width: DT.iconButton, height: DT.iconButton }} label="Clear selection" glyph="close" onPress={onClear} material={material} />
          </SpatialTooltip>
        </SpatialSurface>
      </group>
    </SpatialPoseGroup>
  );
}

/**
 * 3D data table, the .gz-dt of the kit with real depth: the toolbar of search and facets, the board with
 * its sticky head and the rows a window scrolls, the selection bar that rises in on the rule's gz-rise, and
 * the pager under it. Sort every column, search, filter by the facets' values, choose the columns, select rows
 * with their checkboxes and run the bulk actions, page and resize — all with the pointer or a controller ray,
 * and by keyboard on the mirror. Loading draws bars at the real cell sizes; empty and error keep the frame.
 */
function SpatialDataTable<T>({
  label,
  columns,
  data,
  getRowId,
  facets = [],
  searchPlaceholder = "Search…",
  bulkActions,
  enableSelection,
  onRowPress,
  initialSort = null,
  pageSizes = DT.pageSizes,
  status = "ready",
  errorText = "Couldn’t load this list.",
  onRetry,
  empty,
  bodyHeight = DT.bodyHeight,
  width,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  /** The accessible name of the table; the search is named after it too. */
  label: string;
  columns: SpatialDataTableColumn<T>[];
  data: T[];
  /** What identifies a row, for the selection. Default: the row's place in `data`. */
  getRowId?: (row: T) => string;
  /** One faceted filter per fixed-value column, with counts, as the 2D one builds them. */
  facets?: SpatialDataTableFacet[];
  /** The search field's placeholder. Default "Search…". */
  searchPlaceholder?: string;
  /** The bulk actions of the selection bar; giving any turns selection on. */
  bulkActions?: SpatialDataTableAction<T>[];
  /** Turns on the selection column without bulk actions. Default: whether `bulkActions` is given. */
  enableSelection?: boolean;
  /** Opens the row: the rows become controls named by their cells, as the 2D is-clickable ones take their tab stop. */
  onRowPress?: (row: T) => void;
  /** The column that sorts when the table arrives. Default: none. */
  initialSort?: { id: string; desc: boolean } | null;
  /** The choices of Rows per page. Default [10, 20, 50], the 2D one's. */
  pageSizes?: readonly number[];
  /** "loading" draws bars at the real cell sizes; "error" shows the error inside the frame, with its Retry. */
  status?: "ready" | "loading" | "error";
  errorText?: string;
  onRetry?: () => void;
  /** Replaces the default empty message. */
  empty?: string;
  /** How tall the scrolling body stands, in design px: the 2D one's own default (560). */
  bodyHeight?: number;
  /** How wide the whole table stands, in design px. */
  width: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const dtId = `spatial-data-table-${React.useId()}`;
  const spatial = useOptionalSpatialContext();
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const glass = colors.isGlass;
  const border = spatialBorderPx("plain", glass, tokens);
  const cellPad = tokens.space["3"];

  // The table reads as one set under its name, its rows stepping by the list's arrows.
  const grid = useSpatialGroup(dtId, label, "grid");
  // The error is a live message on the mirror, as the 2D role="alert" is.
  React.useEffect(() => {
    if (status !== "error") return;
    spatial?.announce(errorText);
  }, [status, errorText, spatial]);

  // ---- what the table holds

  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<{ id: string; desc: boolean } | null>(initialSort);
  const [filters, setFilters] = React.useState<ReadonlyMap<string, readonly string[]>>(() => new Map());
  const [hidden, setHidden] = React.useState<readonly string[]>([]);
  const [selection, setSelection] = React.useState<readonly string[]>([]);
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(pageSizes[0]);

  const selecting = enableSelection ?? bulkActions !== undefined;

  // The rows and their ids, by identity, so the filtered and sorted rows keep theirs.
  const idOf = React.useMemo(() => {
    const ids = new Map<T, string>();
    data.forEach((row, index) => ids.set(row, getRowId ? getRowId(row) : String(index)));
    return ids;
  }, [data, getRowId]);
  const byId = React.useMemo(() => {
    const rows = new Map<string, T>();
    data.forEach((row, index) => rows.set(getRowId ? getRowId(row) : String(index), row));
    return rows;
  }, [data, getRowId]);

  const shownColumns = React.useMemo(() => columns.filter((column) => !hidden.includes(column.id)), [columns, hidden]);
  const at = (id: string) => columns.findIndex((column) => column.id === id);
  const facetsLive = React.useMemo(
    () =>
      facets
        .map((facet, index) => ({ ...facet, index, column: at(facet.column), chosen: filters.get(facet.column) ?? [] }))
        .filter((facet) => facet.column >= 0),
    [facets, filters, columns],
  );

  // What the search and the facets leave (the search whole in any of the row's words, a facet by its values),
  // then the order the sort runs them in.
  const cellsOf = React.useCallback((row: T) => columns.map((column) => column.accessor(row)), [columns]);
  const kept = React.useMemo(() => filterRows(data, query, facetsLive, (row, column) => columns[column].accessor(row), cellsOf), [data, query, facetsLive, columns, cellsOf]);
  const sortAt = sort ? at(sort.id) : -1;
  const sorted = React.useMemo(
    () => (sort && sortAt >= 0 ? sortRows(kept, (row) => columns[sortAt].accessor(row), sort.desc ? "desc" : "asc") : kept),
    [kept, sort, sortAt, columns],
  );
  const pages = pageCountOf(sorted.length, pageSize);
  const pageAt = clampPage(page, pages);
  const rows = pageSlice(sorted, pageAt, pageSize);
  const rowIds = rows.map((row) => idOf.get(row) ?? "");
  const countsOf = (facetIndex: number) => facetCounts(data, query, facetsLive, facetIndex, (row, column) => columns[column].accessor(row), cellsOf);

  // ---- choosing, filtering, sorting

  const isFiltered = query.trim() !== "" || filters.size > 0;
  const ask = (next: string) => {
    setQuery(next);
    setPage(0);
  };
  const chooseFacet = (id: string, next: readonly string[]) => {
    setFilters((prev) => {
      const after = new Map(prev);
      if (next.length) after.set(id, next);
      else after.delete(id);
      return after;
    });
    setPage(0);
  };
  const reset = () => {
    setQuery("");
    setFilters(new Map());
    setPage(0);
  };
  const toggleHidden = (id: string, visible: boolean) => setHidden((prev) => toggleValue(prev, id, !visible));
  const toggleSortOf = (id: string) => () => {
    const current: SortDirection = sort?.id === id ? (sort.desc ? "desc" : "asc") : "none";
    const next = cycleSort(current);
    setSort(next === "none" ? null : { id, desc: next === "desc" });
  };
  // The bulk selection, by the state module's arithmetic: the page's rows all, or one at a time.
  const allOn = allSelected(selection, rowIds);
  const toggleRow = (id: string, on: boolean) => setSelection((prev) => toggleValue(prev, id, on));
  const toggleAll = (on: boolean) => setSelection((prev) => togglePage(prev, rowIds, on));
  const chosen = chosenRows(byId, selection);
  const showBar = selecting && chosen.length > 0;
  const boundActions = (bulkActions ?? []).map((action) => ({ label: action.label, glyph: action.glyph, onPress: () => action.onPress(chosen) }));

  // ---- the layout: the toolbar, the board and the pager, where the grid and its flex lines lay them

  const selectBarHeight = showBar ? DT.selectBarHeight : 0;
  const lines = dataTableLines(tokens, { border, selectBar: selectBarHeight, headHeight: TABLE.headHeight, bodyHeight });
  const toolbarHeight = lines.toolbar.height;
  /** Where a thing of the toolbar stands from the toolbar's top, by its own margin box. */
  const toolbarTop = lines.toolbar.top;
  const gap = tokens.space["3"];
  const boardHeight = lines.board;
  const pagerHeight = lines.pager.height;
  const totalHeight = lines.height;
  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width,
      height: totalHeight,
      px: px(1),
      place: (piece, liftPx = 0) => [(piece.x + piece.width / 2 - width / 2) * px(1), -(piece.y + piece.height / 2 - totalHeight / 2) * px(1), px(1) * liftPx],
    }),
    [width, totalHeight, px],
  );

  // The toolbar: the search, the facets, the Reset of a filtered table, then the count and "Columns" at the right (.gz-dt__total margin-left auto).
  const toolbarY = 0;
  const searchBox: SpatialBox = { x: 0, y: toolbarY + toolbarTop(DT.searchFieldHeight), width: DT.searchWidth, height: DT.searchFieldHeight };
  let cursor = DT.searchWidth + TOOLBAR_GAP;
  const facetPieces = facets.map((facet, index) => {
    const chips = facetChips(filters.get(facet.column) ?? []);
    const facetWidth =
      DT.facetPadX * 2 + DT.facetGlyph + DT.facetGap + measure(facet.title, "small").width + (chips.length ? DT.facetValuesBorder + DT.facetValuesPad + chipRowWidth(chips, measure) : 0);
    const box: SpatialBox = { x: cursor, y: toolbarY + toolbarTop(DT.facetHeight), width: facetWidth, height: DT.facetHeight };
    cursor += facetWidth + TOOLBAR_GAP;
    return { facet, index, chips, active: chips.length > 0, box };
  });
  const resetWords = "Reset";
  // .gz-button--sm: 36px, and lift-sm + 3px under it; its padding 0 var(--gz-space-3).
  const resetBox: SpatialBox | null = isFiltered
    ? { x: cursor, y: toolbarY + toolbarTop(tokens.size.controlSm, lines.smallButtonMargin), width: 2 * tokens.space["3"] + measure(resetWords, "small").width, height: tokens.size.controlSm }
    : null;
  const totalWords = `${sorted.length} ${sorted.length === 1 ? "row" : "rows"}`;
  // .gz-button--icon.gz-button--sm: 44px square, .gz-dt__action's 4px under it; the toolbar's line is its margin box.
  const columnsBox: SpatialBox = { x: width - DT.iconButton, y: toolbarY + toolbarTop(DT.iconButton, DT.actionMargin), width: DT.iconButton, height: DT.iconButton };
  const totalAt = { x: columnsBox.x - TOOLBAR_GAP - measure(totalWords, "small").width, y: toolbarY + toolbarHeight / 2 };

  // The board: the columns share what the scrollbar leaves, the selection column first (the 2D one's, 52px).
  const selectCol = selecting ? DT.selectColumn : 0;
  const loadingRows = status === "loading" ? Math.min(pageSize, DT.loadingRows) : 0;
  // The window scrolls when the rows it shows — the page's, or the loading ones — stand taller than it.
  const scrolls = (status === "loading" ? loadingRows : rows.length) * TABLE.dataCellHeight > bodyHeight;
  const contentWidth = Math.max(0, width - 2 * border - (scrolls ? SPATIAL_SCROLLBAR_PX : 0));
  const innerWidth = Math.max(0, width - 2 * border);
  const widths = selectCol > 0 ? [selectCol, ...columnWidths(shownColumns, contentWidth - selectCol)] : columnWidths(shownColumns, contentWidth);
  const starts = columnStarts(widths);
  // A column stands one place on from the selection column while there is one; first while there is not.
  const columnAt = selectCol > 0 ? 1 : 0;
  const columnBox = (index: number) => tableColumnBox(starts, widths, index + columnAt, cellPad);
  const boardBox: SpatialBox = { x: 0, y: lines.boardTop, width, height: boardHeight };
  // Where the head and the body stand in the board: inside its border, under the selection bar while it is shown.
  const contentY = border + selectBarHeight;
  const bodyY = contentY + TABLE.headHeight;
  // The window is as wide as the board inside its border: the scrollbar stands in the room the rows leave at
  // its right edge (contentWidth), over no column of theirs. It stands on the board's face, so its place is the
  // board's own: from the board's top edge inside its border, where the head and the bar end.
  const windowBox: SpatialBox = { x: border, y: bodyY, width: innerWidth, height: bodyHeight };
  // .gz-table__cell and .gz-table__head: padding var(--gz-space-3), so the checkbox stands a padding in from where
  // its column starts (data-table.tsx: the checkbox is the cell's one inline thing).
  const checkboxBox: SpatialBox | null = selecting
    ? { x: cellPad, y: (TABLE.dataCellHeight - TABLE.checkbox) / 2, width: TABLE.checkbox, height: TABLE.checkbox }
    : null;
  // The heads stand on the board's face too: their boxes are the board's own, not the table's.
  const headCells = shownColumns.map((column, index) => {
    const { x, width } = columnBox(index);
    return {
      box: { x, y: contentY, width, height: TABLE.headHeight },
      column,
      direction: (sort?.id === column.id ? (sort.desc ? "desc" : "asc") : "none") as SortDirection,
      onToggle: toggleSortOf(column.id),
    };
  });
  // .gz-table--data .gz-table__cell: padding var(--gz-space-3), and a column that ends its words ends them a padding in from where it ends.
  const cellBoxes = shownColumns.map((column, index) => ({
    box: { x: column.align === "end" ? columnBox(index).end : columnBox(index).start, y: TABLE.dataCellHeight / 2 },
    align: (column.align ?? "start") as "start" | "end",
    ink: "auto" as const,
  }));
  // The loading bars of a loading table (data-table.tsx draws them at the real cell sizes; the selection column's is 22px).
  const skeletonBars = shownColumns.map((column, index) => {
    const { start, end, width } = columnBox(index);
    const barWidth = column.skeleton ?? (width - 2 * cellPad) * 0.7;
    return {
      box: {
        x: column.align === "end" ? end - barWidth : start,
        y: (TABLE.dataCellHeight - 16) / 2,
        width: Math.max(0, barWidth),
        height: 16,
      },
    };
  });
  // In the coordinates of the window it stands in (the scroller's frame), not of the board.
  const stateBox: SpatialBox = {
    x: cellPad + tokens.space["2"],
    y: cellPad + tokens.space["2"],
    width: Math.max(0, contentWidth - 2 * (cellPad + tokens.space["2"])),
    height: Math.min(DT.stateMinHeight, Math.max(0, bodyHeight - 2 * (cellPad + tokens.space["2"]))),
  };

  // The pager: the range at the left, the size, the page and the four steps at the right. Its line is the 48px margin
  // box of an icon action: the steps stand from the top of it, the words are centred in it, and the select's own
  // margin box (38px and 4px under it) is centred too.
  const pagerY = lines.pagerTop;
  const range = pagerRange(pageAt, pageSize, sorted.length);
  const rangeWords = `${range.from}–${range.to} of ${sorted.length}`;
  const canPrevious = pageAt > 0;
  const canNext = pageAt < pages - 1;
  const pageWords = `Page ${pageAt + 1} of ${pages}`;
  const stepsGap = 4;
  let right = width;
  const lastBox: SpatialBox = { x: right - DT.iconButton, y: pagerY, width: DT.iconButton, height: DT.iconButton };
  const nextBox: SpatialBox = { x: lastBox.x - DT.iconButton - stepsGap, y: pagerY, width: DT.iconButton, height: DT.iconButton };
  const prevBox: SpatialBox = { x: nextBox.x - DT.iconButton - stepsGap, y: pagerY, width: DT.iconButton, height: DT.iconButton };
  const firstBox: SpatialBox = { x: prevBox.x - DT.iconButton - stepsGap, y: pagerY, width: DT.iconButton, height: DT.iconButton };
  right = firstBox.x - gap;
  const pageAt2 = { x: right - measure(pageWords, "small").width, y: pagerY + pagerHeight / 2 };
  right -= measure(pageWords, "small").width + gap;
  const sizeBox: SpatialBox = { x: right - DT.sizeTriggerWidth, y: pagerY + lines.pager.top(DT.sizeTriggerHeight, DT.actionMargin), width: DT.sizeTriggerWidth, height: DT.sizeTriggerHeight };
  right -= DT.sizeTriggerWidth + tokens.space["2"];
  const rowsWordsAt = { x: right - measure("Rows per page", "small").width, y: pagerY + pagerHeight / 2 };

  return (
    <group position={position} rotation={rotation} scale={scale} name={dtId} userData={{ spatialLabel: label }}>
      <SpatialSurfaceFrameContext.Provider value={frame}>
        {/* .gz-dt__toolbar: the search, the facets, the Reset of a filtered table, the count, "Columns". */}
        <SpatialInput
          box={searchBox}
          label={`Search ${label}`}
          placeholder={searchPlaceholder}
          value={query}
          onValueChange={ask}
          inset={{ left: DT.searchPadLeft }}
          material={material}
        >
          {/* .gz-dt__search svg: 18px at left 12px, in --gz-text-muted. */}
          <SpatialGlyph glyph="search" size={DT.searchGlyph} tone="muted" at={{ x: DT.searchGlyphLeft + DT.searchGlyph / 2, y: DT.searchFieldHeight / 2 }} material={material} />
        </SpatialInput>
        {facetPieces.map(({ facet, chips, active, box }) => (
          <SpatialPopover
            key={facet.column}
            trigger={<FacetTrigger box={box} title={facet.title} chips={chips} active={active} material={material} />}
            label={facet.title}
            width={DT.popWidth}
            // .gz-dt__pop: padding var(--gz-space-2), where .gz-popover keeps --gz-space-4.
            padding={{ top: DT.popPad, right: DT.popPad, bottom: DT.popPad, left: DT.popPad }}
            // PopoverContent align="start" (data-table.tsx): the board leans on its trigger's left edge.
            align="start"
            material={material}
          >
            <FacetBoard title={facet.title} options={facet.options ?? countsOf(at(facet.column)).map((option) => option.value)} counts={new Map(countsOf(at(facet.column)).map((option) => [option.value, option.count]))} chosen={filters.get(facet.column) ?? []} onToggle={(value, on) => chooseFacet(facet.column, toggleValue(filters.get(facet.column) ?? [], value, on))} onClear={() => chooseFacet(facet.column, [])} material={material} />
          </SpatialPopover>
        ))}
        {resetBox && <TextAction box={resetBox} words={resetWords} onPress={reset} material={material} />}
        {/* .gz-dt__total: the count, at the right. */}
        <SpatialText variant="small" tone="muted" box={totalAt}>
          {totalWords}
        </SpatialText>
        <SpatialDropdownMenu label="Columns">
          <SpatialTooltip content="Choose columns">
            <GlyphAction box={columnsBox} label="Choose columns" glyph="columns" variant="outline" material={material} />
          </SpatialTooltip>
          <SpatialMenuLabel label="Columns" />
          <SpatialMenuSeparator />
          {columns
            .filter((column) => column.hideable !== false)
            .map((column) => (
              <SpatialMenuCheckboxItem key={column.id} label={column.title} checked={!hidden.includes(column.id)} onCheckedChange={(on) => toggleHidden(column.id, on)} material={material} />
            ))}
        </SpatialDropdownMenu>

        {/* .gz-dt__board: the board of the rule, with the selection bar, the sticky head and the body. */}
        <group position={frame.place(boardBox)}>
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
            {showBar && <SelectBar box={{ x: border, y: border, width: innerWidth, height: DT.selectBarHeight }} count={chosen.length} actions={boundActions} onClear={() => setSelection([])} material={material} />}
            {/* The grid stands round its head and its rows on the mirror: the sort buttons, the select-all and the rows are read inside it. */}
            <SpatialGroupContext.Provider value={grid}>
              <HeadStrip at={contentY} inset={border} contentWidth={contentWidth} cells={headCells} selectCol={selectCol} allOn={allOn} onAll={toggleAll} material={material} />
              {status === "error" || (status === "ready" && sorted.length === 0) ? (
                // .gz-dt__state: the empty and error states keep the frame, inside the window.
                <SpatialScroller box={windowBox} scrollable={false}>
                  <StateBox
                    box={stateBox}
                    words={status === "error" ? errorText : (empty ?? (isFiltered ? "Nothing matches these filters." : "Nothing here yet."))}
                    error={status === "error"}
                    action={
                      status === "error"
                        ? onRetry
                          ? { label: "Retry", glyph: "refresh", onPress: onRetry }
                          : undefined
                        : isFiltered
                          ? { label: "Reset filters", glyph: "refresh", onPress: reset }
                          : undefined
                    }
                    material={material}
                  />
                </SpatialScroller>
              ) : (
                <SpatialScroller box={windowBox}>
                  {status === "loading" ? (
                    <SpatialList items={Array.from({ length: loadingRows }, (_, index) => index)} itemSize={TABLE.dataCellHeight} itemAcross={contentWidth}>
                      {(_row, index, box) => <SkeletonRow key={index} box={box} bars={skeletonBars} material={material} />}
                    </SpatialList>
                  ) : (
                    <SpatialList items={rows} itemSize={TABLE.dataCellHeight} itemAcross={contentWidth} keyOf={(row) => idOf.get(row) ?? ""}>
                      {(row, index, box) => {
                        const id = idOf.get(row) ?? "";
                        const cells = cellBoxes.map((cell, cellAt) => ({ ...cell, text: shownColumns[cellAt].accessor(row) }));
                        return onRowPress ? (
                          <DataTableRow
                            key={id}
                            box={box}
                            label={rowLabel(shownColumns.map((column) => column.accessor(row)))}
                            cells={cells}
                            checkbox={checkboxBox}
                            checked={selection.includes(id)}
                            onCheck={(on) => toggleRow(id, on)}
                            selected={selection.includes(id)}
                            last={index === rows.length - 1}
                            onPress={() => onRowPress(row)}
                            material={material}
                          />
                        ) : (
                          <StaticDataTableRow
                            key={id}
                            box={box}
                            cells={cells}
                            checkbox={checkboxBox}
                            checked={selection.includes(id)}
                            onCheck={(on) => toggleRow(id, on)}
                            selected={selection.includes(id)}
                            last={index === rows.length - 1}
                            material={material}
                          />
                        );
                      }}
                    </SpatialList>
                  )}
                </SpatialScroller>
              )}
            </SpatialGroupContext.Provider>
          </SpatialSurface>
        </group>

        {/* .gz-dt__pager: the range, Rows per page, the page, and the four steps. */}
        <SpatialText variant="small" tone="muted" box={{ x: 0, y: pagerY + pagerHeight / 2 }}>
          {rangeWords}
        </SpatialText>
        <SpatialText variant="small" tone="muted" box={rowsWordsAt}>
          Rows per page
        </SpatialText>
        <SpatialSelect label="Rows per page" box={sizeBox} value={String(pageSize)} onValueChange={(value) => { setPageSize(Number(value)); setPage(0); }} material={material}>
          {pageSizes.map((size) => (
            <SpatialSelectOption key={size} value={String(size)} label={String(size)} material={material} />
          ))}
        </SpatialSelect>
        <SpatialText variant="small" tone="muted" box={pageAt2}>
          {pageWords}
        </SpatialText>
        <SpatialTooltip content="First page">
          <GlyphAction box={firstBox} label="First page" glyph="chevrons" rotation={180} variant="outline" disabled={!canPrevious} onPress={() => setPage(0)} material={material} />
        </SpatialTooltip>
        <SpatialTooltip content="Previous page">
          <GlyphAction box={prevBox} label="Previous page" glyph="chevron" rotation={180} variant="outline" disabled={!canPrevious} onPress={() => setPage(pageAt - 1)} material={material} />
        </SpatialTooltip>
        <SpatialTooltip content="Next page">
          <GlyphAction box={nextBox} label="Next page" glyph="chevron" variant="outline" disabled={!canNext} onPress={() => setPage(pageAt + 1)} material={material} />
        </SpatialTooltip>
        <SpatialTooltip content="Last page">
          <GlyphAction box={lastBox} label="Last page" glyph="chevrons" variant="outline" disabled={!canNext} onPress={() => setPage(pages - 1)} material={material} />
        </SpatialTooltip>
      </SpatialSurfaceFrameContext.Provider>
    </group>
  );
}

export { SpatialDataTable };
```

npm: `import { SpatialDataTable } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialDataTableColumn, SpatialDataTableFacet, SpatialDataTableAction, HeadCell } from "@0xtrou/goozz-ui/spatial"`
