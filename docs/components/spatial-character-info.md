# Spatial Character Info

3D character sheet, the `.gz-character` of the kit with real depth: the shared game board with the portrait on its radial stage, the level chip, the name and title with the rarity chip, the xp bar, the stat bars, the status chips, the description, the grid of attribute tiles with the +/- of the gear, the grid of equipment slots, each the `.gz-slot` tile, and the app's actions under the sheet, each the kit's own small button. `full` is the 460px sheet; `compact` the 300px one of portrait, name, title, xp and bars. Under Liquid Glass it is the glass board the rule makes of it.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-character-info/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-character-info`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCharacterInfo } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.15, 0.85, 3.4], fov: 38 }}>
    <SpatialCharacterInfo
      character={{
        name: "Mai",
        portrait: <CatFaceIcon />,
        rarity: "rare",
        title: "Rice farmer",
        level: 12,
        xp: { value: 640, max: 1000 },
        bars: [{ id: "hp", label: "Health", value: 82, max: 100, tone: "success" }],
        status: [{ id: "fed", label: "Well fed", tone: "success" }],
        attributes: [{ id: "str", label: "Strength", value: "12", bonus: 2 }],
        equipment: [{ id: "head", label: "Head", item: { name: "Straw hat", icon: <StrawHatIcon />, rarity: "uncommon" } }],
      }}
      selectedEquipment="head"
      onEquipmentSelect={(slot) => open(slot)}
      actions={[{ id: "visit", label: "Visit farm", variant: "reward", onPress: visit }]}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| character | `SpatialCharacter` | `required` | The sheet's content, as the 2D component reads it off its Character: name, portrait (one <svg>) or portraitImage (a URL, at 84% of the stage), rarity, title, level, xp, bars, status, description, attributes and equipment. The React nodes of the 2D Character are DOM, so labels, values and titles are strings here; a stat's icon, a bar's icon and a portrait are one <svg> or a URL. |
| variant | `"full" \| "compact"` | `"full"` | full is the 460px sheet; compact the 300px one of portrait, name, title, xp and bars (--gz-space-3 of padding, --gz-space-2 of gap, a 64px portrait) — no status, description, attributes or equipment, as the 2D compact renders none. |
| rarities | `Record<string, RarityConfig>` | `game-core's five` | What each rarity is called and what colour it is; --rarity and --edge are set to it, and the portrait's ring, the chips and the slots read their rules through them. |
| slotSize | `number` | `56` | The equipment tile size in px (--slot), as the 2D slotSize is. The tiles share the grid's columns, never smaller than --slot + 8px. |
| selectedEquipment | `string \| null` | `null` | The slot whose tile wears .gz-slot[data-selected]'s ring — 3px of --gz-reward at 55% round the outside of the border. |
| onEquipmentSelect | `(slot) => void` | – | Pressing a slot — pointer, touch, controller ray or the mirror — hands the slot back, as the 2D onEquipmentSelect does. |
| actions | `SpatialCharacterAction[]` | `[]` | The app's actions under the sheet, as the 2D component's actions: each the kit's own small button (.gz-button--sm) by the words of its label and the Button variant it asks for — default is the primary, and ghost falls back to the outline — laid out in .gz-character__actions' row, which wraps as the 2D one does. |
| width | `number` | `the variant's own` | Width in design px: 460 for full, 300 for compact — the max-widths their rules lay out with. The height is always the content's own. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the glass board the rule makes of it, the portrait's ring pulled to white over the rim and the float, the slots over the clear fill, the attribute tiles at half their sunken tone. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

The board is the shared game board's rule composed once (components.css, the rule `.gz-inventory, .gz-character, .gz-gallery` shares): the surface fading top → 40% → bottom painted from the rule's own words, the `inset 0 3px 0` light the first entry of its box-shadow, `--gz-space-4` of padding and `--gz-space-3` of gap (space-3 and space-2 on compact), a --gz-border-thick outline in --gz-radius-lg; the drop is the wall the raised block stands on at --gz-depth-lift, in the board's own --gz-surface-wall, on the outline band. The rule's blurred contact shadow is the shadow the scene's directional light casts for real, as on every raised piece.

The bars are the kit's own progress bars (SpatialProgress at its sm size — the 14px, thin-bordered, full-rounded sunken track its own rule writes, which `.gz-statbar__track` stands at too), with `.gz-statbar`'s head laid around them: the 18px icon, a 6px gap, the label in --gz-text at the left, the value in --gz-text-muted at the right, 4px of gap to the track, `--gz-space-2` between the bars. The fill's tones are the ones spatialAccent names — success, info, reward, primary, danger — which is `ProgressTone`'s own set now that info has joined it. Not carried: a tone given as a CSS colour of the app's own, and the gloss layer of `.gz-statbar__fill` (a fill of `.gz-progress` wears its own rule's stripes when full or pending), and the width transition of the 2D fill (the 3D fill slides on its transform).

The status chips are the kit's own badges (SpatialBadge) on the board, sized by badge-state's own arithmetic so the row the layout makes is the row the badges draw; the tone of a chip is the badge variant of the same name. The rarity chip in the title line is `.gz-rarity`, kept to its rule as the item card's is.

