# Spatial Select

3D select, the `.gz-select` of the kit: a raised block on a 4px wall and the 3px outline band, its 18px chevron turned down at rest and up while open; it lifts 1px on hover and stands pressed in while its board is open. The board is the menu's, popping in under the trigger; a `SpatialSelectOption` is a menu checkbox row marked while its value is chosen. A single select closes when an option is chosen; a multiple one stays open. Under Liquid Glass the trigger is a clear capsule without a border.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-select/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-select`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSelect, SpatialSelectOption, SpatialMenuLabel, SpatialMenuSeparator } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.6, 2.6], fov: 38 }}>
    <SpatialSelect label="Crop" placeholder="Pick a crop…" position={[0, 0.6, 0]}>
      <SpatialMenuLabel label="Fields" />
      <SpatialSelectOption value="rice" label="Rice" />
      <SpatialSelectOption value="corn" label="Corn" />
    </SpatialSelect>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the trigger and of the board standing under it. The mirror reads the trigger as role="combobox" with aria-expanded, the board as a listbox (role="listbox") and each option as one of its options (role="option") that is chosen or not (aria-selected), as the 2D select reads them. |
| children | `ReactNode` | `required` | The options — SpatialSelectOption — and the groups of the 2D content: a SpatialMenuLabel naming each group and a SpatialMenuSeparator between them, as SelectGroup, SelectLabel and SelectSeparator stand in the 2D one. |
| value / defaultValue / onValueChange | `string \| readonly string[]` | `uncontrolled` | The chosen value, or the marked set of a multiple one; leave them out and the select keeps its own. |
| multiple | `boolean` | `false` | Mark more than one option: the board stays open while rows are marked and unmarked, and the trigger says the labels joined with ", ", in the order they were marked. The 2D kit's select is single only — this is the 3D one's own extension, on the menu's checkbox rows. |
| placeholder | `string` | `""` | What the trigger says while nothing is chosen (.gz-select[data-placeholder], in --gz-text-muted, its chevron with it). |
| open / defaultOpen / onOpenChange | `boolean, (open: boolean) => void` | `uncontrolled` | Opens and closes the board yourself; leave it out and the trigger, the options and the keyboard do. Escape and a press outside close it either way. |
| disabled | `boolean` | `false` | .gz-select:disabled: the resting block at 0.55 of its strength, its border dashed, nothing to press. |
| box / lift | `SpatialBox, number` | – | Where the trigger stands on a board (useSpatialFrame), in design px, and how far off the face it is. `width`, `height` and `position` are then not read. |
| width / height / position | `number, [number, number, number]` | `0.42, 0.18, [0, 0, 0]` | The trigger's size, in metres — the height of --gz-size-control-md by default — and where it stands. The board is as wide as it and never narrower than 180px. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the block on its wall, pressed in on the well while open. Liquid Glass: a clear capsule of the surface at --gz-glass-board on the sheen, --gz-radius-full and no border (glass.css); open, it sinks to its 1px wall and the rule's well is painted. |
| SpatialSelectOption props | `value, label, disabled, material` | – | What the option stands for, what it says, whether it can be chosen. Drawn by the menu package's own row: the check stamps into the chosen one, the highlight lifts it, and a disabled one keeps half its strength. |

The board is the kit's floating layer (`SpatialLayer`, kind `menu`, for `.gz-menu--select` is `.gz-menu`): its look, its place under the trigger, its pop in and its fade out are decided there from the rule, once, with the side offset the 2D content asks (SelectContent's `sideOffset` 6). It is as wide as this trigger and never narrower than the 180px of the rule — the 2D board takes `--radix-select-trigger-width` with the same floor. It scrolls when the rows go past it, with the scrollbar at the window's inner edge, outside the rule's padding.

The options are the menu package's rows, and the component writes no row of its own: a `SpatialSelectOption` is a `SpatialMenuCheckboxItem` marked while its value is chosen, laid out by the menu's own board (`MenuBoard`) as a `SpatialList` in the board's window. The groups of the 2D content are the menu's label and separator rows; the board reads as one list, and the arrows pass over what cannot be chosen.

