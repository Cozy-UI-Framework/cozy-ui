var e=`// The kit's item card with real depth (.gz-iteminfo in components.css, its Liquid Glass half in glass.css, drawn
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
  /** Price or value; the value line is "{value} coins" unless \`valueText\` says otherwise. */
  value?: number;
  /** The value line's own words, in place of the 2D component's formatValue (a React node is a DOM piece). */
  valueText?: string;
  /** The item's own buttons, as the 2D actions are. */
  actions?: SpatialItemInfoAction[];
  /** Every action is disabled while the item is (the 2D item.disabled). */
  disabled?: boolean;
};

export type SpatialItemInfoProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. The actions take \`\${id}-\${action.id}\`. */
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
   * corner (useSpatialFrame): how the content of a floating layer is placed. Without it the card stands at \`position\`.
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
    if (!ink) throw new Error(\`Goozz Spatial: "\${words}" cannot be read as a colour of the item card\`);
    return ink;
  };
  if (!frame) return null;
  const family = tokens.font.family;
  // .gz-iteminfo__name: the rule's own size (md) on its own line (1.25), the ×n after it in --gz-text-muted.
  const nameStyle = { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: ITEMINFO.nameLine };
  // The board's small text: .gz-iteminfo's font-size (sm) on the kit's own line, what variant "small" resolves to.
  const smallStyle = { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight };
  const qtyText = layout.qty ? \`\${ITEMINFO.quantityPrefix}\${item.quantity}\` : null;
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
              if (!well) throw new Error(\`Goozz Spatial: "\${ITEMINFO_ICON.boxShadow}" cannot be read as the well of the icon tile\`);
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
        <SpatialText key={\`\${box.x}-\${i}\`} variant="tiny" tone="muted" box={box}>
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
                <React.Fragment key={\`\${row.label.x}-\${i}\`}>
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
                          if (!ink) throw new Error(\`Goozz Spatial: cannot read the colour of a compare delta\`);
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
          {item.valueText ?? \`\${item.value}\${ITEMINFO.valueSuffix}\`}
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
  const controlId = id ?? \`spatial-item-info-\${React.useId()}\`;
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
    valueText: item.value != null ? (item.valueText ?? \`\${item.value}\${ITEMINFO.valueSuffix}\`) : undefined,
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
  const meta = [ ...(item.type ? [item.type] : []), ...(item.level != null ? [\`Lv \${item.level}\`] : []) ];
  const actions = (item.actions ?? []).map((action, i) => ({ ...action, box: layout.actions[i], id: \`\${controlId}-\${action.id}\` }));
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
        if (!insets) throw new Error(\`Goozz Spatial: "\${words}" cannot be read as \${what}\`);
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
`;export{e as default};