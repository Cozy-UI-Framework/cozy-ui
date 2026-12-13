var e=`// The kit's select (.gz-select in components.css, drawn in 2D by src/components/ui/select.tsx on Radix): a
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
  /** Whether \`value\` is among the chosen ones. */
  isSelected: (value: string) => boolean;
  /** An option was pressed: \`marked\` says whether its row was marking it or unmarking it. */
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
   * the way a button is placed on a board. \`width\`, \`height\` and \`position\` are then not read.
   */
  box?: { x: number; y: number; width: number; height: number };
  /** How far the trigger stands off the face it is on, in design px, when \`box\` places it. */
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
  const controlId = id ?? \`spatial-select-\${React.useId()}\`;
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
        group = \`\${controlId}-group-\${groups.length}\`;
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
  const boardId = \`select-\${React.useId()}\`;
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
  // \`width\` and \`height\` are metres, as a button's are: turning them from design px here made a trigger 0.46 m wide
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
`;export{e as default};