The mirror reads the trigger, the board and its options as the 2D select reads them: the trigger role="combobox" with `aria-expanded` both ways (Radix Select's trigger writes no `aria-haspopup`: a combobox opens a listbox by its name), the board role="listbox", and each option role="option" with `aria-selected` while it is the chosen one. Radix writes `aria-selected` on the chosen option only while that one is highlighted; here every chosen option says it.

The typeahead is the menu's, on the mirror: a printable key moves the highlight to the next row whose name starts with what has been typed, forgotten a second after the last key. The 2D select's typeahead chooses the matched option at once; here it only moves the highlight, and Enter on the row chooses it.

A value too wide for the trigger shrinks in both directions alike, keeping its letterforms, where the 2D value span clips itself with an ellipsis (`.gz-select > span`). The 2D `SelectValue` can hold any node the app renders; this trigger says the option's label, and the labels joined with ", " of a multiple set.

Under Liquid Glass the open trigger keeps the rule's own `[data-state="open"]` box-shadow, as the cascade leaves it (glass.css rewrites only the resting capsule): the slab sinks to its 1px wall and the well is painted on the face. The 3px outline ring of the open shadow is carried in plastic by the outline band at the foot; under glass the band is the surface's frosted collar, so the ring is not outline there. The glass slab also glides on `--gz-motion-base`, where the rule writes `--gz-motion-fast` for the trigger's translate — the surface's own glass timing.

The board opens from the trigger by pointer and by the mirror's activation (Enter, Space, ArrowDown, or ArrowUp on the trigger, as Radix's select opens it). Each label of the board opens a group on the mirror: a `role="group"` named by the label, holding the options after it, as the 2D SelectGroup does. The options count in the set of the whole board (aria-posinset, aria-setsize), not the labels and separators. Not carried from the 2D component: Radix's value rendering (`SelectValue` with app-rendered content).

In detail: 3D select, the `.gz-select` of the kit with real depth: a raised block on a 4px wall of `--gz-surface-wall` and the 3px outline band, with the kit's 18px chevron at the right turned down at rest and up while open (the rule's own `rotate` transition on `--gz-motion-base`). It lifts 1px on hover, and while its board is open it stands pressed in — the well in place of the rim, on a 1px wall — exactly what `[data-state="open"]` writes. The board is the menu's (`.gz-menu--select` is `.gz-menu`): it pops in under the trigger with the 2D content's own side offset, as wide as the trigger and never narrower than the rule's 180px, and its rows are the menu package's, laid out by the menu's own board — a `SpatialSelectOption` is a menu checkbox row marked while its value is chosen (the 2D `SelectItem` is `.gz-menu__item` with the check in its `.gz-menu__indicator`), so the check stamps in (`gz-stamp`) as an option is chosen and the highlight lifts the row. The groups of the 2D content are its `SpatialMenuLabel` and `SpatialMenuSeparator` between the options. A single select closes when an option is chosen, as the 2D one does; a multiple one stays open while options are marked and unmarked.

### Example

