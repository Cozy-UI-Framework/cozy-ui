# Spatial Dropdown Menu

3D dropdown menu, the `.gz-menu` of the kit with real depth: a board on a 3px outline that pops in under the control that names it, and fades out when a row is chosen, on Escape or Tab, or on a press outside. A search at its head stands outside the board's window, and the rows scroll under it, keeping only those that hold every word of the query: items 40px tall, with labels, separators and shortcuts, and a highlight that lifts the row 2px on a 3px drop. The row parts are exported for the select.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-dropdown-menu/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-dropdown-menu`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialDropdownMenu, SpatialMenuItem } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.6, 2.6], fov: 38 }}>
    <SpatialDropdownMenu label="Game menu" defaultOpen>
      <SpatialButton label="Menu" variant="primary" position={[0, 1.15, 0]} />
      <SpatialMenuItem label="Visit a friend" shortcut="V" onSelect={() => {}} />
      <SpatialMenuItem label="Decorate" shortcut="D" onSelect={() => {}} />
    </SpatialDropdownMenu>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the menu. The mirror reads the board as role="menu" under it, the trigger as aria-haspopup="menu" with aria-expanded while the board is open, and each row as what it is: a menuitem, or a menuitemcheckbox or menuitemradio with aria-checked. The row that opens a sub-menu is a menuitem with aria-haspopup="menu" and aria-expanded while its board is open. |
| children | `ReactNode` | `required` | The rows — SpatialMenuItem, SpatialMenuCheckboxItem, SpatialMenuRadioItem under a SpatialMenuRadioGroup, SpatialMenuLabel, SpatialMenuSeparator, SpatialMenuSub — a SpatialMenuSearch at their head, and, among them, the one control of the app that opens the board. Without a trigger the board stands in the middle of the view. |
| open | `boolean` | `uncontrolled` | Opens and closes the board yourself; leave it out and the trigger, the rows and the keyboard do. |
| defaultOpen | `boolean` | `false` | Whether the board is open when it first appears. |
| onOpenChange | `(open: boolean) => void` | – | Called when the board opens or closes by itself. |
| width | `number` | `200` | The board's width, in design px — the min-width of .gz-menu. The rows fill it, and the scrollbar stands at the window's inner edge when the rows go past it. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: a board on a 3px outline, highlighted rows of secondary under the satin dome. Liquid Glass: a clear board, and a highlighted row a clear capsule with the glass rim (glass.css). |
| SpatialMenuSearch props | `placeholder, emptyText, label, value, defaultValue, onValueChange, material` | `"Search…", "Nothing found"` | The search row, declared first among the children. It stands outside the board's window (the 2D wrap is sticky), on the field of the kit (.gz-menu__search): a well on a thin border, the search glyph before the writing, a primary rim with the focus. Every word of the query must stand in a row's label or keywords, case and accents folded away ("Café" matches "cafe", đ a d), as the 2D search matches; the labels and the separators go while a query is typed, and a board left with nothing says emptyText. |

The board is the kit's floating layer (`SpatialLayer`, kind `menu`): its look, its place under the trigger, its pop in and its fade out are decided there from the rule, once. It scrolls when the rows go past it, as `.gz-menu` does (`overflow-y: auto`), with the scrollbar at the window's inner edge, outside the rule's padding.

The rows are a `SpatialList` from the first row, whatever their number: only the rows the window shows are mounted, and the keyboard steps through them row by row (the arrows, Home and End, Enter and Escape on the mirror).

The search row stands outside the board's window, over what it shows: the 2D wrap is sticky (`position: sticky`), so the rows scroll under it and its background is the board's own (`background: inherit`), painted with the slice of the board's gradient that stands behind it. The rows start below it, as they do in 2D, where the wrap is in the flow at the top of the scroll; the scrollbar runs the window's whole height, beside the search too.

