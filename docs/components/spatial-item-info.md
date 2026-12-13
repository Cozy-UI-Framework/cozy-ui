# Spatial Item Info

3D item card, the `.gz-iteminfo` of the kit: the rarity wash fading into the surface under a 4px band of rarity, the icon in its sunken tile, the name with the ×n of a stack, the rarity chip and meta line, the sunken block of stats with the +/- the compare item gives them, and in the foot the value and the item's actions. `card` grows with its content, `compact` is the 260px card a tooltip shows, `panel` fills its container. Under Liquid Glass every variant is the glass board the rule makes of it.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-item-info/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-item-info`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialItemInfo } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.9, 2.9], fov: 38 }}>
    <SpatialItemInfo
      item={{
        name: "Lotus hat",
        icon: <StrawHatIcon />,
        rarity: "rare",
        type: "Head",
        level: 8,
        description: "Woven by the best hands in the village.",
        stats: [
          { label: "Heat resist", value: "+7", amount: 7 },
          { label: "Charm", value: "+3", amount: 3 },
        ],
        value: 180,
        actions: [{ id: "equip", label: "Equip", variant: "reward", onPress: equip }],
      }}
      compareTo={{ stats: [{ label: "Heat resist", amount: 4 }] }}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| item | `SpatialItemInfoItem` | `required` | The item the card shows, as the 2D component reads it off its GameItem: name, icon (one <svg>) or iconImage (a URL, contain in the tile), quantity, rarity, type, level, description, stats, value and actions. React nodes of the 2D item (a type line, an icon of several nodes) are DOM, so a stat's label and value, the type and the value line are strings here. |
| compareTo | `{ stats?: { label?, amount? }[] } \| null` | `null` | Show +/- deltas against these stats, as the 2D compareTo is: nothing without a numeric amount, nothing when they are as much, good when it moves the way better says is better — in --gz-danger-ink, or in --gz-success when it moved the better way. |
| variant | `"card" \| "compact" \| "panel"` | `"card"` | card is the 340px card (it grows with its content, as the 2D one does), compact the 260px card a tooltip shows (--gz-space-3 of padding, --gz-space-2 of gap, a 44px tile), panel fills its container — the face it is mounted on, or `width`. |
| rarities | `Record<string, RarityConfig>` | `game-core's five` | What each rarity is called and what colour it is; --rarity is set to it, and the wash, the band, the tile's border and the chip read the rule through it. A rarity neither table knows shows no chip. |
| width | `number` | `the variant's own` | Width in design px: 340 for card and panel on nothing, 260 for compact. The height is always the content's own. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the glass board the rule makes of it, flat, with the sheen, the rim and the rule's soft drops; compact keeps the 4px band of rarity. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

The board is the rule composed once: the wash `linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 18%, var(--gz-surface-top)) 0, var(--gz-surface) 46px)` and the box-shadow's `inset 0 4px 0 color-mix(in srgb, var(--rarity, …) 70%, transparent)` painted from the rule's own words with `paintBackground` and the inset painter, the `0 4px 0 var(--gz-outline)` the wall the raised block stands on, everything laid from the padding edge as the 2D background is. Every length is the rule's or a token's: --gz-space-4 of padding, --gz-space-3 of gap (space-3 and space-2 on compact), --gz-radius-lg, a --gz-border-thick outline.

The icon tile, the stats block and the rarity chip are the rule's own, too: the tile is `var(--gz-surface-sunken)` with the well of `var(--gz-shadow-well)` inside a --gz-border-thin border of the rarity pulled toward the outline, the icon filling the rule's 76% of it (56px, 44px on compact); the stats block is the sunken surface with the rows' 4px gaps and `var(--gz-space-2) var(--gz-space-3)` of padding; the chip is `.gz-rarity` at its 22px and `0 8px`, its wash and border read through --rarity.

A delta is the 2D component's own arithmetic, kept pure in `item-info-state.ts` and tested against the delta() source line for line: looked up by the stat's label against the compare item, nothing when they are as much, `+3` or `-1`, good when it moves the way `better` says is better. The ink is the rule's: `var(--gz-danger-ink)`, or `var(--gz-success-text-on-surface, var(--gz-success))` for one that moved the better way.