```tsx
import * as React from "react";
import { LAYER_RULE, SpatialMenuLabel, SpatialMenuSeparator, SpatialSelect, SpatialSelectOption } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStageUnderTrigger } from "@/docs/spatial/stage-fit";
import { SPATIAL_METERS_PER_PX } from "@/spatial/units";

/** A trigger of the demo, 0.46 m wide: 123 design px. The two stand side by side, a --gz-space-6 apart. */
const TRIGGER = 123;
const GAP = 32;
/**
 * How tall the crop board is with its rows, each by its rule: two labels (29px), six rows (.gz-menu__item, 40px), a
 * separator (10px), the rule's padding and its 3px outline. It is never narrower than the rule's 180px.
 */
const BOARD = 2 * 29 + 6 * 40 + 10 + 4 + 6;
/**
 * The two triggers, the offset the layer keeps and the crop board under the first stand as one column, framed as
 * every board is: a board opens under its trigger, where the column was framed, clear of the desk.
 */
const STAGE = fitStageUnderTrigger({ width: 2 * TRIGGER + GAP, height: 48 }, { width: 180, height: BOARD }, LAYER_RULE.menu.offset);
/** Where each trigger's centre stands in the row, in metres at the row's own scale. */
const AT = ((TRIGGER + GAP) / 2) * SPATIAL_METERS_PER_PX;

export default function SpatialSelectDemo() {
  const [crop, setCrop] = React.useState("rice");
  const [toppings, setToppings] = React.useState<readonly string[]>(["eggs"]);
  const [log, setLog] = React.useState("");
  const say = (what: string) => setLog(what);
  const pickCrop = (value: string | readonly string[]) => {
    setCrop(value as string);
    say(`Crop: ${value}.`);
  };
  const pickToppings = (value: string | readonly string[]) => {
    const set = value as readonly string[];
    setToppings(set);
    say(set.length ? `Toppings: ${set.join(", ")}.` : "Toppings: none.");
  };

  return (
    <SpatialDemoFrame
      status={log || `Crop: ${crop}. Toppings: ${toppings.join(", ")}. Press a trigger, step with the arrows, or type to reach a row.`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={STAGE.orbit}
    >
      <GoozzConsole />
      {/* The crop select is open from the start, so the page shows the board before anyone presses the trigger:
          the groups of the 2D demo as the menu's label and separator rows, and the check stamped into the chosen one.
          The triggers stand at the head of the column at the stage's scale: a board takes the scale of its trigger. */}
      <group position={STAGE.trigger} scale={STAGE.scale}>
      <SpatialSelect id="demo-select-crop" label="Crop" placeholder="Pick a crop…" defaultValue="rice" onValueChange={pickCrop} defaultOpen position={[-AT, 0, 0]} width={0.46}>
        <SpatialMenuLabel label="Fields" />
        <SpatialSelectOption value="rice" label="Rice" />
        <SpatialSelectOption value="corn" label="Corn" />
        <SpatialSelectOption value="sweet-potato" label="Sweet potato" />
        <SpatialMenuSeparator />
        <SpatialMenuLabel label="Garden" />
        <SpatialSelectOption value="luffa" label="Luffa gourd" />
        <SpatialSelectOption value="spinach" label="Water spinach" />
        <SpatialSelectOption value="pumpkin" label="Pumpkin (level 9)" disabled />
      </SpatialSelect>
      {/* The multiple one stays open while rows are marked and unmarked; the trigger says the set joined with ", ". */}
      <SpatialSelect id="demo-select-toppings" label="Toppings" multiple placeholder="Pick toppings…" defaultValue={["eggs"]} onValueChange={pickToppings} position={[AT, 0, 0]} width={0.46}>
        <SpatialSelectOption value="eggs" label="Eggs" />
        <SpatialSelectOption value="mushrooms" label="Mushrooms" />
        <SpatialSelectOption value="cheese" label="Cheese" />
        <SpatialSelectOption value="chili" label="Chili" />
      </SpatialSelect>
      </group>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-select.tsx)

```tsx
// The kit's select (.gz-select in components.css, drawn in 2D by src/components/ui/select.tsx on Radix): a
// raised trigger that presses in while its board is open, and the menu board standing under it (.gz-menu--select
// is .gz-menu, so the board — its look, its place, its pop in and its fade out, its scrollbar and its rows — is
// SpatialLayer's and the menu package's, once, from the rule). The trigger is this component's own: a block on a
// 4px wall of --gz-surface-wall and the 3px outline band, the kit's chevron at the right turned down at rest and
// up while open (transition rotate on --gz-motion-base), pressed in on the well while the board is open. Its
// face is painted by select-paint.ts, from the rule's own tokens: the run of dome, rim and well .gz-select
// writes is no finish the surface's recipes carry.
//
// The options are the menu package's rows: a SpatialSelectOption is a SpatialMenuCheckboxItem marked while its
// value is chosen — the 2D SelectItem is .gz-menu__item with the check in its .gz-menu__indicator — and the
// groups of the 2D one are its SpatialMenuLabel and SpatialMenuSeparator between the options. The board lays the
// rows out with the menu's own board (MenuBoard), a SpatialList in the layer's own window. A single select closes
// when an option is chosen, as the 2D one does; a multiple one stays open, so more options can be marked.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { fitText } from "../layout";
import { SpatialGlyph } from "../glyph";
import { SpatialLayer } from "../layer";
import { useSpatialControl, useSpatialGroup } from "../input";
import { mirrorLayerDom } from "../mirror-state";
import { MenuBoard, SpatialMenuCheckboxItem, SpatialMenuLabel, SpatialMenuSeparator } from "./spatial-dropdown-menu";
import { SPATIAL_REST, type GoozzSpatialMaterial, type SpatialFeedback, type SpatialPose, type SpatialSurfaceState } from "../material";
import { paintSelectTriggerFace } from "../select-paint";
import { SELECT, SELECT_CLOSED, reduceSelectOpen, selectToggledValue, selectValueLabel, type SelectOptionRow, type SelectState } from "../select-state";
import { useSpatialValue } from "../state";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";
import { useOpenState } from "../use-open";

/** The value of a multiple select before anything is marked. */
const EMPTY_SET: readonly string[] = [];

/** The elements the board lays out: SpatialSelectOption options, SpatialMenuLabel and SpatialMenuSeparator rows. */
type SelectRowElement = React.ReactElement<any>;