The highlight is the focus indicator: `.gz-menu__item` has `outline: none`, so a row the keyboard is on lifts 2px on a 3px drop, exactly where the pointer puts it. The typeahead of the 2D menu (Radix's own) is on the mirror: a printable key moves to the next row whose name starts with what has been typed, forgotten a second after the last key.

A sub-menu (`SpatialMenuSub`) is a board of the same parts standing beside its row, out of the board's own window as the 2D content stands out of its own. It opens when the row is chosen, and closes with Escape or a press outside, or when its row scrolls out of the board. Radix also opens it with ArrowRight from the row and closes it with ArrowLeft; the mirror does not carry those two keys yet.

Every row closes the board after its own act, as the 2D one does — the checkbox row marks itself and closes too (Radix's DropdownMenu closes on a checkbox item; the Select is the one that stays open). A query filters the sub-boards' rows as it filters the board's.

The board opens from the trigger by pointer and by the mirror's activation (Enter or Space on the trigger), as the 2D trigger's click opens it; the trigger's node on the mirror says what it opens and whether it is open.

The trigger opens its board on ArrowDown, Enter and Space, with the focus on the first row, and a sub-menu opens on ArrowRight (Enter and Space too), with ArrowLeft closing it back to its row, as Radix's menu does (a menu's trigger has no ArrowUp). The rows' aria-posinset and aria-setsize count the options and items only, not the labels and separators. Not carried from the 2D search yet: the field takes no focus when the board opens (the 2D one focuses it right away, so people can type at once — Tab reaches it here), and ArrowDown and Enter in it do not step into the rows yet. Not carried from the 2D component: the `DropdownMenuGroup` wrapper (the mirror reads the radio set as marked rows of the board, not under a role="group" node, so that the arrows step the whole board once).

### Example

```tsx
import * as React from "react";
import {
  LAYER_RULE, SpatialButton, SpatialDropdownMenu, SpatialMenuCheckboxItem, SpatialMenuItem, SpatialMenuLabel, SpatialMenuRadioGroup,
  SpatialMenuRadioItem, SpatialMenuSearch, SpatialMenuSeparator, SpatialMenuSub,
} from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStageUnderTrigger } from "@/docs/spatial/stage-fit";

/** How wide the board is: the 2D demo opens it `w-60`. */
const WIDTH = 240;
/**
 * How tall the board is with its rows, each by its rule: the search wrap over the rule's padding (62px), two labels
 * (a --gz-space-2, a line of the smallest text and a --gz-space-1: 29px), nine rows (.gz-menu__item, 40px), four
 * separators (a --gz-space-1, 2px and a --gz-space-1), the rule's padding below and its 3px outline.
 */
const BOARD = 62 + 2 * 29 + 9 * 40 + 4 * 10 + 4 + 2 * 3;
/** The trigger: a button of its own size, 0.42 x 0.18 m, which is 112 x 48 design px. */
const TRIGGER = { width: 112, height: 48 };
/**
 * The trigger, the offset the layer keeps and the board stand as one column, framed as every board is: the board
 * opens under the trigger, where the column was framed, and its last row stays above the desk.
 */
const STAGE = fitStageUnderTrigger(TRIGGER, { width: WIDTH, height: BOARD }, LAYER_RULE.menu.offset);

export default function SpatialDropdownMenuDemo() {
  const [music, setMusic] = React.useState(true);
  const [speed, setSpeed] = React.useState("normal");
  const [log, setLog] = React.useState("");
  const say = (what: string) => setLog(what);
  const chooseSpeed = (value: string) => {
    setSpeed(value);
    say(`Game speed: ${value}.`);
  };

  return (
    <SpatialDemoFrame
      status={log || "Type to search, press a row, or step with the arrows"}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={STAGE.orbit}
    >
      <GoozzConsole />
      {/* The board is open from the start, so the page shows the rows before anyone presses the trigger. The search
          row stands at its head, outside the window: the rows scroll under it. The trigger stands at the head of the
          column, its left edge on the board's, at the stage's scale: the board takes the scale of what it is anchored to. */}
      <SpatialDropdownMenu label="Game menu" width={WIDTH} defaultOpen onOpenChange={(open) => say(open ? "The menu is open." : "The menu is closed.")}>
        <SpatialButton id="demo-menu-trigger" label="Menu" variant="primary" position={STAGE.trigger} scale={STAGE.scale} />
        <SpatialMenuSearch placeholder="Search actions…" emptyText="Nothing found" />
        <SpatialMenuLabel label="My village" />
        <SpatialMenuItem label="Visit a friend" shortcut="V" keywords={["neighbour", "travel"]} onSelect={() => say("Visit a friend: chosen.")} />
        <SpatialMenuItem label="Decorate" shortcut="D" keywords={["house", "furniture"]} onSelect={() => say("Decorate: chosen.")} />
        <SpatialMenuItem label="Market (opens at dawn)" disabled />
        <SpatialMenuSeparator />
        <SpatialMenuCheckboxItem label="Music" checked={music} onCheckedChange={(on) => { setMusic(on); say(`Music ${on ? "on" : "off"}.`); }} />
        <SpatialMenuSeparator />
        <SpatialMenuLabel label="Game speed" />
        <SpatialMenuRadioGroup value={speed} onValueChange={chooseSpeed}>
          <SpatialMenuRadioItem label="Slow" value="slow" />
          <SpatialMenuRadioItem label="Normal" value="normal" />
          <SpatialMenuRadioItem label="Fast" value="fast" />
        </SpatialMenuRadioGroup>
        <SpatialMenuSeparator />
        <SpatialMenuSub label="Share village…">
          <SpatialMenuItem label="Copy link" onSelect={() => say("Copy link: chosen.")} />
          <SpatialMenuItem label="Write a letter" shortcut="L" onSelect={() => say("Write a letter: chosen.")} />
          <SpatialMenuItem label="Send a postcard" onSelect={() => say("Send a postcard: chosen.")} />
        </SpatialMenuSub>
        <SpatialMenuSeparator />
        <SpatialMenuItem label="Sign out" variant="destructive" onSelect={() => say("Sign out: chosen.")} />
      </SpatialDropdownMenu>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-dropdown-menu.tsx)

```tsx
// The kit's dropdown menu (.gz-menu in components.css, drawn in 2D by src/components/ui/dropdown-menu.tsx on
// Radix): a board of rows that opens under the control that names it and closes again when a row is chosen, when
// the keyboard says Escape or Tab, or when something outside is pressed. The board — its look, its place under
// the trigger, how it pops in (gz-pop) and fades out (gz-fade-out), its scrollbar and how it is read — is
// SpatialLayer's, once, from the rule (LAYER_RULE.menu). This is the rest: when it opens (menu-state.ts), the
// rows themselves, which are a SpatialList in the board's own window from the first row, and the typeahead its
// keyboard plays (the mirror's, from the same arithmetic).
//
// The rows are parts the board lays out where each stands, as a toggle group lays out its segments: declare
// SpatialMenuItem, SpatialMenuCheckboxItem, SpatialMenuRadioItem (under a SpatialMenuRadioGroup),
// SpatialMenuLabel, SpatialMenuSeparator and SpatialMenuSub among the children, with one control of the app
// among them as the trigger. The parts are exported for the select, which is the same board on the same parts
// (.gz-menu--select is .gz-menu), so it writes no row of its own.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cssGradient } from "../css";
import { paintBackground, paintGradient } from "../gradient";
import { useSpatialField } from "../field";
import { SpatialTextEntry } from "../text-entry";
import { SpatialGlyph } from "../glyph";
import { SPATIAL_HOLDS_TRIGGER, SpatialLayer, useSpatialLayerSpace } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import { SpatialList } from "../list";
import { MENU, MENU_ANIMATION, MENU_BOARD_BACKGROUND, MENU_CLOSED, MENU_PAINT, MENU_SEARCH, menuMatches, reduceMenuOpen, type MenuState } from "../menu-state";
import { MENU_RADIO_DOT, paintRadioDot } from "../menu-paint";
import { SpatialPaint } from "../paint-plane";
import { useSpatialValue } from "../state";
import { SpatialOrderContext, SpatialSurface, spatialBorderPx, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { resolveTextStyle } from "../text-style";
import { useGoozzSpatialTheme, type GoozzSpatialMaterial } from "../theme";
import { SpatialTriggerContext, SpatialTriggerOpensContext, useOptionalSpatialContext, useSpatialControl, useSpatialTrigger } from "../input";
import { SUB_BOARD_SUFFIX, mirrorLayerDom, setPlace } from "../mirror-state";
import { SpatialSetMember } from "../list-set";
import { useKitAnimation, useSpatialPose, useSpatialTween } from "../use-motion";
import { useOpenState } from "../use-open";

export type SpatialMenuVariant =
  /** The row's ink is the board's own. */
  | "default"
  /** .gz-menu__item--danger: --gz-danger-ink, and its highlight in --gz-danger. */
  | "destructive";

/** Where one row of the board stands, in design px. The list that lays the rows out gives it. */
export type SpatialMenuRowBox = SpatialBox;

/** What a row of a board is to a screen reader, as Radix writes its item: an item of a menu, a checkbox or radio row of it, or an option of a listbox (the select's board). */
type SpatialMenuRowRole = "menuitem" | "menuitemcheckbox" | "menuitemradio" | "option";

type MenuRowProps = {
  /** Stable id for the mirror. */
  id: string;
  label: string;
  /** The group of the mirror the row is an option of, when a select's group holds it (useSpatialGroup). */
  group?: string;
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
  /** What choosing the row does. */
  onPress?: () => void;
  /** What the row is to a screen reader. An item of the menu by default. */
  role?: SpatialMenuRowRole;
  /** Whether a checkbox or radio row is marked, or an option is the chosen one. */
  checked?: boolean;
  /** What the row's indicator holds while the row is marked (the check, the dot), placed on the row's face. */
  indicator?: React.ReactNode;
  /** A row that opens a sub-menu of its own carries the kit's chevron where a shortcut stands. */
  chevron?: boolean;
  /** A sub-menu row whose own board is open stays highlighted, as the 2D one stays. */
  open?: boolean;
};

/** Where the indicator square sits on a row, in design px from its top-left corner: .gz-menu__indicator, left 9px, 18px square. */
const indicatorBox = (rowHeight: number): SpatialBox => ({
  x: MENU.indicatorAt,
  y: (rowHeight - MENU.indicatorSide) / 2,
  width: MENU.indicatorSide,
  height: MENU.indicatorSide,
});

/** Where the centre of the indicator square stands, in metres from the centre of the row, at the scale in effect. */
const indicatorCentre = (box: SpatialMenuRowBox, px: (value: number) => number): [number, number, number] => {
  const at = indicatorBox(box.height);
  return [(at.x + at.width / 2 - box.width / 2) * px(1), (box.height / 2 - (at.y + at.height / 2)) * px(1), 0];
};

/**
 * One row of the board, as .gz-menu__item draws it: at rest only its label, its shortcut at the right and its
 * indicator; highlighted — the pointer over it, the keyboard on it, or its own sub-menu open — a block of
 * --gz-secondary under the kit's satin dome (MENU_PAINT.dome), lifted 2px on a 3px drop of --gz-outline. Under
 * Liquid Glass the highlight is the clear hover veil on a capsule with the glass rim, as glass.css writes it.
 */
function MenuRow({ id, label, group, box, material, disabled = false, danger = false, shortcut, onPress, role = "menuitem", checked, indicator, chevron = false, open = false }: MenuRowProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  // A row that opens a sub-menu is Radix's sub-trigger: a menuitem that says what it opens and whether it is open.
  // A sub-menu row names the board it opens (its id is the board's), as Radix's sub-trigger names its content while open.
  const { state, pointerHandlers } = useSpatialControl({ id, label, group, disabled, role, checked, onPress, haspopup: chevron ? "menu" : undefined, expanded: chevron ? open : undefined, controls: chevron && open ? mirrorLayerDom(`${id}${SUB_BOARD_SUFFIX}`) : undefined });
  const highlighted = !disabled && (open || state.focused || state.phase === "hovered" || state.phase === "pressed");

  // .gz-menu__item: transition translate var(--gz-motion-fast) var(--gz-motion-ease-bounce) — the highlight lifts the row 2px.
  const rise = useSpatialTween(highlighted ? px(MENU.rowRise) : 0, tokens.motion.fast, tokens.motion.easeBounce);
  const lifted = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (lifted.current) lifted.current.position.y = rise.current;
  });

  if (!frame || !box) return null;

  const glass = colors.isGlass;
  const padRight = tokens.space["3"];
  // .gz-menu__item[data-highlighted]: background var(--gz-shadow-plastic), var(--gz-secondary) — the dome over
  // the face, inside the row's thin border, as a 2D background sits inside its border.
  const dome = cssGradient(MENU_PAINT.dome, read);
  const paintDome = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintGradient(ctx, MENU_PAINT.dome, read, { x: tokens.border.thin * k, y: tokens.border.thin * k, w: (box.width - 2 * tokens.border.thin) * k, h: (box.height - 2 * tokens.border.thin) * k }, k);
    },
    [read, tokens.border.thin, box.width, box.height],
  );

  return (
    <group position={frame.place(box)}>
      <group ref={lifted}>
        <SpatialSurface
          size={[box.width * px(1), box.height * px(1)]}
          tone={highlighted ? (danger ? "danger" : "secondary") : "surface"}
          // The row's highlight is the focus indicator (the rule gives the item outline: none), not a ring.
          state="rest"
          material={material}
          relief={highlighted && !glass ? "raised" : "flat"}
          depth={highlighted && !glass ? MENU.rowDrop : 0}
          band={0}
          wall={colors.outline}
          border={highlighted && !glass ? tokens.border.thin : 0}
          radius={highlighted && glass ? tokens.radius.full : tokens.radius.md}
          finish={highlighted && !glass ? "plain" : "none"}
          veil={highlighted && glass ? "hover" : undefined}
          animate={false}
          opacity={disabled ? MENU.disabledOpacity : undefined}
          paint={highlighted && !glass && dome ? paintDome : undefined}
          handlers={pointerHandlers}
          hitPadding={0}
        >
          {/* .gz-menu__item: font-size --gz-font-size-sm, from 34px in. */}
          <SpatialText variant="small" tone={danger ? "danger" : "auto"} box={{ x: MENU.labelLeft, y: box.height / 2 }} maxWidth={box.width - MENU.labelLeft - padRight}>
            {label}
          </SpatialText>
          {shortcut && (
            // .gz-menu__shortcut: --gz-font-size-xs in --gz-text-muted at the right; highlighted, the row's own ink (color: inherit).
            <SpatialText variant="tiny" tone={highlighted ? "auto" : "muted"} align="right" box={{ x: box.width - padRight, y: box.height / 2 }}>
              {shortcut}
            </SpatialText>
          )}
          {chevron && (
            // A sub-menu row: the kit's chevron where a shortcut would stand (the 2D kit has no sub-menu rule).
            <SpatialGlyph glyph="chevron" size={MENU.chevronSize} tone={highlighted ? "auto" : "muted"} at={{ x: box.width - padRight - MENU.chevronSize / 2, y: box.height / 2 }} />
          )}
          {indicator}
        </SpatialSurface>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ the rows */

export type SpatialMenuItemProps = {
  /** Stable id for the mirror; automatic when omitted. */
  id?: string;
  /** What the row says; assistive technology reads it as the item's name (and the typeahead matches it). */
  label: string;
  /** Called when the row is chosen. The board closes after it, as the 2D one does. */
  onSelect?: () => void;
  disabled?: boolean;
  variant?: SpatialMenuVariant;
  /** The key combination's name at the right of the row (.gz-menu__shortcut), as the app writes it. */
  shortcut?: string;
  /** Extra words the search matches, as the 2D row's keywords. */
  keywords?: string[];
  /** Where the row stands. The board sets it. */
  box?: SpatialMenuRowBox;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/** One row of a SpatialDropdownMenu: what it chooses is `onSelect`, and the board closes after it. */
function SpatialMenuItem({ id, label, onSelect, disabled = false, variant = "default", shortcut, box, material }: SpatialMenuItemProps) {
  const board = React.useContext(MenuBoardContext);
  const rowId = id ?? `spatial-menu-item-${React.useId()}`;
  return (
    <MenuRow
      id={rowId}
      label={label}
      box={box}
      material={material}
      disabled={disabled}
      danger={variant === "destructive"}
      shortcut={shortcut}
      onPress={() => {
        onSelect?.();
        board?.select();
      }}
    />
  );
}

export type SpatialMenuCheckboxItemProps = {
  id?: string;
  label: string;
  /** Whether the row is marked; leave it out and the row keeps its own state. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Called with the state the row turns to. The board closes after it, as the 2D checkbox item does. */
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  shortcut?: string;
  /** Extra words the search matches, as the 2D row's keywords. */
  keywords?: string[];
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
  /**
   * What the row is to a screen reader: a checkbox row of a menu by default (Radix's menuitemcheckbox), or an
   * option of a listbox — the select's board reads its options through this row.
   */
  role?: "menuitemcheckbox" | "option";
};

/**
 * A row that is marked or not, as .gz-menu__indicator draws it: while marked, the kit's check in the square at
 * the left, stamped in (gz-stamp, the animation of the indicator's svg).
 */
function SpatialMenuCheckboxItem({ id, label, checked, defaultChecked = false, onCheckedChange, disabled = false, shortcut, box, material, role = "menuitemcheckbox", mirrorGroup }: SpatialMenuCheckboxItemProps & { mirrorGroup?: string }) {
  const board = React.useContext(MenuBoardContext);
  const rowId = id ?? `spatial-menu-check-${React.useId()}`;
  const [on, setOn] = useSpatialValue(checked, defaultChecked, onCheckedChange);
  const stamp = useSpatialPose(useKitAnimation(MENU_ANIMATION.stamp), on, on);
  return (
    <MenuRow
      id={rowId}
      label={label}
      group={mirrorGroup}
      box={box}
      material={material}
      disabled={disabled}
      shortcut={shortcut}
      role={role}
      checked={on}
      onPress={() => {
        setOn(!on);
        board?.select();
      }}
      indicator={
        on && <SpatialGlyph glyph="check" size={MENU.indicatorGlyph} at={{ x: MENU.indicatorAt + MENU.indicatorSide / 2, y: (box?.height ?? MENU.itemHeight) / 2 }} pose={stamp} material={material} />
      }
    />
  );
}

type MenuRadioGroup = { selected: string; select: (value: string) => void };
const MenuRadioContext = React.createContext<MenuRadioGroup | null>(null);

export type SpatialMenuRadioGroupProps = {
  /** The chosen value; leave it out and the group keeps its own. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The SpatialMenuRadioItem rows of the set. */
  children: React.ReactNode;
  /** Where the set stands on its board: one row as long as its rows, each of them given its place in it. */
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
};

/**
 * A set of radio rows, as DropdownMenuRadioGroup is: one of them marked at a time. On a board the set is one of
 * its rows, as long as its own rows are, and stands each of them in it where they are declared; the board's list
 * hands the set its place, as it hands any row its own.
 */
function SpatialMenuRadioGroup({ value, defaultValue = "", onValueChange, box, material, children, mirrorSet }: SpatialMenuRadioGroupProps & { mirrorSet?: { row: number; count: number } }) {
  const [selected, select] = useSpatialValue(value, defaultValue, onValueChange);
  const group = React.useMemo<MenuRadioGroup>(() => ({ selected, select }), [selected, select]);
  let top = box?.y ?? 0;
  let k = 0;
  return (
    <MenuRadioContext.Provider value={group}>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement<SpatialMenuRadioItemProps>(child)) return child;
        const at = top;
        top += MENU.itemHeight;
        // .gz-menu__radio-item is a row of the rule's own min-height (.gz-menu__item), one under the other in the set.
        const item = React.cloneElement(child, { box: box ? { ...box, y: at, height: MENU.itemHeight } : undefined, material });
        // Each radio is a member of the menu's set in its own place: the group's place, and then one on after another.
        if (!mirrorSet) return item;
        const place = { row: mirrorSet.row + k++, count: mirrorSet.count };
        return <SpatialSetMember set={place}>{item}</SpatialSetMember>;
      })}
    </MenuRadioContext.Provider>
  );
}