Under Liquid Glass every variant loses its border and takes the glass board — `var(--gz-glass-sheen)` over the surface at `--gz-glass-board`, the kit's sheen and rim — with the shadow the cascade leaves: the shared board's for card and panel (glass.css sets it on `.gz-iteminfo:not([data-variant="compact"])`, over the `.gz-iteminfo` rule that keeps the band of rarity), the compact's own, band included. The rule's `backdrop-filter` has nothing to blur in a 3D scene and is not carried.

On the SpatialA11yMirror the card is a named board (kind "panel", the item's name), and each action is the kit's own button on it: the variant the 2D action asks for — default is the primary, and ghost falls back to the outline, which the 3D kit has no button of. Actions are disabled with the item, as the 2D ones are.

Not carried yet: the `ItemTooltip` wrapper (the compact card a hover or a focus opens beside a slot — it comes with the character sheet, whose equipment wears it); the `renderStats` and `formatValue` callbacks (they return React nodes — the value line takes `valueText`, a string); the `children` slot under the stats; the `margin-bottom: 4px` the 2D rule stacks its cards with (a 3D board stands where it is placed); the wrapping of the meta line and of the foot (each keeps its one row, so a meta line of many chips or a value and actions that together run wider than the board run past it, where the 2D foot wraps); the `kbd` chip of a shortcut on an action (`.gz-iteminfo__kbd` — SpatialButton shows one label) and its `aria-keyshortcuts`; the `font-variant-numeric: tabular-nums` of the value and the stats (a canvas cannot set it, the digits draw in the kit's own face); a `level` given as a React node, and an icon of several nodes (one `<svg>` or an image URL).

### Example

```tsx
import * as React from "react";
import { SpatialItemInfo } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Grain } from "@/docs/art";
import { Gem, StrawHat } from "@/docs/art/game";

/** The three variants in a row on the console's wall: the card (340px), the panel in a 300px container, the compact card (260px). */
const CARD = 340;
const PANEL = 300;
const COMPACT = 260;
const GAP = 20;
const ROW = { width: CARD + PANEL + COMPACT + 2 * GAP, height: 250 };
/** Where the centre of each stands, in design px from the centre of the row. */
const CARD_AT = -ROW.width / 2 + CARD / 2;
const PANEL_AT = -ROW.width / 2 + CARD + GAP + PANEL / 2;
const COMPACT_AT = ROW.width / 2 - COMPACT / 2;

/** The straw hat the 2D demo compares the lotus hat with, its stats as the deltas look them up. */
const EQUIPPED = { stats: [{ label: "Heat resist", amount: 4 }, { label: "Charm", amount: 1 }] };
/** The seeds sown last season: five minutes of growing, where this packet takes four. */
const LAST_SEASON = { stats: [{ label: "Grow time", amount: 5 }] };

export default function SpatialItemInfoDemo() {
  const [log, setLog] = React.useState("Press an action on a card.");
  const pick = (what: string) => () => setLog(`${what} picked.`);
  // The row fills the stage across; the camera stands as far back as the rule lets it, so the cards keep their depth.
  const stage = fitStage(ROW.width, ROW.height);
  return (
    <SpatialDemoFrame status={log} camera={stage.camera} target={stage.target} orbit={stage.orbit}>
      <GoozzConsole />
      {/* The card of the 2D demo: the lotus hat against the straw hat, its deltas and its actions. */}
      <SpatialItemInfo
        id="demo-lotus-hat"
        item={{
          name: "Lotus hat",
          icon: <StrawHat />,
          rarity: "rare",
          type: "Head",
          level: 8,
          description: "Woven by the best hands in the village.",
          stats: [
            { label: "Heat resist", value: "+7", amount: 7 },
            { label: "Charm", value: "+3", amount: 3 },
          ],
          value: 180,
          actions: [
            { id: "equip", label: "Equip", variant: "reward", onPress: pick("Equip") },
            { id: "sell", label: "Sell", variant: "secondary", onPress: pick("Sell") },
            { id: "drop", label: "Drop", variant: "ghost", onPress: pick("Drop") },
          ],
        }}
        compareTo={EQUIPPED}
        scale={stage.scale}
        position={stage.at(CARD_AT)}
      />
      {/* The compact card, the one a tooltip shows: the moon gem, its value and no actions. */}
      <SpatialItemInfo
        id="demo-moon-gem"
        variant="compact"
        item={{
          name: "Moon gem",
          icon: <Gem />,
          rarity: "legendary",
          type: "Gem",
          description: "Glows softly on festival nights.",
          value: 1200,
        }}
        scale={stage.scale}
        position={stage.at(COMPACT_AT)}
      />
      {/* The panel, which fills its container: this season's seeds, a minute sooner than last season's,
          and a Plant the granary has locked for the night. */}
      <SpatialItemInfo
        id="demo-rice-seeds"
        variant="panel"
        width={PANEL}
        item={{
          name: "Rice seeds",
          icon: <Grain />,
          quantity: 24,
          rarity: "common",
          type: "Seed · Spring",
          description: "Plant in a flooded paddy. Ready in 4 minutes.",
          stats: [
            { label: "Grow time", value: "4 min", amount: 4, better: "lower" },
            { label: "Yield", value: "×3", amount: 3 },
          ],
          value: 5,
          actions: [{ id: "plant", label: "Plant", disabled: true }],
        }}
        compareTo={LAST_SEASON}
        scale={stage.scale}
        position={stage.at(PANEL_AT)}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-item-info.tsx)

```tsx
// The kit's item card with real depth (.gz-iteminfo in components.css, its Liquid Glass half in glass.css, drawn
// in 2D by src/components/ui/item-info.tsx on the shared pieces of game-core.tsx): the head — the icon in its
// sunken tile, the name with the ×n of a stack, the rarity chip and the meta line — the description, the sunken
// block of stats with the +/- a compare item gives them, and the foot of value and action buttons. The board is
// the rule composed: its rarity wash and its 4px band of rarity painted from the rule's own words, its drop of
// outline the wall it stands on, and under Liquid Glass the glass board the rule makes of it (compact keeps the
// 4px band, the card and the panel take the shared board's shadow). Every number and colour is read once from
// the rule in item-info-state.ts. The card grows with its content as the 2D one does, and registers on the
// SpatialA11yMirror as the board it is, its actions as the buttons they are.
import * as React from "react";
import type { RarityConfig } from "@/components/ui/game-core";
import { cssColorText, cssInsetShadows, withVars, type CssRead } from "../css";
import { SpatialCast } from "../cast";
import { paintBackground } from "../gradient";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import {
  ITEMINFO,
  ITEMINFO_ACTION_VARIANT,
  ITEMINFO_DELTA,
  ITEMINFO_GLASS,
  ITEMINFO_ICON,
  ITEMINFO_LOOK,
  ITEMINFO_RARITY_CHIP,
  ITEMINFO_STATS_GLASS,
  itemInfoMetrics,
  layoutItemInfo,
  rarityColour,
  rarityLabel,
  type ItemInfoSpec,
  type ItemInfoVariant,
} from "../item-info-state";
import { useOptionalSpatialContext } from "../input";
import { BUTTON } from "../button-state";
import type { GoozzSpatialMaterial } from "../material";
import { drawRoundedRect, measureTextBlock, paintTextBlock } from "../paint";
import { SpatialPaint } from "../paint-plane";
import { paintInsetShadows } from "../shadows";
import { offsetFrame, SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialMaterialContext, useGoozzSpatialTheme } from "../theme";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialButton } from "./spatial-button";

/** One action under the card, as the 2D component's ItemAction, with what pressing it does. */
export type SpatialItemInfoAction = {
  id: string;
  label: string;
  /** The 2D action's Button variant. ghost falls back to outline: the 3D kit has no ghost button. */
  variant?: "default" | "secondary" | "success" | "reward" | "outline" | "ghost" | "destructive";
  disabled?: boolean;
  onPress?: () => void;
};

/** One stat of the block, its label and value already read as strings (the 2D ItemStat's React nodes are DOM). */
export type SpatialItemInfoStat = { label: string; value: string; amount?: number; better?: "higher" | "lower" };

/** The item the board shows, as the 2D component reads it off its GameItem. */
export type SpatialItemInfoItem = {
  name: string;
  /** An icon that renders one <svg> (a lucide icon, a piece of the app's art), as the 2D GameIcon takes a node. */
  icon?: React.ReactNode;
  /** The icon as an image URL, as the 2D GameIcon takes a string (object-fit: contain in the tile). */
  iconImage?: string;
  quantity?: number;
  rarity?: string;
  type?: string;
  level?: number;
  description?: string;
  stats?: SpatialItemInfoStat[];
  /** Price or value; the value line is "{value} coins" unless `valueText` says otherwise. */
  value?: number;
  /** The value line's own words, in place of the 2D component's formatValue (a React node is a DOM piece). */
  valueText?: string;
  /** The item's own buttons, as the 2D actions are. */
  actions?: SpatialItemInfoAction[];
  /** Every action is disabled while the item is (the 2D item.disabled). */
  disabled?: boolean;
};

export type SpatialItemInfoProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. The actions take `${id}-${action.id}`. */
  id?: string;
  item: SpatialItemInfoItem;
  /** Show +/- deltas against this item's stats (e.g. the one currently equipped), as the 2D compareTo is. */
  compareTo?: { stats?: { label?: string; amount?: number }[] } | null;
  /** card (default, at most 340px), compact (260px, the card a tooltip shows) or panel (fills its container). */
  variant?: ItemInfoVariant;
  /** What each rarity is called and what colour it is; the five defaults of game-core when not given. */
  rarities?: Record<string, RarityConfig>;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the card's top-left corner stands on the face it is mounted on, in design px from that face's top-left
   * corner (useSpatialFrame): how the content of a floating layer is placed. Without it the card stands at `position`.
   */
  box?: { x: number; y: number };
  /**
   * Width in design px. card and compact take their variant's own (340, 260); panel fills the face it is
   * mounted on, and takes 340 where it is mounted on nothing.
   */
  width?: number;
};