export type SpatialSelectOptionProps = {
  /** What the option stands for in the select's value. */
  value: string;
  /** What the option says, and what the trigger says while this option is the chosen one. */
  label: string;
  disabled?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** Where the row stands. The board sets it. */
  box?: { x: number; y: number; width: number; height: number };
};

/**
 * One option of a SpatialSelect, drawn by the menu package's own row: a SpatialMenuCheckboxItem marked while
 * this value is chosen — the 2D SelectItem is .gz-menu__item with the check in its .gz-menu__indicator — so the
 * check stamps in (gz-stamp) as the option is chosen, the highlight lifts the row, and the keyboard and a screen
 * reader read it as an option of the board's listbox that is chosen or not (role="option", aria-selected), as
 * the 2D one is. It writes no row of its own.
 */
function SpatialSelectOption({ value, label, disabled = false, material, box, mirrorGroup }: SpatialSelectOptionProps & { mirrorGroup?: string }) {
  const select = React.useContext(SelectControlContext);
  return (
    <SpatialMenuCheckboxItem
      role="option"
      mirrorGroup={mirrorGroup}
      label={label}
      checked={select ? select.isSelected(value) : false}
      disabled={disabled}
      box={box}
      material={material}
      onCheckedChange={(marked) => select?.choose(value, marked)}
    />
  );
}

/** What the board tells its options: what is chosen, and what choosing does. */
type SelectControl = {
  /** Whether `value` is among the chosen ones. */
  isSelected: (value: string) => boolean;
  /** An option was pressed: `marked` says whether its row was marking it or unmarking it. */
  choose: (value: string, marked: boolean) => void;
};

const SelectControlContext = React.createContext<SelectControl | null>(null);

/**
 * The trigger's face, as .gz-select lays it out: the value at the left (padding 0 var(--gz-space-3) 0
 * var(--gz-space-4)), the 18px chevron at the right with the gap of var(--gz-space-2) between, both on the
 * middle of the line. A value too wide for what is left shrinks in both directions alike, keeping its
 * letterforms, where the 2D span clips itself with an ellipsis (.gz-select > span). The chevron is turned down
 * at rest and up while the board is open, on the rule's own transition (rotate var(--gz-motion-base)
 * var(--gz-motion-ease-bounce)) — a pose carries the turn the tween glides to.
 */
