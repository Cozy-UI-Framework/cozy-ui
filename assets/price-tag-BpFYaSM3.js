var e=`// The kit's price tag with real depth (.gz-price in components.css, PriceTag in src/components/ui/economy-core.tsx): the
// currency's icon, an old price struck out, and the amount, which turns danger when the wallet cannot cover it. It is
// a piece of a board, not a board: it stands where \`at\` says on the face it is on (its left edge, its vertical
// centre), and \`usePriceTagSize\` tells a board how much room it takes so the board can lay out round it.
import * as React from "react";
import type { Currency } from "@/components/ui/economy-core";
import { SpatialIcon } from "./icon";
import { SpatialImage } from "./image";
import { SpatialPaint } from "./paint-plane";
import { canAfford, type Price, type Wallet } from "./economy-state";
import { PRICE_FONT, PRICE_RULE, layoutPrice, priceParts, type PriceTagSize } from "./price-tag-state";
import { useSpatialFrame, type SpatialBox } from "./surface";
import { SpatialText, useSpatialMeasure } from "./text";
import type { SpatialTextStyle } from "./text-style";
import { useGoozzSpatialTheme } from "./theme";
import type { GoozzSpatialMaterial } from "./material";

export type SpatialPriceTagProps = {
  price: Price;
  /** Currency definitions by id (label, icon, color), as the 2D \`Currency\`. */
  currencies: Record<string, Currency>;
  /** Marks the amount danger when the wallet does not cover the price. */
  wallet?: Wallet;
  size?: PriceTagSize;
  /** Text for free items. Default "Free". */
  freeLabel?: string;
  /** Where the tag stands on the face it is on, in design px: its left edge \`x\` and its vertical centre \`y\`. */
  at: { x: number; y: number };
  lift?: number;
  material?: GoozzSpatialMaterial;
};

const style = (size: number, theme: ReturnType<typeof useGoozzSpatialTheme>): SpatialTextStyle => ({ size, weight: theme.tokens.font.weightRegular, lineHeight: PRICE_RULE.lineHeight });

/** How wide and tall a price tag is for these props: what a board needs to lay out round it. */
export function usePriceTagSize(price: Price, size: PriceTagSize = "md", freeLabel = "Free", material?: GoozzSpatialMaterial) {
  const theme = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const parts = priceParts(price, freeLabel);
  const u = PRICE_FONT[size];
  const layout = layoutPrice(size, parts, parts.was !== null ? measure(parts.was, style(u * PRICE_RULE.wasEm, theme)).width : 0, measure(parts.amount, style(u, theme)).width);
  return { width: layout.width, height: layout.height, layout, parts };
}

/** A price tag on the face it is on. */
function SpatialPriceTag({ price, currencies, wallet, size = "md", freeLabel = "Free", at, lift = 1, material }: SpatialPriceTagProps) {
  const theme = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const { layout, parts } = usePriceTagSize(price, size, freeLabel, material);
  const u = PRICE_FONT[size];
  const short = wallet !== undefined && !canAfford(price, wallet);
  const currency = parts.icon !== null ? currencies[parts.icon] : undefined;
  const origin = { x: at.x, y: at.y - layout.height / 2 };
  const moved = (box: SpatialBox): SpatialBox => ({ x: origin.x + box.x, y: origin.y + box.y, width: box.width, height: box.height });
  const strike = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!layout.strike) return;
      ctx.fillStyle = theme.colors.textMuted;
      ctx.fillRect(0, 0, layout.strike.width * k, layout.strike.height * k);
    },
    [layout.strike, theme.colors.textMuted],
  );
  if (!frame) return null;
  const centre = (box: SpatialBox) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
  return (
    <>
      {layout.icon && currency?.icon != null && typeof currency.icon === "string" && (
        <group position={frame.place(moved(layout.icon), lift)}>
          <SpatialImage src={currency.icon} fit="contain" size={layout.icon} />
        </group>
      )}
      {layout.icon && currency?.icon != null && typeof currency.icon !== "string" && <SpatialIcon icon={currency.icon} size={layout.icon.width} at={centre(moved(layout.icon))} lift={lift} material={material} />}
      {layout.was && parts.was !== null && (
        <SpatialText variant={style(u * PRICE_RULE.wasEm, theme)} tone="muted" box={moved(layout.was)} lift={lift}>
          {parts.was}
        </SpatialText>
      )}
      {layout.strike && (
        <group position={frame.place(moved(layout.strike), lift)}>
          <SpatialPaint size={layout.strike} paint={strike} />
        </group>
      )}
      <SpatialText variant={style(u, theme)} tone={short ? "danger" : "auto"} box={moved(layout.amount)} lift={lift}>
        {parts.amount}
      </SpatialText>
    </>
  );
}


export { SpatialPriceTag };
`;export{e as default};