export type SpatialMenuRadioItemProps = {
  id?: string;
  label: string;
  /** The value the row stands for in its group. */
  value: string;
  disabled?: boolean;
  shortcut?: string;
  /** Extra words the search matches, as the 2D row's keywords. */
  keywords?: string[];
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
};

/**
 * One row of a SpatialMenuRadioGroup, as the 2D component draws it: while it is the one chosen, a 12px disc of
 * --gz-success-bright with a 2px ring of --gz-outline in the indicator square, and the board closes after it.
 */
function SpatialMenuRadioItem({ id, label, value, disabled = false, shortcut, box, material }: SpatialMenuRadioItemProps) {
  const board = React.useContext(MenuBoardContext);
  const group = React.useContext(MenuRadioContext);
  const { colors, px } = useGoozzSpatialTheme(material);
  const rowId = id ?? `spatial-menu-radio-${React.useId()}`;
  const dot = React.useCallback((ctx: CanvasRenderingContext2D, k: number) => paintRadioDot(ctx, k, colors.successBright, colors.outline), [colors.successBright, colors.outline]);
  return (
    <MenuRow
      id={rowId}
      label={label}
      box={box}
      material={material}
      disabled={disabled}
      shortcut={shortcut}
      role="menuitemradio"
      checked={group?.selected === value}
      onPress={() => {
        group?.select(value);
        board?.select();
      }}
      indicator={
        group?.selected === value && box && (
          <group position={indicatorCentre(box, px)}>
            <SpatialPaint size={{ width: MENU_RADIO_DOT.side, height: MENU_RADIO_DOT.side }} radius={MENU_RADIO_DOT.side / 2} paint={dot} />
          </group>
        )
      }
    />
  );
}