An equipment slot is the 2D `.gz-slot` tile composed: the radial wash of the rarity over the sunken face (or the rule's stripes on a locked tile), the well of --gz-shadow-well inside the rarity-tinted edge (pulled to white over the clear fill under glass, at calc(--gz-radius-md + 4px)), the icon at 72% of the tile, the stack count in white over the rule's own stroke at right 4px bottom 2px, the corner chip in the outline, the meter strip filled to --meter in --gz-success, and on a chosen tile the 3px ring of --gz-reward at 55%. Each slot is a button on the mirror named as the 2D aria-label is ("Head: Straw hat"), and presses hand the slot back, as the 2D onClick does.

The level chip stands right -10px bottom -10px of the portrait, as the 2D absolute places it — it may lie over what comes below, as the 2D chip does. It is the dome of the kit over --gz-reward (the rule's `var(--gz-shadow-plastic), var(--gz-reward)`) in a thin outline, its level in --gz-reward-text, 2px of outline under it.

On the mirror the sheet is a named board (kind "panel", the character's name), each bar a progressbar with its value and range (the 2D track's role="meter"), and each equipment slot a button.

Not carried yet: the `ItemTooltip` on the equipment (the compact item card a hover opens beside a slot — it comes with the item card's own tooltip piece); the `actions` row (the 2D one is a React node of the app's own buttons, which a WebGL face cannot draw from nodes); `renderPortrait` and `children` (React nodes); the `placeholder` of an empty slot (the 2D one draws the app's icon at opacity 0.3, which a 3D tile has no way to fade — the locked tile keeps the rule's stripes and its muted ink); the lock's own `<svg>` of the 2D ItemSlot (the kit has no glyph of it; a locked tile paints the rule's stripes in the muted ink); `hideSingleQuantity` (the count shows from two up, as the 2D default does); a bar tone given as a CSS colour of the app's own; the gloss layer and the width transition of `.gz-statbar__fill`; `font-variant-numeric: tabular-nums` (a canvas cannot set it); the 2D board's `max-width` shrinking with a narrow container (the width is the sheet's own); the blurred contact shadow of the board's box-shadow; the hover lift and scale of `.gz-slot` (the 3D tile presses in place, as a button of the kit does).

In detail: 3D character sheet, the `.gz-character` of the kit with real depth: the shared game board — the surface fading from top through 40% to the bottom inside its 3px outline, the 3px light along its top edge, the block standing on its own wall and outline ring — with the portrait on the radial stage of `--gz-surface-top` and `--gz-page-sky` behind the rarity-tinted ring, the level chip of `--gz-reward` standing out of the portrait's corner, the name on the rule's own 1.15 line, the title line with the rarity chip, the xp bar, the bars of the sheet — the kit's own progress bars in the tones `.gz-statbar`'s `--fill` names, the head of label and value around them — the status chips, which are the kit's own badges, the description, the grid of attribute tiles with the +/- of the gear after each value, and the grid of equipment slots, each the `.gz-slot` tile — the radial wash of the rarity over the sunken face, the well, the rarity-tinted edge, the stack count over its stroke, the corner mark, the meter strip — a button on the mirror, chosen in the 3px ring of `--gz-reward`. full is the 460px sheet; compact is the 300px sheet of portrait, name, title, xp and bars. Under Liquid Glass it is the glass board the rule makes of it, the tiles lying at half their sunken tone over the glass.

### Example

```tsx
import * as React from "react";
import { SpatialCharacterInfo, useGoozzSpatialTheme, type SpatialCharacterAction } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { MeasuredBoard, MEASURED_STAND } from "@/docs/spatial/stage-measure";
import { Grain, Pumpkin } from "@/docs/art";
import { CatFace, DuckFace, StrawHat, Hoe } from "@/docs/art/game";

/** The sheet of the 2D demo: Mai, the rice farmer south of the bridge. */
const MAI = {
  name: "Mai",
  portrait: <CatFace />,
  rarity: "rare",
  title: "Rice farmer",
  level: 12,
  xp: { value: 640, max: 1000 },
  bars: [
    { id: "hp", label: "Health", value: 82, max: 100, tone: "success" as const },
    { id: "energy", label: "Energy", value: 35, max: 60, tone: "info" as const },
    { id: "mood", label: "Mood", value: 9, max: 10, tone: "reward" as const, valueText: "Cheerful" },
  ],
  status: [
    { id: "fed", label: "Well fed", tone: "success" as const },
    { id: "rain", label: "Rain soon", tone: "info" as const },
    { id: "chief", label: "Village chief", tone: "primary" as const },
  ],
  description: "Runs the paddies south of the bamboo bridge. Up before the rooster, asleep before the owl.",
  attributes: [
    { id: "str", label: "Strength", value: "12", icon: <Grain />, bonus: 2 },
    { id: "dex", label: "Craft", value: "9", icon: <Pumpkin /> },
    { id: "cha", label: "Charm", value: "14", bonus: 3 },
    { id: "luck", label: "Luck", value: "7" },
  ],
  equipment: [
    { id: "head", label: "Head", item: { name: "Straw hat", icon: <StrawHat />, rarity: "uncommon", corner: "E" } },
    { id: "tool", label: "Tool", item: { name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", meter: 0.85 } },
    { id: "back", label: "Back", locked: true },
  ],
};

/** The compact sheet of the demo: a villager of the HUD, portrait, name, level and bars. */
const BINH = {
  name: "Bình",
  portrait: <DuckFace />,
  rarity: "common",
  title: "Fisher",
  level: 4,
  xp: { value: 120, max: 400 },
  bars: [{ id: "hp", label: "Health", value: 55, max: 80, tone: "success" as const }],
};

/** The row the two sheets make, at its tallest: Mai's 460px sheet, the row's gap, Bình's 300px one. The camera is set for it; the sheets take the rule's own place and scale for what they draw. */
const ROW = { width: 460 + 24 + 300, height: 600 };
/**
 * Where the camera stands: 2.2 m in front of the sheets, as far back as the rule goes. Mai's sheet is a tall
 * board — a 460px sheet over its portrait, bars, tiles and actions — and Bình's compact one stands beside it: the
 * row is framed there, a little shrunk. (The demo was hand-placed at 3.4 m, and Mai's sheet was cut at its left.)
 */
const CAMERA = { distance: 2.2 };
const FRAME = fitStage(ROW.width, ROW.height, { centre: MEASURED_STAND, distance: CAMERA.distance });

export default function SpatialCharacterInfoDemo() {
  const [picked, setPicked] = React.useState<string | null>("head");
  const [log, setLog] = React.useState("Press an equipment slot of Mai's sheet.");
  const { tokens } = useGoozzSpatialTheme();
  const pick = (slot: { id: string; label: string }) => {
    setPicked(slot.id);
    setLog(`${slot.label} picked.`);
  };
  // The 2D demo's actions, under the sheet: each the kit's own small button.
  const actions: SpatialCharacterAction[] = [
    { id: "visit", label: "Visit farm", variant: "reward", onPress: () => setLog("Off to Mai's farm.") },
    { id: "gift", label: "Send gift", variant: "secondary", onPress: () => setLog("A gift sent to Mai.") },
  ];
  return (
    <SpatialDemoFrame status={log} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      {/* The two sheets stand in a row by the stage rule, for what they draw. Mai's is the sheet of the 2D demo:
          its slots pressable, the chosen one in the ring of --gz-reward, and the demo's two actions under it. Bình's
          is the compact sheet of the HUD — portrait, name, level, xp and the bars, no status, description,
          attributes or equipment, as the 2D compact renders none. */}
      <MeasuredBoard distance={CAMERA.distance} gap={tokens.space["6"]}>
        <SpatialCharacterInfo id="demo-mai" character={MAI} selectedEquipment={picked} onEquipmentSelect={pick} actions={actions} />
        <SpatialCharacterInfo id="demo-binh" variant="compact" character={BINH} />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-character-info.tsx)

```tsx
// The kit's character sheet with real depth (.gz-character in components.css, its Liquid Glass half in
// glass.css, drawn in 2D by src/components/ui/character-info.tsx on game-core.tsx and item-info.tsx): the
// shared game board — the surface fading from top through 40% to the bottom, the light along its top edge,
// the block's wall and outline ring under it — with the portrait on its rarity-tinted radial stage, the
// level chip standing out of the portrait's corner, the name, the title line with the rarity chip, the xp
// and the bars of the sheet (the kit's own progress bars, filled in .gz-statbar's tones), the status chips
// (the kit's own badges), the description, the grid of attribute tiles with the +/- of the gear, and the
// grid of equipment slots — each the 2D .gz-slot tile, a button on the mirror, chosen in the ring of
// --gz-reward. Every number and colour is read once from the rule in character-state.ts; the numbers the
// bars and the status chips lay out with come from progress-state and badge-state. The sheet grows with its
// content as the 2D one does.
import * as React from "react";
import type { RarityConfig } from "@/components/ui/game-core";
import { cssColorText, cssInsetShadows, withVars, type CssRead } from "../css";
import { SpatialCast } from "../cast";
import { paintBackground, paintGradient } from "../gradient";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import {
  CHARACTER,
  CHARACTER_ATTR_GLASS,
  CHARACTER_BONUS,
  CHARACTER_BOARD,
  CHARACTER_GLASS,
  CHARACTER_LEVEL,
  CHARACTER_PORTRAIT,
  CHARACTER_PORTRAIT_GLASS,
  CHARACTER_SLOT,
  CHARACTER_SLOT_GLASS,
  GLASS_FLOAT,
  LINE,
  XP_BAR,
  characterBonus,
  characterMetrics,
  layoutCharacter,
  type CharacterBarTone,
  type CharacterVariant,
} from "../character-state";
import { BUTTON } from "../button-state";
import { ITEMINFO_ACTION_VARIANT, rarityColour, rarityLabel } from "../item-info-state";
import { useOptionalSpatialContext, useSpatialControl } from "../input";
import type { GoozzSpatialMaterial } from "../material";
import { drawRoundedRect, measureTextBlock, paintTextBlock } from "../paint";
import { SpatialPaint } from "../paint-plane";
import { paintInsetShadows } from "../shadows";
import { SPATIAL_PLANE_GAP, SpatialOrderContext, SpatialSurface, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialMaterialContext, useGoozzSpatialTheme } from "../theme";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialBadge } from "./spatial-badge";
import { SpatialButton, type SpatialButtonVariant } from "./spatial-button";
import { SpatialProgress } from "./spatial-progress";

/** One bar of the sheet, as the 2D component's CharacterBar: its label and value text as strings. */
export type SpatialCharacterBar = {
  id: string;
  label: string;
  value: number;
  max: number;
  /** The tone .gz-statbar's --fill names; the success by default. A CSS colour of the app's own is not carried. */
  tone?: CharacterBarTone;
  /** The value line's own words; "value / max" by default, as the 2D StatBar writes it. */
  valueText?: string;
  /** An icon before the label that renders one <svg> (the 2D statbar's 18px one). */
  icon?: React.ReactNode;
};

/** One status chip, as the 2D component's CharacterStatus: its tone a variant of the kit's own badge. */
export type SpatialCharacterStatus = {
  id: string;
  label: string;
  tone?: "default" | "primary" | "secondary" | "success" | "info" | "accent" | "destructive";
};

/** One attribute tile, as the 2D component's CharacterAttribute, its label and value already strings. */
export type SpatialCharacterAttribute = {
  id: string;
  label: string;
  value: string;
  /** An icon before the label that renders one <svg> (the 2D tile's 16px one). */
  icon?: React.ReactNode;
  /** The +/- a piece of gear gives, in --gz-danger-ink, or in --gz-success when positive. */
  bonus?: number;
};

/** The item a slot holds, as the 2D ItemSlot reads it off its GameItem. */
export type SpatialCharacterSlotItem = {
  name: string;
  icon?: React.ReactNode;
  iconImage?: string;
  rarity?: string;
  quantity?: number;
  /** The strip at the bottom of the tile, 0–1 (.gz-slot__meter, filled in --gz-success). */
  meter?: number;
  /** The mark in the tile's top-left corner (.gz-slot__corner, e.g. "E"). */
  corner?: string;
  locked?: boolean;
};

/** One equipment cell, as the 2D component's EquipmentSlot. */
export type SpatialCharacterEquipment = {
  id: string;
  label: string;
  item?: SpatialCharacterSlotItem | null;
  locked?: boolean;
};

/** The character the sheet shows, as the 2D component reads it off its Character. */
export type SpatialCharacter = {
  name: string;
  /** A portrait that renders one <svg>, as the 2D GameIcon takes a node. */
  portrait?: React.ReactNode;
  /** The portrait as an image URL, as the 2D GameIcon takes a string (contain, at 84% of the stage). */
  portraitImage?: string;
  rarity?: string;
  title?: string;
  level?: number;
  /** The xp bar of the id block: a StatBar labelled XP, filled in the reward tone. */
  xp?: { value: number; max: number };
  bars?: SpatialCharacterBar[];
  status?: SpatialCharacterStatus[];
  description?: string;
  attributes?: SpatialCharacterAttribute[];
  equipment?: SpatialCharacterEquipment[];
};

export type SpatialCharacterInfoProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. Bars and slots take `${id}-${…}`. */
  id?: string;
  character: SpatialCharacter;
  /** full (460px, everything) or compact (300px: portrait, name, title, xp and bars). */
  variant?: CharacterVariant;
  /** What each rarity is called and what colour it is; the five defaults of game-core when not given. */
  rarities?: Record<string, RarityConfig>;
  /** The equipment tile size in px (--slot), as the 2D slotSize defaults to 56. */
  slotSize?: number;
  /** The slot whose tile wears the ring of --gz-reward (the 2D selectedEquipment). */
  selectedEquipment?: string | null;
  /** Pressing an equipment slot hands the slot back, as the 2D onEquipmentSelect does. */
  onEquipmentSelect?: (slot: SpatialCharacterEquipment) => void;
  /**
   * The app's actions under the sheet (the 2D component's `actions`): each the kit's own small button, laid out
   * in a row that wraps as .gz-character__actions does. None by default, as a sheet without them shows none.
   */
  actions?: SpatialCharacterAction[];
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Width in design px. full takes 460 and compact 300 — the max-widths their rules lay out with. */
  width?: number;
};