/** What the head, the description, the block of stats and the foot stand on: the face of the board, in its design px. */
type ItemFaceProps = {
  layout: ReturnType<typeof layoutItemInfo>;
  item: SpatialItemInfoItem;
  /** The theme's reader, with --rarity set to the item's own colour when it has one. */
  reads: CssRead;
  glass: boolean;
  rarityLabelText?: string;
  meta: string[];
  actions: (SpatialItemInfoAction & { box: SpatialBox; id: string })[];
};

/** The board's content on its face: the head, the description, the stats and the foot. */
function ItemFace({ layout, item, reads, glass, rarityLabelText, meta, actions }: ItemFaceProps) {
  const frame = useSpatialFrame();
  const { tokens, colors, read, px } = useGoozzSpatialTheme();
  // Every colour is the rule's own, read through the theme; what the reader cannot read is named, never guessed.
  const inkOf = (words: string): string => {
    const ink = cssColorText(words, reads);
    if (!ink) throw new Error(`Goozz Spatial: "${words}" cannot be read as a colour of the item card`);
    return ink;
  };
  if (!frame) return null;
  const family = tokens.font.family;
  // .gz-iteminfo__name: the rule's own size (md) on its own line (1.25), the ×n after it in --gz-text-muted.
  const nameStyle = { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: ITEMINFO.nameLine };
  // The board's small text: .gz-iteminfo's font-size (sm) on the kit's own line, what variant "small" resolves to.
  const smallStyle = { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight };
  const qtyText = layout.qty ? `${ITEMINFO.quantityPrefix}${item.quantity}` : null;
  const qtyBlock = qtyText ? measureTextBlock(qtyText, nameStyle, family) : null;
  const side = layout.icon?.width ?? 0;
  // The frame the rows of the stats block are placed by: the board's own coordinates, from where the block was put.
  const inStats = React.useMemo(() => (frame && layout.stats ? offsetFrame(frame, frame.place(layout.stats)) : null), [frame, layout.stats]);

  return (
    <>
      {/* .gz-iteminfo__icon: the sunken tile, its well, and its thin border of the rarity — the same under glass, which says nothing of it. The icon fills 76% of it. */}
      {layout.icon && (
        <group position={frame.place(layout.icon)}>
          <SpatialSurface
            size={[side * px(1), side * px(1)]}
            finish="none"
            relief="flat"
            radius={tokens.radius.md}
            border={0}
            band={0}
            animate={false}
            paint={(ctx, k) => {
              const wide = side * k;
              drawRoundedRect(ctx, 0, 0, wide, wide, tokens.radius.md * k);
              ctx.fillStyle = inkOf(ITEMINFO_ICON.background);
              ctx.fill();
              ctx.save();
              drawRoundedRect(ctx, 0, 0, wide, wide, tokens.radius.md * k);
              ctx.clip();
              const well = cssInsetShadows(ITEMINFO_ICON.boxShadow, read);
              if (!well) throw new Error(`Goozz Spatial: "${ITEMINFO_ICON.boxShadow}" cannot be read as the well of the icon tile`);
              paintInsetShadows(ctx, well, { x: 0, y: 0, w: wide, h: wide }, k, tokens.radius.md * k);
              ctx.restore();
              const line = tokens.border.thin * k;
              ctx.lineWidth = line;
              ctx.strokeStyle = inkOf(ITEMINFO_ICON.border);
              drawRoundedRect(ctx, line / 2, line / 2, wide - line, wide - line, (tokens.radius.md - tokens.border.thin / 2) * k);
              ctx.stroke();
            }}
          >
            {item.iconImage != null ? (
              <SpatialImage src={item.iconImage} fit="contain" size={{ width: side * ITEMINFO.iconFill, height: side * ITEMINFO.iconFill }} />
            ) : (
              item.icon != null && <SpatialIcon icon={item.icon} size={side * ITEMINFO.iconFill} />
            )}
          </SpatialSurface>
        </group>
      )}
      {/* .gz-iteminfo__name and __qty: one line, the name in --gz-text and the ×n after it in --gz-text-muted. */}
      <group position={frame.place({ x: layout.name.x - 1, y: layout.name.y - 1, width: layout.name.width + 2, height: layout.name.height + 2 })}>
        <SpatialPaint
          size={{ width: layout.name.width + 2, height: layout.name.height + 2 }}
          paint={(ctx, k) => {
            paintTextBlock(ctx, measureTextBlock(item.name, nameStyle, family), nameStyle, family, colors.text, { x: k, y: k }, "left", k);
            if (qtyBlock) paintTextBlock(ctx, qtyBlock, nameStyle, family, colors.textMuted, { x: k + layout.nameText.width * k, y: k }, "left", k);
          }}
        />
      </group>
      {/* .gz-rarity: the pill of the rarity washed over the surface, in a thin border of it, its label in --gz-text. */}
      {layout.rarity && rarityLabelText && (
        <group position={frame.place(layout.rarity)}>
          <SpatialPaint
            size={{ width: layout.rarity.width, height: layout.rarity.height }}
            radius={layout.rarity.height / 2}
            paint={(ctx, k) => {
              const wide = layout.rarity!.width * k;
              const tall = layout.rarity!.height * k;
              drawRoundedRect(ctx, 0, 0, wide, tall, tall / 2);
              ctx.fillStyle = inkOf(ITEMINFO_RARITY_CHIP.background);
              ctx.fill();
              const line = tokens.border.thin * k;
              ctx.lineWidth = line;
              ctx.strokeStyle = inkOf(ITEMINFO_RARITY_CHIP.border);
              drawRoundedRect(ctx, line / 2, line / 2, wide - line, tall - line, (tall - line) / 2);
              ctx.stroke();
            }}
          />
        </group>
      )}
      {/* The chip's label, in the board's own coordinates: a box is placed by the frame of the board, so it does not
          go inside the group the pill was put in, or it is moved twice. It is lifted over the pill's own plane. */}
      {layout.rarity && rarityLabelText && (
        <SpatialText variant="tiny" box={layout.rarity} align="center" lift={1}>
          {rarityLabelText}
        </SpatialText>
      )}
      {/* .gz-iteminfo__meta: the type and the level after the chip, in --gz-text-muted at the xs size. */}
      {layout.meta.map((box, i) => (
        <SpatialText key={`${box.x}-${i}`} variant="tiny" tone="muted" box={box}>
          {meta[i]}
        </SpatialText>
      ))}
      {/* .gz-iteminfo__desc, wrapped across the board, in --gz-text-muted. */}
      {layout.desc && item.description != null && (
        <SpatialText variant="small" tone="muted" box={layout.desc} maxWidth={layout.rooms.desc}>
          {item.description}
        </SpatialText>
      )}
      {/* .gz-iteminfo__stats: the sunken block, and under Liquid Glass the rule's own translucent face over the glass. */}
      {layout.stats && (
        <group position={frame.place(layout.stats)}>
          <SpatialSurface
            size={[layout.stats.width * px(1), layout.stats.height * px(1)]}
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
                    const wide = layout.stats!.width * k;
                    const tall = layout.stats!.height * k;
                    ctx.save();
                    drawRoundedRect(ctx, 0, 0, wide, tall, tokens.radius.md * k);
                    ctx.clip();
                    paintBackground(ctx, ITEMINFO_STATS_GLASS.background, read, { x: 0, y: 0, w: wide, h: tall }, k);
                    ctx.restore();
                  }
                : undefined
            }
          >
            {/* The rows keep the board's coordinates: the frame they are placed by starts where the block was put. */}
            <SpatialSurfaceFrameContext.Provider value={inStats}>
            {layout.rows.map((row, i) => {
              const stat = item.stats?.[i];
              if (!stat) return null;
              return (
                <React.Fragment key={`${row.label.x}-${i}`}>
                  <SpatialText variant="small" tone="muted" box={row.label} maxWidth={row.room}>
                    {stat.label}
                  </SpatialText>
                  {/* The rule sets font-variant-numeric: tabular-nums, which a canvas cannot: the digits draw in the kit's own face. */}
                  <SpatialText variant="small" box={row.value}>
                    {stat.value}
                  </SpatialText>
                  {/* .gz-iteminfo__delta: the +/- in --gz-danger-ink, or in the success the kit's surfaces read. */}
                  {row.delta && (
                    <group position={inStats!.place(row.delta)}>
                      <SpatialPaint
                        size={{ width: row.delta.width + 2, height: row.delta.height + 2 }}
                        paint={(ctx, k) => {
                          const ink = cssColorText(row.good ? ITEMINFO_DELTA.good : ITEMINFO_DELTA.ink, reads);
                          if (!ink) throw new Error(`Goozz Spatial: cannot read the colour of a compare delta`);
                          paintTextBlock(ctx, measureTextBlock(row.text, smallStyle, family), smallStyle, family, ink, { x: k, y: k }, "left", k);
                        }}
                      />
                    </group>
                  )}
                </React.Fragment>
              );
            })}
            </SpatialSurfaceFrameContext.Provider>
          </SpatialSurface>
        </group>
      )}
      {/* .gz-iteminfo__foot: the value at the left in --gz-text. */}
      {layout.value && (
        <SpatialText variant="small" box={layout.value}>
          {item.valueText ?? `${item.value}${ITEMINFO.valueSuffix}`}
        </SpatialText>
      )}
      {/* __actions: from the right, each the kit's own button, disabled with the item. */}
      {actions.map((action) => (
        <SpatialButton
          key={action.id}
          id={action.id}
          label={action.label}
          variant={ITEMINFO_ACTION_VARIANT[action.variant ?? "secondary"]}
          disabled={action.disabled || item.disabled}
          onPress={action.onPress}
          box={action.box}
          size="sm"
        />
      ))}
    </>
  );
}