export type SpatialMenuLabelProps = {
  /** What the group of rows under it is called. Not a row of its own: nothing can choose it. */
  label: string;
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
};

/** The name of a group of rows, as .gz-menu__label sets it: the smallest regular text of the kit, in --gz-text-muted. */
function SpatialMenuLabel({ label, box, material }: SpatialMenuLabelProps) {
  const { tokens } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  if (!frame || !box) return null;
  const style = resolveTextStyle(tokens, "tiny");
  return (
    // .gz-menu__label: padding var(--gz-space-2) var(--gz-space-3) var(--gz-space-1) 34px — from 34px in, on its line's centre.
    <SpatialText variant="tiny" tone="muted" box={{ x: MENU.labelLeft, y: box.y + tokens.space["2"] + (style.size * style.lineHeight) / 2 }}>
      {label}
    </SpatialText>
  );
}

export type SpatialMenuSeparatorProps = {
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
};

/** The rule between two groups of rows, as .gz-menu__separator draws it: a 2px bar of --gz-surface-sunken, --gz-space-1 of air above and below. */
function SpatialMenuSeparator({ box, material }: SpatialMenuSeparatorProps) {
  const { tokens, px } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  if (!frame || !box) return null;
  const width = Math.max(0, box.width - 2 * tokens.space["2"]);
  return (
    <group position={frame.place({ x: tokens.space["2"], y: box.y + tokens.space["1"], width, height: MENU.separatorHeight })}>
      <SpatialSurface
        size={[width * px(1), MENU.separatorHeight * px(1)]}
        tone="sunken"
        material={material}
        relief="flat"
        finish="plain"
        border={0}
        band={0}
        depth={0}
        radius={0}
        animate={false}
      />
    </group>
  );
}