/**
 * One action of the sheet (.gz-character__actions), as the 2D demo's are: the kit's own small button, by the
 * words of its label and the Button variant the 2D one has. ghost, which the 3D kit has none of, is an outline one.
 */
export type SpatialCharacterAction = {
  id: string;
  label: string;
  variant?: keyof typeof ITEMINFO_ACTION_VARIANT;
  disabled?: boolean;
  onPress?: () => void;
};

/** What the top row, the bars, the status, the description, the attributes, the equipment and the actions stand on. */
type SheetFaceProps = {
  layout: ReturnType<typeof layoutCharacter>;
  character: SpatialCharacter;
  /** The theme's reader, with --rarity and --edge set to the character's own colour when there is one. */
  reads: CssRead;
  glass: boolean;
  controlId: string;
  rarityLabelText?: string;
  selectedEquipment?: string | null;
  onEquipmentSelect?: (slot: SpatialCharacterEquipment) => void;
  /** The app's actions, each at the box its row laid out for it, and the id of the button it is on the mirror. */
  actions: { action: SpatialCharacterAction; box: ReturnType<typeof layoutCharacter>["actions"][number]; id: string; variant: SpatialButtonVariant }[];
};

/**
 * Where the level chip's planes stand, in metres over the sheet's content plane: the chip itself over the
 * portrait's face (a gap above it) and its art (two), and its label over the chip's own face (a gap above that).
 */