/**
 * 3D item card, the .gz-iteminfo of the kit with real depth: the rarity wash and the 4px band of it along
 * the top edge, the icon in its sunken tile, the name with its ×n, the rarity chip and the meta line, the
 * description, the stats with the +/- a compare item gives them, and the value and the actions of the foot.
 * The card grows with its content, as the 2D one does. Under Liquid Glass it is the glass board the rule makes
 * of it — flat, with the kit's sheen and rim, and the rule's soft drops behind it.
 */
function SpatialItemInfo({
  id,
  item,
  compareTo,
  variant = "card",
  rarities,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  width,
}: SpatialItemInfoProps) {
  const controlId = id ?? `spatial-item-info-${React.useId()}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const inherited = material ?? parentMaterial;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const measureBase = useSpatialMeasure();
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const glass = colors.isGlass;
  // panel fills its container: the face it is mounted on, when there is one.
  const outer = useSpatialFrame();

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: controlId, kind: "panel", label: item.name });
    return () => unregisterMirror(controlId);
  }, [controlId, item.name, registerMirror, unregisterMirror]);

  // What the rule sets --rarity to, when the item has one its table knows: the painters read the rule through it.
  const colour = rarityColour(item.rarity, rarities);
  const reads = colour ? withVars(read, { "--rarity": colour }) : read;
  const metrics = itemInfoMetrics(variant, glass ? 0 : BUTTON.border);
  const boardWidth = width ?? (variant === "panel" && outer ? outer.width : ITEMINFO[variant].width);
  const spec: ItemInfoSpec = {
    name: item.name,
    icon: item.icon != null || item.iconImage != null,
    quantity: item.quantity,
    rarityLabel: rarityLabel(item.rarity, rarities),
    type: item.type,
    level: item.level,
    description: item.description,
    stats: item.stats,
    // The 2D component's formatValue: the value as "{value} coins" unless the app says otherwise.
    valueText: item.value != null ? (item.valueText ?? `${item.value}${ITEMINFO.valueSuffix}`) : undefined,
    compareTo,
    actions: item.actions,
  };
  const measure = React.useCallback(
    (text: string, role: "name" | "small" | "meta" | "button", maxWidth?: number) => {
      // The name is the rule's own size on its own line; small and meta are the kit's variants of the same
      // numbers (sm and xs on the kit's line); button is the label SpatialButton itself sets its width by, the
      // small button's (.gz-button--sm).
      if (role === "name") return measureTextBlock(text, { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: ITEMINFO.nameLine }, tokens.font.family, maxWidth);
      return measureBase(text, role === "small" ? "small" : role === "meta" ? "tiny" : "label-sm", maxWidth);
    },
    [tokens, measureBase],
  );
  const layout = React.useMemo(() => layoutItemInfo(boardWidth, spec, metrics, measure), [boardWidth, spec, metrics, measure]);
  const meta = [ ...(item.type ? [item.type] : []), ...(item.level != null ? [`Lv ${item.level}`] : []) ];
  const actions = (item.actions ?? []).map((action, i) => ({ ...action, box: layout.actions[i], id: `${controlId}-${action.id}` }));
  const size: [number, number] = [px(boardWidth), px(layout.height)];
  // Given a corner on the face it is mounted on, the card stands there, as tall as its content made it.
  const mount = useSpatialFrame();
  const at: [number, number, number] = box && mount ? mount.place({ x: box.x, y: box.y, width: boardWidth, height: layout.height }) : position;

  // The rule's own rarity wash and its 4px band, laid from the padding edge as the 2D background is. Under
  // Liquid Glass the surface paints the glass board the rule makes of it, and the compact card keeps the 4px
  // band of rarity the shared glass board's shadow does not give.
  const paintBoard = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // What cannot be read is named, never dropped: a band the reader cannot read throws, as a background does.
      const insetsOf = (words: string, what: string) => {
        const insets = cssInsetShadows(words, reads);
        if (!insets) throw new Error(`Goozz Spatial: "${words}" cannot be read as ${what}`);
        return insets;
      };
      if (glass) {
        if (variant !== "compact") return;
        paintInsetShadows(ctx, insetsOf(ITEMINFO_GLASS.compactBoxShadow, "the band of rarity the glass rule gives"), { x: 0, y: 0, w: boardWidth * k, h: layout.height * k }, k, tokens.radius.lg * k);
        return;
      }
      const line = tokens.border.thick * k;
      const face = { x: line, y: line, w: boardWidth * k - 2 * line, h: layout.height * k - 2 * line };
      paintBackground(ctx, ITEMINFO_LOOK.background, reads, face, k);
      paintInsetShadows(ctx, insetsOf(ITEMINFO_LOOK.boxShadow, "the board's band of rarity and drop"), face, k, (tokens.radius.lg - tokens.border.thick) * k);
    },
    [glass, variant, reads, boardWidth, layout.height, tokens.radius.lg, tokens.border.thick],
  );

  return (
    <SpatialMaterialContext.Provider value={inherited}>
      <group position={at} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: item.name }}>
        {glass && (
          // The soft drops of the glass rule fall behind the flat board (the rim is the surface's own).
          <SpatialCast size={size} radius={tokens.radius.lg} shadow={variant === "compact" ? ITEMINFO_GLASS.compactBoxShadow : ITEMINFO_GLASS.boardBoxShadow} />
        )}
        <SpatialSurface
          size={size}
          tone="surface"
          finish="plain"
          relief={glass ? "flat" : "raised"}
          depth={glass ? undefined : ITEMINFO_LOOK.drop}
          wall={colors.outline}
          band={0}
          border={glass ? 0 : tokens.border.thick}
          radius={tokens.radius.lg}
          fillAlpha={glass ? tokens.glass.board : undefined}
          animate={false}
          paint={paintBoard}
        >
          <ItemFace layout={layout} item={item} reads={reads} glass={glass} rarityLabelText={spec.rarityLabel} meta={meta} actions={actions} />
        </SpatialSurface>
      </group>
    </SpatialMaterialContext.Provider>
  );
}

export { SpatialItemInfo };
```

npm: `import { SpatialItemInfo } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialItemInfoAction, SpatialItemInfoStat, SpatialItemInfoItem } from "@0xtrou/goozz-ui/spatial"`
