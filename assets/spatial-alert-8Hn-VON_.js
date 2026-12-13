var e=`// The kit's alert with real depth (.gz-alert in components.css, drawn in 2D by src/components/ui/alert.tsx): an
// inline notice board in --gz-border-thick and --gz-radius-lg on its 4px drop of outline, one of the kit's
// glyphs at its left in the ink the variant sets, the title (md on a 1.35 line) and the muted description (sm)
// beside it in the rule's own grid. Its face in plastic is the satin dome over the variant's --tone, and under
// Liquid Glass a flat board the glass rule tints at --gz-glass-board, its two float shadows cast behind it. It
// is no control: nothing presses it, and it is read on the mirror the moment it appears, as role="alert" is.
import * as React from "react";
import { withVars } from "../css";
import { paintBackground } from "../gradient";
import { paintGlyph, type SpatialGlyphName } from "../paint";
import { useOptionalSpatialContext } from "../input";
import type { GoozzSpatialMaterial } from "../material";
import {
  ALERT,
  ALERT_GLASS,
  ALERT_ICON_ROLE,
  ALERT_PLASTIC,
  ALERT_TONE,
  ALERT_TONE_WORDS,
  alertBoxes,
  alertHeight,
  type AlertVariant,
} from "../alert-state";
import { SpatialCast } from "../cast";
import { SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialAlertProps = {
  /** The title of the alert (.gz-alert__title, size-md on a 1.35 line). It names the alert for a screen reader. */
  title: string;
  /** The line under the title (.gz-alert__description, size-sm in --gz-text-muted). */
  description?: string;
  /** One of the kit's glyphs, as the 2D alert is given an svg child: \`.gz-alert > svg\`, 28px, in --icon. */
  glyph?: SpatialGlyphName;
  /** .gz-alert--*: the tone of the board and the ink of its glyph. Default is the plain surface board. */
  variant?: AlertVariant;
  /**
   * The width of the board, in design px. The 2D alert fills its container; the docs page caps it at max-w-md,
   * 448px, which is the default here.
   */
  width?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the alert stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px: as big as the box. \`position\` and \`width\` are then not read.
   */
  box?: SpatialBox;
  /** How far the alert stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/**
 * 3D alert, the .gz-alert of the kit with real depth: the four variants on their own tints, the glyph in
 * --icon at the words' left, the 4px drop of outline under the board in plastic and a flat glass board under
 * Liquid Glass.
 */
function SpatialAlert({
  title,
  description,
  glyph,
  variant = "default",
  width = 448,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialAlertProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const glass = colors.isGlass;
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const alertId = \`spatial-alert-\${React.useId()}\`;

  // .gz-alert: border var(--gz-border-thick) solid var(--gz-outline); glass.css: border-width 0.
  const border = glass ? 0 : tokens.border.thick;
  const padY = tokens.space["3"];
  const padX = tokens.space["4"];
  // .gz-alert: \`gap: 2px var(--gz-space-3)\` — the words begin past the glyph with the rule's gap between.
  const columnGap = tokens.space["3"];
  // .gz-alert__title: font-size var(--gz-font-size-md), line-height 1.35; .gz-alert__description: sm.
  const titleBlock = measure(title, "alert");
  const descriptionBlock = description ? measure(description, "small") : null;
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const each = px(1);
  const size: [number, number] = placed.size ?? [px(width), px(alertHeight(titleBlock, descriptionBlock, padY, border))];
  const boardWidth = size[0] / each;
  const boardHeight = size[1] / each;
  const at = alertBoxes(boardWidth, titleBlock, descriptionBlock, Boolean(glyph), padY, padX, columnGap, border);
  // .gz-alert__title has all the room between the glyph and the padding; the description sits on the second row.
  const atWidth = at.title.width;

  // The rule sets --tone on the board; the painter reads its words through it.
  const reads = withVars(read, { "--tone": ALERT_TONE_WORDS[variant] });
  // The ink the variant gives its glyph (.gz-alert > svg { color: var(--icon) }), as the theme names the colour.
  const ink = { outline: colors.outline, success: colors.success, info: colors.info, danger: colors.danger }[ALERT_ICON_ROLE[variant]];

  // The face the rule paints in plastic: the dome over --tone, and the glyph in --icon. Under Liquid Glass the
  // surface paints the tint, the sheen and the rim the glass rule gives, and the glyph is all this paints.
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!glass) {
        const pad = { x: border * k, y: border * k, w: (boardWidth - 2 * border) * k, h: (boardHeight - 2 * border) * k };
        paintBackground(ctx, ALERT_PLASTIC.background, reads, pad, k);
      }
      if (glyph) paintGlyph(ctx, k, glyph, at.glyph.x + ALERT.icon / 2, at.glyph.y + ALERT.icon / 2, ALERT.icon, ink);
    },
    [glass, border, boardWidth, boardHeight, reads, glyph, at.glyph.x, at.glyph.y, ink],
  );

  // The board is read the moment it is there, as the 2D role="alert" is: its title, and the line under it.
  React.useEffect(() => {
    registerMirror?.({ id: alertId, kind: "alert", label: title, description });
    return () => unregisterMirror?.(alertId);
  }, [alertId, title, description, registerMirror, unregisterMirror]);

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={alertId}>
      {glass && (
        // glass.css, the panels row: box-shadow var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3),
        // 0 2px 6px rgb(0 0 0 / 0.06) — the rim is the surface's own; the two float shadows fall behind the board.
        <SpatialCast size={size} radius={tokens.radius.lg} shadow={ALERT_GLASS.drop} />
      )}
      <SpatialSurface
        size={size}
        tone={ALERT_TONE[variant]}
        material={material}
        finish="plain"
        relief={glass ? "flat" : "raised"}
        // .gz-alert: 0 4px 0 var(--gz-outline) — the drop is the outline, as on every block whose wall it names.
        depth={ALERT.drop}
        wall={colors.outline}
        band={0}
        border={border}
        radius={tokens.radius.lg}
        animate={false}
        paint={paint}
      >
        {/* .gz-alert__title: md on a 1.35 line, in --gz-text. */}
        <SpatialText variant="alert" box={{ x: at.title.x, y: at.title.y, width: atWidth, height: titleBlock.height }} maxWidth={atWidth}>
          {title}
        </SpatialText>
        {/* .gz-alert__description: the second row, size-sm in --gz-text-muted. */}
        {description && descriptionBlock && at.description && (
          <SpatialText variant="small" tone="muted" box={{ x: at.description.x, y: at.description.y, width: atWidth, height: descriptionBlock.height }} maxWidth={atWidth}>
            {description}
          </SpatialText>
        )}
      </SpatialSurface>
    </group>
  );
}

export { SpatialAlert };
`;export{e as default};