const LEVEL_Z = { over: 3 * SPATIAL_PLANE_GAP, label: 2 * SPATIAL_PLANE_GAP };
/**
 * Where the chip's planes come in the order of the face, in steps above the sheet's own: after the portrait's
 * face (two) and its art (four), so the chip's drop falls on the portrait, the chip over it and the label over
 * the chip, as 2D paints an absolute child over its parent — whatever way the camera looks, since three.js
 * draws the transparent pass by each mesh's origin and not by what overlaps.
 */
const LEVEL_ORDER = { over: 4, label: 3 };

/** The sm type of the sheet: .gz-character's font-size (sm) on the kit's own line, what variant "small" resolves to. */
function sheetStyle(tokens: { font: { sizeSm: number; weightRegular: number; lineHeight: number } }) {
  return { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight };
}

/** The xs type of the sheet: the equip labels' and the bonus's own. */
function tinyStyle(tokens: { font: { sizeXs: number; weightRegular: number; lineHeight: number } }) {
  return { size: tokens.font.sizeXs, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight };
}

/** One equipment slot of the sheet: the 2D .gz-slot tile — a button on the mirror — in its cell. */
function EquipTile({
  box,
  label,
  item,
  locked,
  selected,
  reads,
  glass,
  tokens,
  controlId,
  onPress,
}: {
  box: SpatialBox;
  label: string;
  item?: SpatialCharacterSlotItem | null;
  locked: boolean;
  selected: boolean;
  reads: CssRead;
  glass: boolean;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  controlId: string;
  onPress: () => void;
}) {
  const frame = useSpatialFrame();
  const { px, read } = useGoozzSpatialTheme();
  const inkOf = (words: string): string => {
    const ink = cssColorText(words, reads);
    if (!ink) throw new Error(`Goozz Spatial: "${words}" cannot be read as a colour of the character sheet`);
    return ink;
  };
  const { state, pointerHandlers } = useSpatialControl({
    id: controlId,
    label: `${label}: ${item ? item.name : "empty"}`,
    onPress,
  });
  if (!frame) return null;
  const side = box.width;
  const radius = glass ? tokens.radius.md + CHARACTER_SLOT_GLASS.radiusExtra : tokens.radius.md;
  const look = glass ? CHARACTER_SLOT_GLASS : CHARACTER_SLOT;
  const meter = item?.meter != null ? Math.max(0, Math.min(1, item.meter)) : null;
  const qty = item?.quantity != null && item.quantity > 1 ? `${item.quantity}` : null;
  const qtyBlock = qty ? measureTextBlock(qty, sheetStyle(tokens), tokens.font.family) : null;
  const corner = item?.corner;
  const cornerBlock = corner ? measureTextBlock(corner, tinyStyle(tokens), tokens.font.family) : null;
  const rim = glass ? cssInsetShadows("var(--gz-glass-rim)", read) : null;
  if (glass && !rim) throw new Error(`Goozz Spatial: "var(--gz-glass-rim)" cannot be read as the rim of a slot tile`);

  return (
    <group position={frame.place(box)}>
      <SpatialSurface
        size={[side * px(1), side * px(1)]}
        finish="none"
        relief="flat"
        radius={radius}
        border={0}
        band={0}
        animate={false}
        handlers={pointerHandlers}
        focus={state.focused}
        name={controlId}
        userData={{ spatialLabel: `${label}: ${item ? item.name : "empty"}` }}
        paint={(ctx, k) => {
          const wide = side * k;
          // The wash of the rule over the sunken face (or, on a locked tile, its stripes), clipped to the tile.
          ctx.save();
          drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
          ctx.clip();
          paintBackground(ctx, locked ? CHARACTER_SLOT.lockedBackground : look.background, reads, { x: 0, y: 0, w: wide, h: wide }, k);
          ctx.restore();
          if (!glass) {
            const well = cssInsetShadows(look.boxShadow, read);
            if (!well) throw new Error(`Goozz Spatial: "${String(look.boxShadow)}" cannot be read as the well of a slot tile`);
            ctx.save();
            drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
            ctx.clip();
            paintInsetShadows(ctx, well, { x: 0, y: 0, w: wide, h: wide }, k, radius * k);
            ctx.restore();
          } else if (rim) {
            ctx.save();
            drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
            ctx.clip();
            paintInsetShadows(ctx, rim, { x: 0, y: 0, w: wide, h: wide }, k, radius * k);
            ctx.restore();
          }
          // The rarity-tinted edge (--gz-border-thick), dashed nowhere: the 2D locked cursor is a DOM style.
          const line = tokens.border.thick * k;
          ctx.lineWidth = line;
          ctx.strokeStyle = inkOf(look.border);
          drawRoundedRect(ctx, line / 2, line / 2, wide - line, wide - line, radius * k - line / 2);
          ctx.stroke();
          if (selected) {
            // .gz-slot[data-selected]: the 3px ring of --gz-reward at 55% round the outside of the border.
            ctx.lineWidth = 3 * k;
            ctx.strokeStyle = inkOf("color-mix(in srgb, var(--gz-reward) 55%, transparent)");
            drawRoundedRect(ctx, 1.5 * k, 1.5 * k, wide - 3 * k, wide - 3 * k, (radius - 1.5) * k);
            ctx.stroke();
          }
          if (meter != null) {
            // .gz-slot__meter: the 4px strip inset 5px of the sides and 4px of the foot, filled to --meter.
            const trackX = CHARACTER.meterInsetX * k;
            const trackY = (side - CHARACTER.meterBottom - CHARACTER.meterHeight) * k;
            const trackW = (side - 2 * CHARACTER.meterInsetX) * k;
            drawRoundedRect(ctx, trackX, trackY, trackW, CHARACTER.meterHeight * k, (CHARACTER.meterHeight * k) / 2);
            ctx.fillStyle = inkOf(CHARACTER_SLOT.meterTrack);
            ctx.fill();
            drawRoundedRect(ctx, trackX, trackY, trackW * meter, CHARACTER.meterHeight * k, (CHARACTER.meterHeight * k) / 2);
            ctx.fillStyle = inkOf(CHARACTER_SLOT.meterFill);
            ctx.fill();
          }
          if (corner && cornerBlock) {
            // .gz-slot__corner: the outline chip in the top-left corner, its mark in white.
            const chipW = Math.max(CHARACTER.cornerSide, cornerBlock.width + 2 * CHARACTER.cornerPadX) * k;
            drawRoundedRect(ctx, CHARACTER.cornerLeft * k, CHARACTER.cornerTop * k, chipW, CHARACTER.cornerSide * k, 6 * k);
            ctx.fillStyle = inkOf(CHARACTER_SLOT.cornerBackground);
            ctx.fill();
            paintTextBlock(
              ctx,
              cornerBlock,
              tinyStyle(tokens),
              tokens.font.family,
              inkOf(CHARACTER_SLOT.cornerInk),
              { x: (CHARACTER.cornerLeft + chipW / k / 2) * k, y: (CHARACTER.cornerTop + CHARACTER.cornerSide / 2) * k },
              "center",
              k,
            );
          }
          if (qtyBlock) {
            // .gz-slot__qty: white over the rule's own stroke, paint-order: stroke, at right 4px bottom 2px.
            paintTextBlock(
              ctx,
              qtyBlock,
              sheetStyle(tokens),
              tokens.font.family,
              inkOf(CHARACTER_SLOT.qtyInk),
              { x: (side - CHARACTER.qtyRight) * k, y: (side - CHARACTER.qtyBottom - LINE.title / 2) * k },
              "right",
              k,
              { stroke: { width: CHARACTER_SLOT.qtyStrokeWidth, color: CHARACTER_SLOT.qtyStrokeColour } },
            );
          }
        }}
      >
        {item && !locked && (
          item.iconImage != null ? (
            <SpatialImage src={item.iconImage} fit="contain" size={{ width: side * CHARACTER.slotIconFill, height: side * CHARACTER.slotIconFill }} />
          ) : (
            item.icon != null && <SpatialIcon icon={item.icon} size={side * CHARACTER.slotIconFill} />
          )
        )}
      </SpatialSurface>
    </group>
  );
}