export type SpatialMenuSubProps = {
  /** What opens the sub-menu: a row of the board that carries the kit's chevron. */
  label: string;
  disabled?: boolean;
  /** The rows of the sub-menu's own board, declared as the board's are. */
  children: React.ReactNode;
  box?: SpatialMenuRowBox;
  material?: GoozzSpatialMaterial;
  /** The row's place in the board's collection. The board sets it. */
  rowId?: string;
};

/**
 * A sub-menu: a row of the board that opens a board of its own beside itself, built on the same rows, from the
 * same parts. It opens when the row is chosen, and closes with Escape or a press outside, or when its row
 * scrolls out of the board.
 */
function SpatialMenuSub({ label, disabled = false, box, material, rowId }: SpatialMenuSubProps) {
  const board = React.useContext(MenuBoardContext);
  const anchor = React.useRef<THREE.Group>(null);
  const id = rowId ?? label;
  // The row registers its anchor once, for as long as it is in its board. The board object changes whenever the chain of
  // open sub-menus does, and a row that re-ran this effect on each change would take its own sub-menu away as it opened it.
  const boardNow = React.useRef(board);
  boardNow.current = board;
  React.useEffect(() => {
    boardNow.current?.anchorSub(id, anchor.current);
    return () => boardNow.current?.anchorSub(id, null);
  }, [id]);
  return (
    <group ref={anchor}>
      <MenuRow
        id={`spatial-menu-sub-${id}`}
        label={label}
        box={box}
        material={material}
        disabled={disabled}
        chevron
        open={board?.openSubs.includes(id) ?? false}
        onPress={() => board?.openSub(id)}
      />
    </group>
  );
}