function TriggerFace({ display, placeholder, open, material }: { display: string; placeholder: boolean; open: boolean; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  // .gz-select svg: rotate 90deg at rest, -90deg while open; transition rotate var(--gz-motion-base) var(--gz-motion-ease-bounce).
  const turn = useSpatialTween(open ? SELECT.chevronOpenDeg : SELECT.chevronRestDeg, tokens.motion.base, tokens.motion.easeBounce);
  const pose = React.useRef<SpatialPose>({ ...SPATIAL_REST });
  useFrame(() => {
    pose.current.turn = turn.current;
  });
  if (!frame) return null;
  const padLeft = tokens.space["4"];
  const padRight = tokens.space["3"];
  const room = Math.max(0, frame.width - padLeft - padRight - SELECT.chevronSize - tokens.space["2"]);
  const text = measure(display, "label");
  const scale = fitText(text, { width: room, height: frame.height - 2 * tokens.border.thick });
  return (
    <>
      {/* .gz-select > span, in the ink the rule gives the trigger: --gz-text, or --gz-text-muted while it shows the placeholder. */}
      <SpatialText variant="label" tone={placeholder ? "muted" : "auto"} scale={scale} box={{ x: padLeft, y: frame.height / 2 }}>
        {display}
      </SpatialText>
      <SpatialGlyph glyph="chevron" size={SELECT.chevronSize} tone={placeholder ? "muted" : "auto"} pose={pose} at={{ x: frame.width - padRight - SELECT.chevronSize / 2, y: frame.height / 2 }} material={material} />
    </>
  );
}

export type SpatialSelectProps = {
  /** Stable control id for the mirror; automatic when omitted. */
  id?: string;
  /** The accessible name of the trigger, and of the board standing under it. */
  label: string;
  /** The chosen value; leave it out and the select keeps its own. A multiple select holds a list of them. */
  value?: string | readonly string[];
  defaultValue?: string | readonly string[];
  onValueChange?: (value: string | readonly string[]) => void;
  /** Mark more than one option; the board stays open while they are marked. One option at a time by default. */
  multiple?: boolean;
  /** What the trigger says while nothing is chosen (.gz-select[data-placeholder]). */
  placeholder?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /**
   * Where the trigger stands in the frame around it (useSpatialFrame), in design px, and how big it is there,
   * the way a button is placed on a board. `width`, `height` and `position` are then not read.
   */
  box?: { x: number; y: number; width: number; height: number };
  /** How far the trigger stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Width and height of the trigger, in metres. Default height: --gz-size-control-md (48 design px). */
  width?: number;
  height?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /**
   * What the board holds: the SpatialSelectOption options, and the groups of the 2D one — a SpatialMenuLabel
   * naming each group and a SpatialMenuSeparator between them, as SelectGroup, SelectLabel and SelectSeparator
   * stand in the 2D content.
   */
  children: React.ReactNode;
};

/**
 * 3D select, the .gz-select of the kit with real depth: a raised trigger that presses in on the well while
 * its board is open (the same recipe a pressed button wears), and the menu board popping in under it
 * (.gz-menu--select is .gz-menu), as wide as this trigger and never narrower than the rule's 180px. Choose an
 * option with the pointer or with Enter on its mirror row, step through them with the arrows, Home and End and
 * the typeahead, and leave with Escape or a press outside, as the 2D one does. A single select closes on its
 * choice; a multiple one stays open while options are marked and unchecked.
 */
function SpatialSelect({
  id,
  label,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  placeholder,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  box,
  lift = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width = 0.42,
  height = 0.18,
  material,
  children,
}: SpatialSelectProps) {
  const controlId = id ?? `spatial-select-${React.useId()}`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;

  // ---- the value, and what the trigger says

  const [current, setCurrent] = useSpatialValue<string | readonly string[]>(value, defaultValue ?? (multiple ? EMPTY_SET : ""), onValueChange);
  // The groups of the 2D one: a label names the options after it, up to the next label or separator (SelectGroup,
  // SelectLabel). Each group is a group of the DOM mirror, named by its label, and holds its options there.
  const rows = React.useMemo(() => {
    const rows: SelectRowElement[] = [];
    const options: SelectOptionRow[] = [];
    const groups: { id: string; label: string }[] = [];
    let group: string | undefined;
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === SpatialSelectOption) {
        const props = child.props as SpatialSelectOptionProps;
        rows.push(group ? React.cloneElement(child as React.ReactElement<any>, { mirrorGroup: group }) : child);
        options.push({ value: props.value, label: props.label });
      } else if (child.type === SpatialMenuLabel) {
        group = `${controlId}-group-${groups.length}`;
        groups.push({ id: group, label: (child.props as { label?: string }).label ?? "" });
        rows.push(child);
      } else if (child.type === SpatialMenuSeparator) {
        group = undefined;
        rows.push(child);
      }
    });
    return { rows, options, groups };
  }, [children, controlId]);
  const display = selectValueLabel(rows.options, current, placeholder);

  // ---- when the board opens (select-state.ts)

  const [wanted, setWanted] = useOpenState<SelectState>(controlledOpen, defaultOpen ? { open: true } : SELECT_CLOSED, onOpenChange);
  const open = controlledOpen ?? wanted.open;

  const control = React.useMemo<SelectControl>(() => {
    const set = multiple ? (Array.isArray(current) ? current : EMPTY_SET) : EMPTY_SET;
    return {
      isSelected: (picked) => (multiple ? set.includes(picked) : current === picked),
      choose: (picked, marked) => {
        setCurrent(multiple ? selectToggledValue(set, picked, marked) : picked);
        // A single select closes after its choice; a multiple one stays open (select-state.ts).
        setWanted((now) => reduceSelectOpen(now, { type: "commit", multiple }));
      },
    };
  }, [multiple, current, setCurrent]);

  // ---- the trigger: a raised block that presses in while the board is open

  const anchor = React.useRef<THREE.Group>(null);
  const boardId = `select-${React.useId()}`;
  const { state, pointerHandlers } = useSpatialControl({
    id: controlId,
    label,
    disabled,
    role: "combobox",
    expanded: open,
    controls: open ? mirrorLayerDom(boardId) : undefined,
    onPress: () => setWanted((now) => reduceSelectOpen(now, { type: "trigger" })),
  });

  // .gz-select[data-placeholder]: the muted ink stands while nothing is chosen — no value yet, or one that is
  // none of the options' — and a multiple set that is empty.
  const placeholderShown = typeof current === "string" ? !rows.options.some((row) => row.value === current) : current.length === 0;

  const placed = useSpatialPlacement(box, lift, position, px(1));
  const at = placed.at;
  // `width` and `height` are metres, as a button's are: turning them from design px here made a trigger 0.46 m wide
  // a speck 1.7 mm across, with a board that had nothing to stand under.
  const size: [number, number] = placed.size ?? [width, height];
  // The trigger's own size, in design px: what its face paints on, and what the board is as wide as.
  const faceWidth = size[0] / px(1);
  const faceHeight = size[1] / px(1);

  // .gz-select: raised on a 4px wall; :hover lifts 1px more; [data-state="open"] presses in on a 1px wall — and
  // a disabled one keeps the resting block (the rule dims it and dashes its border, nothing else).
  const pressed = !disabled && open;
  const hovered = !disabled && !open && state.phase === "hovered";
  const surfaceState: SpatialSurfaceState = pressed ? "pressed" : hovered ? "hover" : "rest";
  const drop = pressed ? SELECT.openDrop : hovered ? SELECT.restDrop + SELECT.hoverRise : SELECT.restDrop;
  // The rule never filters the trigger or squashes it: only its translate changes, and its box-shadow with it.
  const feedback = React.useMemo<SpatialFeedback>(() => ({ brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: drop }), [drop]);
  const facePaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintSelectTriggerFace(ctx, k, {
        width: faceWidth,
        height: faceHeight,
        radius: glass ? tokens.radius.full : tokens.radius.md,
        border: tokens.border.thick,
        // glass.css .gz-select: border-width 0 and its own clear face: the plastic face and the outline are not painted over it.
        face: glass ? null : colors.surface,
        dome: glass ? null : tokens.shadow.plastic,
        light: glass ? null : tokens.shadow.rim,
        well: tokens.shadow.well,
        wall: glass ? null : colors.outline,
        open,
        dashed: disabled,
      });
    },
    [faceWidth, faceHeight, glass, tokens.radius.full, tokens.border.thick, colors.surface, tokens.shadow.plastic, tokens.shadow.rim, tokens.shadow.well, colors.outline, open, disabled],
  );

  return (
    <SelectControlContext.Provider value={control}>
      <SpatialSurface
        ref={anchor}
        size={size}
        tone="surface"
        state={surfaceState}
        material={material}
        // Under Liquid Glass the trigger is the surface's clear capsule (glass.css: the surface at
        // --gz-glass-board on the sheen, --gz-radius-full, border-width 0); in plastic the face is the rule's
        // own run of dome, light and well, painted once by select-paint.ts.
        finish={glass ? "plastic" : "none"}
        relief="raised"
        radius={glass ? tokens.radius.full : tokens.radius.md}
        border={tokens.border.thick}
        wall={colors.surfaceWall}
        depth={drop}
        feedback={feedback}
        instantPress={false}
        animate
        opacity={disabled ? SELECT.disabledOpacity : undefined}
        focus={state.focused && !disabled}
        paint={facePaint}
        handlers={pointerHandlers}
        position={at}
        rotation={rotation}
        scale={scale}
        name={controlId}
      >
        <TriggerFace display={display} placeholder={placeholderShown} open={open} material={material} />
      </SpatialSurface>
      {/* The board: the menu's, kind menu (.gz-menu--select is .gz-menu), standing under the trigger with the
          side offset the 2D content asks (SelectContent sideOffset 6). It is as wide as the trigger and never
          narrower than the 180px of .gz-menu--select, and as tall as its rows, no taller than the view. To a
          screen reader it is what the 2D content is, a listbox (role="listbox"), not a menu. */}
      <SpatialLayer
        kind="menu"
        id={boardId}
        role="listbox"
        size={{ width: Math.max(faceWidth, SELECT.listMinWidth), height: "auto" }}
        anchor={anchor}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        sideOffset={6}
        label={label}
        material={material}
      >
        {rows.groups.map((group) => (
          <SelectGroupNode key={group.id} id={group.id} label={group.label} />
        ))}
        <MenuBoard rows={rows.rows} material={material} />
      </SpatialLayer>
    </SelectControlContext.Provider>
  );
}

/** A group of the select's board on the DOM mirror: role group, named by its label (the 2D label row is no option). Draws nothing. */
function SelectGroupNode({ id, label }: { id: string; label: string }) {
  useSpatialGroup(id, label, "group");
  return null;
}

export { SpatialSelect, SpatialSelectOption };
```

npm: `import { SpatialSelect, SpatialSelectOption } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