/** The sheet's content on the face of the board, in its design px. */
function SheetFace({ layout, character, reads, glass, controlId, rarityLabelText, selectedEquipment, onEquipmentSelect, actions }: SheetFaceProps) {
  const frame = useSpatialFrame();
  const order = React.useContext(SpatialOrderContext);
  const { tokens, colors, read, px } = useGoozzSpatialTheme();
  const inkOf = (words: string): string => {
    const ink = cssColorText(words, reads);
    if (!ink) throw new Error(`Goozz Spatial: "${words}" cannot be read as a colour of the character sheet`);
    return ink;
  };
  if (!frame) return null;
  const family = tokens.font.family;
  // .gz-character__name: the rule's own size (xl) on its own line (1.15).
  const nameStyle = { size: tokens.font.sizeXl, weight: tokens.font.weightRegular, lineHeight: CHARACTER.nameLine };
  const small = sheetStyle(tokens);
  const tiny = tinyStyle(tokens);

  const bars: { key: string; label: string; value: number; max: number; tone?: CharacterBarTone; valueText?: string; icon?: React.ReactNode; boxes: (typeof layout.bars)[number] }[] = [];
  if (layout.xp && character.xp) {
    bars.push({ key: "xp", label: XP_BAR.label, value: character.xp.value, max: character.xp.max, tone: XP_BAR.tone, boxes: layout.xp });
  }
  (character.bars ?? []).forEach((bar, i) => {
    const boxes = layout.bars[i];
    if (boxes) bars.push({ key: bar.id, label: bar.label, value: bar.value, max: bar.max, tone: bar.tone, valueText: bar.valueText, icon: bar.icon, boxes });
  });
  // Where the level chip stands: at its box, a plane's gap above the portrait's face and its art (LEVEL_Z).
  const levelAt = layout.level ? frame.place(layout.level) : null;

  return (
    <>
      {/* .gz-character__portrait: the radial stage on the rarity-tinted ring, the art at 84% of it. */}
      {layout.portrait && (
        <group position={frame.place(layout.portrait)}>
          {/* The rule's box-shadow: 4px of outline under the stage, or the float of glass.css under Liquid Glass. */}
          <SpatialCast
            size={[layout.portrait.width * px(1), layout.portrait.height * px(1)]}
            radius={tokens.radius.lg}
            shadow={glass ? GLASS_FLOAT : `0 4px 0 ${colors.outline}`}
          />
          <SpatialSurface
            size={[layout.portrait.width * px(1), layout.portrait.height * px(1)]}
            finish="none"
            relief="flat"
            radius={tokens.radius.lg}
            border={0}
            band={0}
            animate={false}
            paint={(ctx, k) => {
              const side = layout.portrait!.width * k;
              const r = tokens.radius.lg * k;
              ctx.save();
              drawRoundedRect(ctx, 0, 0, side, side, r);
              ctx.clip();
              paintBackground(ctx, CHARACTER_PORTRAIT.background, reads, { x: 0, y: 0, w: side, h: side }, k);
              ctx.restore();
              const line = tokens.border.thick * k;
              ctx.lineWidth = line;
              ctx.strokeStyle = inkOf(glass ? CHARACTER_PORTRAIT_GLASS.border : CHARACTER_PORTRAIT.border);
              drawRoundedRect(ctx, line / 2, line / 2, side - line, side - line, r - line / 2);
              ctx.stroke();
              if (glass) {
                const rim = cssInsetShadows("var(--gz-glass-rim)", read);
                if (!rim) throw new Error(`Goozz Spatial: "var(--gz-glass-rim)" cannot be read as the rim of the portrait`);
                ctx.save();
                drawRoundedRect(ctx, 0, 0, side, side, r);
                ctx.clip();
                paintInsetShadows(ctx, rim, { x: 0, y: 0, w: side, h: side }, k, r);
                ctx.restore();
              }
            }}
          >
            {character.portraitImage != null ? (
              <SpatialImage
                src={character.portraitImage}
                fit="contain"
                size={{ width: layout.portrait.width * CHARACTER.portraitFill, height: layout.portrait.height * CHARACTER.portraitFill }}
              />
            ) : (
              character.portrait != null && <SpatialIcon icon={character.portrait} size={layout.portrait.width * CHARACTER.portraitFill} />
            )}
          </SpatialSurface>
        </group>
      )}
      {/* .gz-character__level: the dome of the kit over --gz-reward, standing out of the portrait's corner. In 2D
          it is absolute in the portrait, drawn over it: here it stands a plane's gap above the portrait's face and
          its art, and its label a gap above its own face (LEVEL_Z) — on one plane with either, it fought them for
          depth and showed in fragments. */}
      {layout.level && character.level != null && (
        <group position={[levelAt![0], levelAt![1], LEVEL_Z.over]}>
          <SpatialOrderContext.Provider value={order + LEVEL_ORDER.over}>
          <SpatialCast size={[layout.level.width * px(1), layout.level.height * px(1)]} radius={layout.level.height / 2} shadow={`0 ${CHARACTER_LEVEL.drop}px 0 ${colors.outline}`} />
          <SpatialSurface
            size={[layout.level.width * px(1), layout.level.height * px(1)]}
            finish="none"
            relief="flat"
            radius={layout.level.height / 2}
            border={0}
            band={0}
            animate={false}
            paint={(ctx, k) => {
              const wide = layout.level!.width * k;
              const tall = layout.level!.height * k;
              const line = tokens.border.thin * k;
              // var(--gz-shadow-plastic), var(--gz-reward): the two layers of the chip's background, on the padding
              // box and inside its rounded edge, as a 2D background is. The face is a square plane: the dome painted
              // to its corners showed as a light square round the chip.
              const inner = { x: line, y: line, w: wide - 2 * line, h: tall - 2 * line };
              ctx.save();
              drawRoundedRect(ctx, inner.x, inner.y, inner.w, inner.h, inner.h / 2);
              ctx.clip();
              ctx.fillStyle = inkOf("var(--gz-reward)");
              ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
              paintGradient(ctx, "var(--gz-shadow-plastic)", read, inner, k);
              ctx.restore();
              ctx.lineWidth = line;
              ctx.strokeStyle = inkOf(CHARACTER_LEVEL.border);
              drawRoundedRect(ctx, line / 2, line / 2, wide - line, tall - line, (tall - line) / 2);
              ctx.stroke();
            }}
          />
          <SpatialPaint
            size={{ width: layout.level.width + 2, height: layout.level.height + 2 }}
            z={LEVEL_Z.label}
            renderOrder={order + LEVEL_ORDER.over + LEVEL_ORDER.label}
            paint={(ctx, k) => {
              const levelBlock = measureTextBlock(`${character.level}`, small, family);
              // place-items: center: the level stands in the middle of the chip. A block is painted from the top
              // of its first line box, so it starts half its own size up and left of the middle (it started at the
              // middle, and stood low and to the right); the plane is a design px larger than the chip on every side.
              const side = layout.level!;
              const at = { x: 1 + (side.width - levelBlock.width) / 2, y: 1 + (side.height - levelBlock.height) / 2 };
              paintTextBlock(ctx, levelBlock, small, family, inkOf(CHARACTER_LEVEL.ink), { x: at.x * k, y: at.y * k }, "left", k);
            }}
          />
          </SpatialOrderContext.Provider>
        </group>
      )}
      {/* .gz-character__name: the rule's own size on its own line. */}
      <group position={frame.place({ x: layout.name.x - 1, y: layout.name.y - 1, width: layout.name.width + 2, height: layout.name.height + 2 })}>
        <SpatialPaint
          size={{ width: layout.name.width + 2, height: layout.name.height + 2 }}
          paint={(ctx, k) => paintTextBlock(ctx, measureTextBlock(character.name, nameStyle, family), nameStyle, family, colors.text, { x: k, y: k }, "left", k)}
        />
      </group>
      {/* .gz-character__title: the title in --gz-text-muted, the rarity chip after it. */}
      {layout.title && character.title != null && (
        <group position={frame.place({ x: layout.title.x - 1, y: layout.title.y - 1, width: layout.title.width + 2, height: layout.title.height + 2 })}>
          <SpatialPaint
            size={{ width: layout.title.width + 2, height: layout.title.height + 2 }}
            paint={(ctx, k) => paintTextBlock(ctx, measureTextBlock(character.title!, small, family), small, family, colors.textMuted, { x: k, y: k }, "left", k)}
          />
        </group>
      )}
      {layout.rarity && rarityLabelText && (
        <group position={frame.place(layout.rarity)}>
          <SpatialPaint
            size={{ width: layout.rarity.width, height: layout.rarity.height }}
            radius={layout.rarity.height / 2}
            paint={(ctx, k) => {
              const wide = layout.rarity!.width * k;
              const tall = layout.rarity!.height * k;
              drawRoundedRect(ctx, 0, 0, wide, tall, tall / 2);
              ctx.fillStyle = inkOf("color-mix(in srgb, var(--rarity, var(--gz-surface)) 24%, var(--gz-surface))");
              ctx.fill();
              const line = tokens.border.thin * k;
              ctx.lineWidth = line;
              ctx.strokeStyle = inkOf("color-mix(in srgb, var(--rarity, var(--gz-outline)) 75%, var(--gz-outline))");
              drawRoundedRect(ctx, line / 2, line / 2, wide - line, tall - line, (tall - line) / 2);
              ctx.stroke();
            }}
          />
          {/* Centred on the chip, the group's own origin, and lifted over the chip's own plane: given a box as well,
              the sheet's frame set it a second time, and under the plane it was hidden (PLAYBOOK section 3). */}
          <SpatialText variant="tiny" align="center" lift={1}>
            {rarityLabelText}
          </SpatialText>
        </group>
      )}
      {/* The xp bar of the id block, and the bars of the sheet: .gz-statbar's head around the kit's own bars. */}
      {bars.map((bar) => (
        <React.Fragment key={bar.key}>
          {bar.icon && bar.boxes.icon && (
            <SpatialIcon icon={bar.icon} size={CHARACTER.statbarIconSide} at={{ x: bar.boxes.icon.x + bar.boxes.icon.width / 2, y: bar.boxes.icon.y + bar.boxes.icon.height / 2 }} />
          )}
          <SpatialText variant="small" box={bar.boxes.label}>
            {bar.label}
          </SpatialText>
          <SpatialText variant="small" tone="muted" box={bar.boxes.value}>
            {bar.valueText ?? `${bar.value} / ${bar.max}`}
          </SpatialText>
          {/* .gz-statbar__track is the 14px, thin-bordered, full-rounded sunken track of --gz-progress--sm. */}
          <SpatialProgress id={`${controlId}-${bar.key}`} label={bar.label} value={bar.value} max={bar.max} tone={bar.tone ?? "success"} size="sm" box={bar.boxes.track} />
        </React.Fragment>
      ))}
      {/* .gz-character__status: the sheet's own badges. */}
      {layout.status.map((box, i) => {
        const chip = character.status?.[i];
        if (!chip) return null;
        return <SpatialBadge key={chip.id} label={chip.label} variant={chip.tone ?? "default"} box={box} />;
      })}
      {/* .gz-character__desc, wrapped across the board, in --gz-text-muted. */}
      {layout.desc && character.description != null && (
        <group position={frame.place({ x: layout.desc.x - 1, y: layout.desc.y - 1, width: layout.desc.width + 2, height: layout.desc.height + 2 })}>
          <SpatialPaint
            size={{ width: layout.desc.width + 2, height: layout.desc.height + 2 }}
            paint={(ctx, k) => paintTextBlock(ctx, measureTextBlock(character.description!, small, family, layout.rooms.desc), small, family, colors.textMuted, { x: k, y: k }, "left", k)}
          />
        </group>
      )}
      {/* .gz-character__attrs: the sunken tiles of the sheet, each the label, its value and the gear's +/- after. */}
      {layout.attrs.map((attr, i) => {
        const data = character.attributes?.[i];
        if (!data) return null;
        return (
          <group key={data.id} position={frame.place(attr.tile)}>
            <SpatialSurface
              size={[attr.tile.width * px(1), attr.tile.height * px(1)]}
              tone="sunken"
              finish="plain"
              relief="flat"
              border={0}
              band={0}
              radius={tokens.radius.md}
              animate={false}
              paint={
                glass
                  ? (ctx, k) => {
                      const wide = attr.tile.width * k;
                      const tall = attr.tile.height * k;
                      ctx.save();
                      drawRoundedRect(ctx, 0, 0, wide, tall, tokens.radius.md * k);
                      ctx.clip();
                      paintBackground(ctx, CHARACTER_ATTR_GLASS.background, read, { x: 0, y: 0, w: wide, h: tall }, k);
                      ctx.restore();
                    }
                  : undefined
              }
            >
              {data.icon && attr.icon && (
                <SpatialIcon icon={data.icon} size={CHARACTER.attrIconSide} at={{ x: attr.icon.x - attr.tile.x + CHARACTER.attrIconSide / 2, y: attr.icon.y - attr.tile.y + CHARACTER.attrIconSide / 2 }} />
              )}
              <SpatialText variant="small" tone="muted" box={{ x: attr.label.x - attr.tile.x, y: 0, width: attr.label.width, height: attr.tile.height }}>
                {data.label}
              </SpatialText>
              <SpatialText variant="small" box={{ x: attr.value.x - attr.tile.x, y: 0, width: attr.value.width, height: attr.tile.height }}>
                {data.value}
              </SpatialText>
              {/* From the centre of the tile, as the tile's face is the frame of what it holds. */}
              {attr.bonus && (
                <group position={[(attr.bonus.x - attr.tile.x + attr.bonus.width / 2 - attr.tile.width / 2) * px(1), -(attr.bonus.y - attr.tile.y + attr.bonus.height / 2 - attr.tile.height / 2) * px(1), 0]}>
                  <SpatialPaint
                    size={{ width: attr.bonus.width + 2, height: attr.bonus.height + 2 }}
                    paint={(ctx, k) => {
                      const ink = cssColorText(attr.good ? CHARACTER_BONUS.good : CHARACTER_BONUS.ink, read);
                      if (!ink) throw new Error(`Goozz Spatial: cannot read the colour of a gear bonus`);
                      paintTextBlock(ctx, measureTextBlock(characterBonus(data.bonus ?? 0).text, tiny, family), tiny, family, ink, { x: k, y: k }, "left", k);
                    }}
                  />
                </group>
              )}
            </SpatialSurface>
          </group>
        );
      })}
      {/* .gz-character__equip: the slots of the sheet, each a button on the mirror, and its label under it. */}
      {layout.equip.map((cell, i) => {
        const data = character.equipment?.[i];
        if (!data) return null;
        return (
          <React.Fragment key={data.id}>
            <EquipTile
              box={cell.slot}
              label={data.label}
              item={data.item}
              locked={data.locked || Boolean(data.item?.locked)}
              selected={selectedEquipment === data.id}
              reads={reads}
              glass={glass}
              tokens={tokens}
              controlId={`${controlId}-${data.id}`}
              onPress={() => onEquipmentSelect?.(data)}
            />
            <SpatialText variant="tiny" tone="muted" box={cell.label}>
              {data.label}
            </SpatialText>
          </React.Fragment>
        );
      })}
      {/* .gz-character__actions: the app's own buttons, each the kit's small one, wrapping as the row does. */}
      {actions.map(({ action, box, id, variant }) => (
        <SpatialButton key={id} id={id} label={action.label} variant={variant} disabled={action.disabled} onPress={action.onPress} box={box} size="sm" />
      ))}
    </>
  );
}