export type SpatialMenuSearchProps = {
  /** The field's placeholder, as the 2D one's. */
  placeholder?: string;
  /** What the board says when nothing matches, announced on the mirror's live region (role="status" in 2D). */
  emptyText?: string;
  /** The accessible name of the field. The placeholder by default, as the 2D one names it. */
  label?: string;
  /** The query; leave it out and the row keeps its own. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  material?: GoozzSpatialMaterial;
};

/**
 * The search row of the board, as DropdownMenuSearch draws it: a field in a wrap that lies over the rule's
 * padding at the head of the board and does not scroll with the rows — its 2D wrap is sticky, so it stands
 * outside the overflow (SpatialLayer's `unscrolled`). Declare it first among the children: while a query is
 * typed, the rows whose label and keywords hold every word of it stay, and the labels and the separators go;
 * when nothing stays, the board says `emptyText`.
 */
function SpatialMenuSearch({ placeholder = "Search…", label, value, defaultValue = "", onValueChange, material }: SpatialMenuSearchProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const room = useSpatialLayerSpace();
  const order = React.useContext(SpatialOrderContext);
  const fieldId = `spatial-menu-search-${React.useId()}`;
  const field = useSpatialField({ id: fieldId, label: label ?? placeholder, value, defaultValue, onValueChange, placeholder });
  if (!frame || !room) return null;

  const glass = colors.isGlass;
  const border = spatialBorderPx("popover", glass, tokens);
  // .gz-menu__search-wrap: over the rule's padding, from the border's inside edge, a --gz-space-2 pad around the
  // field and a 2px rule at its foot. Its side margins take the rule's padding back, so it is as wide as the room
  // inside the border, and no wider: it never covers the border.
  const wrap: SpatialBox = {
    x: border,
    y: border,
    width: room.width,
    height: tokens.space["2"] + MENU_SEARCH.fieldHeight + tokens.space["2"] + MENU_SEARCH.wrapBorder,
  };
  // .gz-menu__search: the field the wrap pads by --gz-space-2.
  const searchBox: SpatialBox = {
    x: wrap.x + tokens.space["2"],
    y: wrap.y + tokens.space["2"],
    width: wrap.width - 2 * tokens.space["2"],
    height: MENU_SEARCH.fieldHeight,
  };
  // .gz-menu__search: border var(--gz-border-thin), padding 0 var(--gz-space-3); the glyph, then a --gz-space-2 gap, then the writing.
  const fieldBorder = spatialBorderPx("field", glass, tokens);
  const across = fieldBorder + tokens.space["3"];
  const content: SpatialBox = {
    x: across + MENU_SEARCH.glyph + tokens.space["2"],
    y: fieldBorder,
    width: Math.max(0, searchBox.width - 2 * across - MENU_SEARCH.glyph - tokens.space["2"]),
    height: MENU_SEARCH.fieldHeight - 2 * fieldBorder,
  };
  // .gz-menu__search-wrap { background: inherit }: the slice of the board's own gradient that stands behind the
  // wrap, painted in the wrap's canvas from the board's frame. Under Liquid Glass the wrap is transparent.
  const paintInherit = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintBackground(ctx, MENU_BOARD_BACKGROUND, read, { x: -wrap.x * k, y: -wrap.y * k, w: (room.width + 2 * border) * k, h: (room.height + 2 * border) * k }, k);
    },
    [read, border, wrap.x, wrap.y, room.width, room.height],
  );
  // .gz-menu__search-wrap { border-bottom: 2px solid var(--gz-surface-sunken) }.
  const paintFoot = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      ctx.fillStyle = colors.surfaceSunken;
      ctx.fillRect(0, 0, wrap.width * k, MENU_SEARCH.wrapBorder * k);
    },
    [colors.surfaceSunken, wrap.width],
  );

  return (
    <group>
      {!glass && (
        <group position={frame.place(wrap)}>
          <SpatialPaint size={{ width: wrap.width, height: wrap.height }} paint={paintInherit} renderOrder={order + 3} />
        </group>
      )}
      <group position={frame.place({ x: wrap.x, y: wrap.y + wrap.height - MENU_SEARCH.wrapBorder, width: wrap.width, height: MENU_SEARCH.wrapBorder })}>
        <SpatialPaint size={{ width: wrap.width, height: MENU_SEARCH.wrapBorder }} paint={paintFoot} renderOrder={order + 3} />
      </group>
      {/* .gz-menu__search: a field of the kit on a thin border — the well, the primary rim with the focus (finish field), the search glyph, then the writing. */}
      <group position={frame.place(searchBox)}>
        <SpatialSurface
          size={[searchBox.width * px(1), MENU_SEARCH.fieldHeight * px(1)]}
          tone="sunken"
          state="rest"
          material={material}
          relief={glass ? "flat" : "sunken"}
          finish="field"
          animate={false}
          band={0}
          border={tokens.border.thin}
          radius={tokens.radius.md}
          focus={field.focused}
          handlers={field.handlers}
          hitPadding={0}
        >
          <SpatialTextEntry value={field.value} caret={field.caret} focused={field.focused} view={field.view} box={content} multiline={false} masked={false} placeholder={placeholder} material={material} scrollTo={field.scrollTo} />
          {/* .gz-menu__search svg: 16px, in the colour the rule gives it (--gz-text-muted, the row's ink with the focus). */}
          <SpatialGlyph glyph="search" size={MENU_SEARCH.glyph} tone={field.focused ? "auto" : "muted"} at={{ x: across + MENU_SEARCH.glyph / 2, y: MENU_SEARCH.fieldHeight / 2 }} material={material} />
        </SpatialSurface>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ the board */

/** The rows of one board: the elements the board lays out, cloned with the box each stands in. */
type MenuRowElement = React.ReactElement<any>;

/** A sub-menu collected from the rows: its id in the chain, its name, and the rows of its own board. */
type MenuSubBoard = { id: string; label: string; rows: MenuRowElement[] };

/** What a board tells its rows: what choosing does, and which sub-boards are open where. */
type MenuBoardContext = {
  /** A row was chosen: the whole menu closes, every sub-board with it. */
  select: () => void;
  /** Opens the sub-board of the row `id`. */
  openSub: (id: string) => void;
  /** The chain of sub-boards that are open now, outermost first. */
  openSubs: readonly string[];
  /** Where the row `id` stands (what its sub-board anchors to); null when the row has left the board. */
  anchorSub: (id: string, anchor: THREE.Object3D | null) => void;
};

const MenuBoardContext = React.createContext<MenuBoardContext | null>(null);

/** Whether an element is one of the row parts a board lays out; anything else among the children is the trigger. */
function isMenuRow(child: React.ReactElement): boolean {
  return (
    child.type === SpatialMenuItem ||
    child.type === SpatialMenuCheckboxItem ||
    child.type === SpatialMenuRadioItem ||
    // A radio set is a row part too. Taken for anything else, it was taken for the trigger: the real trigger was
    // never drawn, and the board, anchored to the empty group, could not be placed and showed no row.
    child.type === SpatialMenuRadioGroup ||
    child.type === SpatialMenuLabel ||
    child.type === SpatialMenuSeparator ||
    child.type === SpatialMenuSub
  );
}

/** Collects the rows a board's children declare, and the sub-boards under them, naming each sub along its path. */
function collectMenuRows(children: React.ReactNode, prefix: string, rows: MenuRowElement[], subs: MenuSubBoard[]): void {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child) || !isMenuRow(child)) return;
    if (child.type === SpatialMenuSub) {
      const props = child.props as SpatialMenuSubProps;
      const id = `${prefix}${rows.length}`;
      const inner: MenuRowElement[] = [];
      const innerSubs: MenuSubBoard[] = [];
      collectMenuRows(props.children, `${id}-`, inner, innerSubs);
      rows.push(React.cloneElement(child as MenuRowElement, { rowId: id }));
      subs.push({ id, label: props.label, rows: inner }, ...innerSubs);
    } else {
      rows.push(child);
    }
  });
}

/**
 * The rows of a board, laid out in the board's own window (SpatialList): each stands where it would, the labels
 * and separators as tall as their rules make them, the rows 40px (.gz-menu__item min-height). Nothing that
 * cannot be chosen takes the focus, so the arrows of the keyboard pass over the labels and the separators.
 */
function MenuBoard({ rows, material }: { rows: MenuRowElement[]; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  // The members of the set each row holds: the options and items (1), the items of a radio group, and none for a label or a separator.
  const weights = rows.map((row) => (row.type === SpatialMenuLabel || row.type === SpatialMenuSeparator ? 0 : row.type === SpatialMenuRadioGroup ? React.Children.count(row.props.children) : 1));
  if (!frame || rows.length === 0) return null;
  const heightOf = (row: MenuRowElement) => {
    if (row.type === SpatialMenuLabel) {
      // .gz-menu__label: var(--gz-space-2) of air above and var(--gz-space-1) below its line.
      return tokens.space["2"] + tokens.space["1"] + measure(row.props.label ?? "", "tiny").height;
    }
    if (row.type === SpatialMenuSeparator) return 2 * tokens.space["1"] + MENU.separatorHeight;
    // A radio set stands as long as its own rows are.
    if (row.type === SpatialMenuRadioGroup) return MENU.itemHeight * React.Children.count(row.props.children);
    return MENU.itemHeight;
  };
  return (
    <SpatialList
      items={rows}
      itemSize={heightOf}
      itemAcross={frame.width}
      isDisabled={(row) => row.type === SpatialMenuLabel || row.type === SpatialMenuSeparator || row.props.disabled === true}
    >
      {(row, index, box) => {
        const place = setPlace(weights, index);
        // A radio group's items are members of the set one by one, so the group is handed its place (SpatialMenuRadioGroup).
        const group = row.type === SpatialMenuRadioGroup;
        return <SpatialSetMember set={place}>{React.cloneElement(row, group ? { box, material, mirrorSet: place } : { box, material })}</SpatialSetMember>;
      }}
    </SpatialList>
  );
}

/** Runs `effect` when `value` is no longer what it was on the render before, and not on the first one. */
function useOnChange<T>(value: T, effect: (value: T) => void) {
  const last = React.useRef(value);
  const run = React.useRef(effect);
  run.current = effect;
  React.useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    run.current(value);
  }, [value]);
}

/** What the board says when a query leaves it nothing (.gz-menu__empty): the smallest text of a row, in --gz-text-muted, centred. */
function MenuEmpty({ text, material }: { text: string; material?: GoozzSpatialMaterial }) {
  const { tokens } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  // .gz-menu__empty: padding var(--gz-space-3) var(--gz-space-2) var(--gz-space-1); the rule's --gz-space-1 top is the window's own padding.
  const line = measure(text, "small").height;
  return (
    <SpatialText variant="small" tone="muted" align="center" box={{ x: frame.width / 2, y: tokens.space["3"] + line / 2 }}>
      {text}
    </SpatialText>
  );
}