/**
 * 3D character sheet, the .gz-character of the kit with real depth: the shared game board (the surface
 * fading top to bottom, the light along its top edge, the wall and outline ring under the block), the portrait
 * on its rarity-tinted radial stage with the level chip standing out of its corner, the name, the title line
 * with the rarity chip, the xp and the bars of the sheet, the status chips, the description, the attribute
 * tiles with their +/- and the equipment slots. The sheet grows with its content, as the 2D one does; compact
 * is the 300px sheet of portrait, name, title, xp and bars. Under Liquid Glass it is the glass board the rule
 * makes of it, the tiles lying at half their sunken tone over the glass.
 */
function SpatialCharacterInfo({
  id,
  character,
  variant = "full",
  rarities,
  slotSize = CHARACTER.slot,
  selectedEquipment,
  onEquipmentSelect,
  actions,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
}: SpatialCharacterInfoProps) {
  const controlId = id ?? `spatial-character-info-${React.useId()}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const inherited = material ?? parentMaterial;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const measureBase = useSpatialMeasure();
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const glass = colors.isGlass;

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: controlId, kind: "panel", label: character.name });
    return () => unregisterMirror(controlId);
  }, [controlId, character.name, registerMirror, unregisterMirror]);

  // What the rule sets --rarity and --edge to, as the 2D component's rarityStyle() finds the colour; the
  // slot's edge falls back on the rule's own outline-soft where the character has no rarity of its own.
  const colour = rarityColour(character.rarity, rarities);
  const reads = withVars(read, {
    ...(colour ? { "--rarity": colour } : {}),
    "--edge": colour ?? "var(--gz-outline-soft)",
  });
  const metrics = characterMetrics(variant, slotSize, glass ? 0 : 2, glass ? 0 : BUTTON.border);
  const boardWidth = width ?? CHARACTER[variant].width;
  const spec = {
    name: character.name,
    portrait: character.portrait != null || character.portraitImage != null,
    rarityLabel: rarityLabel(character.rarity, rarities),
    title: character.title,
    level: character.level,
    xp: character.xp ?? null,
    bars: (character.bars ?? []).map((bar) => ({ ...bar, icon: bar.icon != null })),
    status: character.status,
    description: character.description,
    attrs: (character.attributes ?? []).map((attr) => ({ ...attr, icon: attr.icon != null })),
    equip: character.equipment,
    actions: actions?.map((action) => ({ label: action.label })),
  };
  const measure = React.useCallback(
    (text: string, role: "name" | "title" | "meta" | "badge" | "label", maxWidth?: number) => {
      // The name is the rule's own size on its own line; title and meta are the kit's variants of the same
      // numbers (sm and xs on the kit's line); badge is the label SpatialBadge itself measures its chips by;
      // label is the label a small SpatialButton sets its width by (.gz-button--sm).
      if (role === "name") return measureTextBlock(text, { size: tokens.font.sizeXl, weight: tokens.font.weightRegular, lineHeight: CHARACTER.nameLine }, tokens.font.family, maxWidth);
      return measureBase(text, role === "title" ? "small" : role === "meta" ? "tiny" : role === "label" ? "label-sm" : "tooltip", maxWidth);
    },
    [tokens, measureBase],
  );
  const layout = React.useMemo(() => layoutCharacter(boardWidth, spec, metrics, measure), [boardWidth, spec, metrics, measure]);
  const laidActions = (actions ?? []).map((action, i) => ({ action, box: layout.actions[i], id: `${controlId}-${action.id}`, variant: ITEMINFO_ACTION_VARIANT[action.variant ?? "default"] }));
  const size: [number, number] = [px(boardWidth), px(layout.height)];

  // The board's own paint in plastic: the surface fading from top to bottom, and the light along its top edge
  // (the first entry of the rule's box-shadow). The drop is the wall the raised block stands on; the rule's
  // blurred contact shadow is the shadow the scene's directional light casts for real. Under glass the surface
  // paints the glass board the rule makes of it.
  const paintBoard = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const line = tokens.border.thick * k;
      const face = { x: line, y: line, w: boardWidth * k - 2 * line, h: layout.height * k - 2 * line };
      paintBackground(ctx, CHARACTER_BOARD.background, read, face, k);
      const light = cssInsetShadows(CHARACTER_BOARD.boxShadow, read);
      if (!light) throw new Error(`Goozz Spatial: "CHARACTER_BOARD.boxShadow" cannot be read as the light of the character board`);
      paintInsetShadows(ctx, light, face, k, (tokens.radius.lg - tokens.border.thick) * k);
    },
    [glass, read, boardWidth, layout.height, tokens.radius.lg, tokens.border.thick],
  );

  return (
    <SpatialMaterialContext.Provider value={inherited}>
      <group position={position} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: character.name }}>
        {glass && <SpatialCast size={size} radius={tokens.radius.lg} shadow={CHARACTER_GLASS.boxShadow} />}
        <SpatialSurface
          size={size}
          tone="surface"
          finish="plain"
          relief={glass ? "flat" : "raised"}
          depth={glass ? undefined : tokens.depth.lift}
          wall={colors.surfaceWall}
          radius={tokens.radius.lg}
          border={glass ? 0 : tokens.border.thick}
          fillAlpha={glass ? tokens.glass.board : undefined}
          animate={false}
          paint={paintBoard}
        >
          <SheetFace
            layout={layout}
            character={character}
            reads={reads}
            glass={glass}
            controlId={controlId}
            rarityLabelText={spec.rarityLabel}
            selectedEquipment={selectedEquipment}
            onEquipmentSelect={onEquipmentSelect}
            actions={laidActions}
          />
        </SpatialSurface>
      </group>
    </SpatialMaterialContext.Provider>
  );
}

export { SpatialCharacterInfo };
```

npm: `import { SpatialCharacterInfo } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialCharacterBar, SpatialCharacterStatus, SpatialCharacterAttribute, SpatialCharacterSlotItem, SpatialCharacterEquipment, SpatialCharacter, SpatialCharacterAction } from "@0xtrou/goozz-ui/spatial"`