export type SpatialDropdownMenuProps = {
  /** The accessible name of the menu. */
  label: string;
  /**
   * What the board holds: the row parts (SpatialMenuItem, SpatialMenuCheckboxItem, SpatialMenuRadioItem under a
   * SpatialMenuRadioGroup, SpatialMenuLabel, SpatialMenuSeparator, SpatialMenuSub), a SpatialMenuSearch at their
   * head, and, among them, the one control of the app that opens the board. Without a trigger the board stands
   * in the middle of the view.
   */
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The board's width, in design px. Default: the 200px min-width of .gz-menu. */
  width?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/**
 * 3D dropdown menu, the .gz-menu of the kit with real depth: a board of rows that pops in under the
 * control that names it (gz-pop), with the rows a list in the board's own window. Choose a row with the pointer
 * or with Enter on its mirror item, step through them with the arrows, Home and End and the typeahead, and
 * leave with Escape or a press outside, as the 2D one does.
 */
function SpatialDropdownMenu({ label, children, open: controlledOpen, defaultOpen = false, onOpenChange, width = LAYER_RULE.menu.width, material }: SpatialDropdownMenuProps) {
  const trigger = useSpatialTrigger();
  // The control's own group: what it draws is what the board stands under.
  const triggerAnchor = React.useRef<THREE.Group>(null);

  // ---- when the board opens (menu-state.ts)

  const [wanted, setWanted] = useOpenState<MenuState>(controlledOpen, defaultOpen ? { open: true } : MENU_CLOSED, onOpenChange);
  const pressed = trigger.state?.pressed ?? false;
  useOnChange(pressed, (down) => {
    if (down) setWanted((state) => reduceMenuOpen(state, { type: "trigger" }));
  });
  const open = controlledOpen ?? wanted.open;
  // The trigger says what it opens and whether it is open, as Radix's DropdownMenuTrigger does, and the board
  // is told when Enter or Space on the trigger's own node activates it: it opens and closes as by the pointer.
  const boardId = `spatial-menu-board-${React.useId()}`;
  const opens = React.useMemo(
    () => ({ haspopup: "menu" as const, expanded: open, controls: open ? mirrorLayerDom(boardId) : undefined, onActivate: () => setWanted((state) => reduceMenuOpen(state, { type: "trigger" })) }),
    [open, boardId],
  );

  // ---- the rows, the trigger among the children, the search row, and the sub-boards under them

  const { tokens } = useGoozzSpatialTheme(material);
  const spatial = useOptionalSpatialContext();
  const { rows, triggerChild, subs, search } = React.useMemo(() => {
    const out: { rows: MenuRowElement[]; subs: MenuSubBoard[]; triggerChild: React.ReactElement | null; search: React.ReactElement<SpatialMenuSearchProps> | null } = { rows: [], subs: [], triggerChild: null, search: null };
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === SpatialMenuSearch) {
        out.search = child as React.ReactElement<SpatialMenuSearchProps>;
        return;
      }
      if (isMenuRow(child)) return;
      out.triggerChild = child;
    });
    collectMenuRows(children, "", out.rows, out.subs);
    return out;
  }, [children]);

  // ---- the search: what the query leaves on the board (menu-state.ts)

  const searchProps = (search?.props ?? {}) as SpatialMenuSearchProps;
  // The field of the search row reports to this state: the row keeps it when the app does not.
  const [query, setQuery] = useSpatialValue(searchProps.value, searchProps.defaultValue ?? "", searchProps.onValueChange);
  const searching = query.trim() !== "";
  // The rows a query leaves: labels and separators go while it is typed, and a row stays when its label and its
  // keywords hold every word of it. The sub-boards are filtered by the same query.
  const keep = React.useCallback(
    (row: MenuRowElement): boolean => {
      if (!searching) return true;
      if (row.type === SpatialMenuLabel || row.type === SpatialMenuSeparator) return false;
      return menuMatches(query, row.props.label ?? "", row.props.keywords);
    },
    [searching, query],
  );
  const shownRows = React.useMemo(() => rows.filter(keep), [rows, keep]);
  const shownSubs = React.useMemo(() => subs.map((sub) => ({ ...sub, rows: sub.rows.filter(keep) })), [subs, keep]);
  const empty = searching && shownRows.length === 0;
  // .gz-menu__empty is role="status" in the 2D one: the mirror says it on its live region.
  React.useEffect(() => {
    if (empty) spatial?.announce(searchProps.emptyText ?? "Nothing found");
  }, [empty, spatial, searchProps.emptyText]);

  // ---- the sub-boards: one chain of them, closed when a row is chosen or when a row leaves its board

  const anchors = React.useRef(new Map<string, THREE.Object3D>());
  const [openSubs, setOpenSubs] = React.useState<readonly string[]>([]);
  React.useEffect(() => {
    if (open || openSubs.length === 0) return;
    setOpenSubs([]);
  }, [open, openSubs.length]);
  const board = React.useMemo<MenuBoardContext>(
    () => ({
      select: () => {
        setOpenSubs([]);
        setWanted(MENU_CLOSED);
      },
      openSub: (id) => setOpenSubs((chain) => (chain.includes(id) ? chain : [...chain, id])),
      openSubs,
      anchorSub: (id, anchor) => {
        if (anchor) {
          anchors.current.set(id, anchor);
          return;
        }
        anchors.current.delete(id);
        // The row has left its board (scrolled out of the window): its own board closes, with the boards under it.
        setOpenSubs((chain) => {
          const at = chain.indexOf(id);
          return at < 0 ? chain : chain.slice(0, at);
        });
      },
    }),
    [openSubs],
  );

  return (
    <MenuBoardContext.Provider value={board}>
      {triggerChild && (
        <group ref={triggerAnchor} userData={SPATIAL_HOLDS_TRIGGER}>
          <SpatialTriggerOpensContext.Provider value={opens}>
            <SpatialTriggerContext.Provider value={trigger.context}>{triggerChild}</SpatialTriggerContext.Provider>
          </SpatialTriggerOpensContext.Provider>
        </group>
      )}
      {/* The board: its look, its place under the trigger, its pop in and its fade out are the layer's, from the rule.
          The search row stands outside its window (the 2D wrap is sticky), and the window gives the rows the rest of the room. */}
      <SpatialLayer
        kind="menu"
        id={boardId}
        size={{ width, height: "auto" }}
        anchor={triggerChild ? triggerAnchor : "view"}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={label}
        material={material}
        unscrolled={search ? React.cloneElement(search, { onValueChange: setQuery }) : null}
        unscrolledHeight={search ? tokens.space["2"] + MENU_SEARCH.fieldHeight + tokens.space["2"] + MENU_SEARCH.wrapBorder : 0}
      >
        {empty ? <MenuEmpty text={searchProps.emptyText ?? "Nothing found"} material={material} /> : <MenuBoard rows={shownRows} material={material} />}
      </SpatialLayer>
      {/* The boards of the open sub-menus, beside their rows, the way the 2D content stands out of its own. */}
      {openSubs.map((subId) => {
        const sub = shownSubs.find((candidate) => candidate.id === subId);
        if (!sub) return null;
        return (
          <SpatialLayer
            key={subId}
            id={`spatial-menu-sub-${subId}${SUB_BOARD_SUFFIX}`}
            kind="menu"
            size={{ width, height: "auto" }}
            anchor={anchors.current.get(subId) ?? "view"}
            side="right"
            open
            onOpenChange={(next) => {
              if (next) return;
              setOpenSubs((chain) => {
                const at = chain.indexOf(subId);
                return at < 0 ? chain : chain.slice(0, at);
              });
            }}
            label={sub.label}
            material={material}
          >
            <MenuBoard rows={sub.rows} material={material} />
          </SpatialLayer>
        );
      })}
    </MenuBoardContext.Provider>
  );
}

export { SpatialDropdownMenu, SpatialMenuItem, SpatialMenuCheckboxItem, SpatialMenuRadioGroup, SpatialMenuRadioItem, SpatialMenuLabel, SpatialMenuSeparator, SpatialMenuSub, SpatialMenuSearch };
/** The board that lays a menu's rows out in its own window, exported for the select, which is the same board on the same rows (.gz-menu--select is .gz-menu) and writes no row of its own. */
export { MenuBoard };
```

npm: `import { SpatialDropdownMenu, SpatialMenuItem, SpatialMenuCheckboxItem, SpatialMenuRadioGroup, SpatialMenuRadioItem, SpatialMenuLabel, SpatialMenuSeparator, SpatialMenuSub, SpatialMenuSearch, MenuBoard } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialMenuVariant, SpatialMenuRowBox } from "@0xtrou/goozz-ui/spatial"`
