# Spatial Shop

3D shop: the place to spend the wallet. Category tabs, All first, switch the grid of cards; each card shows its picture, name, price and a buy button. A card that the wallet cannot cover shows its price in the danger colour, and its button is disabled. Sold-out and owned cards say so. The shop takes the wallet and the items as data and reports the purchase; the game takes the money.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-shop/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-shop`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialShop } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialShop
      items={items}
      wallet={wallet}
      currencies={CURRENCIES}
      categories={[{ id: "decor", label: "Decor" }, { id: "seeds", label: "Seeds" }]}
      onBuy={(item) => buy(item)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| items | `SpatialShopItem[]` | `required` | { id, name, label?, icon?, price, category?, discount?, stock?, soldOut?, owned?, disabled?, data? }. The price is one Price: a currency amount, a real price, or "free". |
| wallet | `Wallet` | – | The currencies the buyer has. Without one every card can be bought. |
| currencies | `Record<string, Currency>` | – | The icons and names of the currencies, for the prices. |
| categories | `{ id, label }[]` | – | The tabs after All. Without them the cards are one grid. |
| allLabel | `string` | `All` | The label of the first tab. |
| category / defaultCategory | `string` | `all` | The tab shown: controlled, or uncontrolled. |
| onCategoryChange | `(id) => void` | – | Called when a tab is pressed. |
| onBuy | `(item) => void` | – | Called when a buy button is pressed for an item that can be bought. |
| onSelect | `(item) => void` | – | Called when a card's body is pressed. Without it, the body buys. |
| title | `string` | – | The heading above the shop. |
| emptyText | `string` | `Nothing for sale right now` | Shown when a tab has nothing in it. |
| cardSize | `number` | `168` | A card's width in design px; the grid fits as many as the tab is wide. |
| columns | `number` | – | The number of columns, instead of fitting them. |
| lowStock | `number` | `5` | A stock at or under this is "n left" on the card. |
| sort | `(a, b) => number` | – | The order of the cards. |
| labels | `Partial<ShopLabels>` | `the 2D strings` | Overrides any built-in string: buy, soldOut, owned, all, free, notEnough. |
| id / label / material | `string / string / "plastic" \| "glass"` | `auto / the title / inherits` | Stable id for SpatialA11yMirror; the name of the lists; plastic or Liquid Glass. |
| position / rotation / scale / box / lift | `` | – | Placement, as every Spatial piece: in metres, or centred on a box of a board in design px. |

The cards are the rule's grid: auto-fill over the card width (168 px, or `cardSize`), 12 px across and 18 px between rows; the art is 62% of the card at most 120 px, the text gap 4 and the foot gap 6. The card's padding is the kit's space-3.

Not carried: the featured row, the rarity edge and the ribbon, the badge, the bonus and the discount flags (the discount is read by the buy button's name only), the countdowns of a deal and of the restock, the pack amount, and the arrow keys between cards. A price with several currencies is not carried: one price per item.

On the SpatialA11yMirror the tabs are a tab list; the cards are a list of listitems, each holding its body and its buy button. A card that cannot be bought keeps its disabled button on the mirror.

### Example

```tsx
import * as React from "react";
import { SpatialShop, type SpatialShopItem } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Coin, Grain } from "@/docs/art";
import { Lantern, Teapot } from "@/docs/art/game";
import { CURRENCIES, START_WALLET } from "@/docs/examples/economy-data";

/** The shop is three cards to a row (120 design px each) and its tabs and header: about 400 by 460 design px, framed as the rule frames a board. */
const FRAME = fitStage(400, 460);

const ITEMS: SpatialShopItem[] = [
  { id: "lantern", name: "Paper lantern", icon: <Lantern />, category: "decor", price: { currency: "coin", amount: 45 } },
  { id: "teapot", name: "Jade teapot", icon: <Teapot />, category: "decor", price: { currency: "coin", amount: 1320 } },
  { id: "rice", name: "Rice seeds", icon: <Grain />, category: "seeds", price: { currency: "coin", amount: 20 } },
  { id: "gift", name: "Daily gift", icon: <Coin />, category: "seeds", price: "free" },
];

export default function SpatialShopDemo() {
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [status, setStatus] = React.useState("Choose a tab, then buy something");
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <SpatialShop
        id="demo-shop"
        title="Village shop"
        items={ITEMS}
        wallet={wallet}
        currencies={CURRENCIES}
        categories={[{ id: "decor", label: "Decor" }, { id: "seeds", label: "Seeds" }]}
        cardSize={120}
        columns={3}
        position={FRAME.position}
        scale={FRAME.scale}
        onCategoryChange={(id) => setStatus(`Showing ${id === "all" ? "everything" : id}`)}
        onBuy={(item) => {
          const cost = typeof item.price === "object" && "amount" in item.price ? item.price.amount : 0;
          setWallet((w) => ({ ...w, coin: (w.coin ?? 0) - cost }));
          setStatus(`Bought ${item.name}`);
        }}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-shop.tsx)

```tsx
// The kit's shop with real depth (.gz-shop in components.css, glass.css, drawn in 2D by src/components/ui/shop.tsx): the
// category tabs over a grid of cards, each card a picture, a name, a price and a buy button. A card that cannot be
// afforded shows its price in the danger colour, and its buy button is disabled: pressing it does nothing. The grid is a
// list of rows on the mirror; each card is an item, and the tabs are a tab list. Not carried: the featured row, the
// rarity edge and the ribbon of a card, the countdowns of a deal and of the stock, and the arrow keys between cards.
import * as React from "react";
import { BUTTON } from "../button-state";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialIcon } from "../icon";
import { SpatialList } from "../list";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialPriceTag, usePriceTagSize } from "../price-tag";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialTabs, SpatialTabsTrigger } from "./spatial-tabs";
import { SpatialButton } from "./spatial-button";
import { SHOP_GAP, SHOP_GRID, SHOP_LABELS, shopArtSide, shopButtonText, shopItemState, type ShopItemState } from "../shop-state";
import { canAfford, isRealPrice, type Price, type Wallet } from "../economy-state";
import type { Currency } from "@/components/ui/economy-core";
import { useGoozzSpatialTheme } from "../theme";

/** One thing for sale, as the 2D ShopItem is, with a single price. */
export type SpatialShopItem<T = unknown> = {
  id: string;
  /** The name on the card. */
  name: string;
  /** Plain-text name for the mirror. Defaults to `name`. */
  label?: string;
  /** An icon node (one <svg>) or an image URL. */
  icon?: React.ReactNode | string;
  price: Price;
  category?: string;
  /** A discount in percent: the card says "-20%". */
  discount?: number;
  stock?: number;
  soldOut?: boolean;
  owned?: boolean;
  disabled?: boolean;
  data?: T;
};

export type SpatialShopCategory = { id: string; label: string };

export type SpatialShopProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  items: SpatialShopItem<T>[];
  /** The coins and gems the buyer has. Cards that cost more are shown in the danger colour and cannot be bought. */
  wallet?: Wallet;
  currencies?: Record<string, Currency>;
  /** The category tabs, after "All". Without them the cards are one grid. */
  categories?: SpatialShopCategory[];
  allLabel?: string;
  /** The tab shown: controlled by `category`, or uncontrolled from `defaultCategory`. */
  category?: string;
  defaultCategory?: string;
  onCategoryChange?: (id: string) => void;
  /** Called with the item when its buy button is pressed and the item can be bought. */
  onBuy?: (item: SpatialShopItem<T>) => void;
  /** Called when a card's body is pressed. Without it, the body buys. */
  onSelect?: (item: SpatialShopItem<T>) => void;
  /** The heading above the shop. */
  title?: string;
  /** Shown when there is nothing to sell. */
  emptyText?: string;
  /** A card's width in design px; the grid fits as many cards as the width holds. Default 168. */
  cardSize?: number;
  /** The number of columns, instead of fitting them to the width. */
  columns?: number;
  /** A stock at or under this is "n left" on the card. Default 5. */
  lowStock?: number;
  sort?: (a: SpatialShopItem<T>, b: SpatialShopItem<T>) => number;
  /** Override built-in text for translation: buy, soldOut, owned, all, free, notEnough. */
  labels?: Partial<typeof SHOP_LABELS>;
  /** Accessible name of the item lists. Defaults to the title, else "Shop". */
  label?: string;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the shop stands in the frame around it, in design px: its centre. `position` is then not read. */
  box?: SpatialBox;
  /** How far the shop stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/** The card's size: its width (from the grid), and the height every card of the grid takes. */
type CardLayout = { width: number; height: number; art: number; name: number; price: number; button: number };

/** One card: a picture, its name, its price and its buy button, in the card's own frame. */
function ShopCard<T>({
  id, item, layout, state, labels, currencies, wallet, material, onBuy, onSelect,
}: {
  id: string;
  item: SpatialShopItem<T>;
  layout: CardLayout;
  state: ShopItemState;
  labels: typeof SHOP_LABELS;
  currencies: Record<string, Currency>;
  wallet?: Wallet;
  material?: GoozzSpatialMaterial;
  onBuy: () => void;
  onSelect?: () => void;
}) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const name = item.label ?? item.name;
  const group = useSpatialGroup(`${id}-item`, name, "listitem");
  const real = isRealPrice(item.price) ? item.price : null;
  const isFree = item.price === "free";
  const buttonText = shopButtonText(real?.real, isFree, labels.buy, labels.free);
  const priceTag = usePriceTagSize(item.price, "sm", labels.free, material);
  const pad = tokens.space["3"];
  const body = useSpatialControl({ id: `${id}-body`, label: name, onPress: () => (onSelect ? onSelect() : onBuy()) });
  const { width, height } = layout;
  const buttonW = measure(buttonText, "label-sm").width + 2 * BUTTON.padX.sm;
  const sold = state.soldOut ? labels.soldOut : state.owned ? labels.owned : null;
  const showPrice = !real && !isFree && !state.soldOut && !state.owned;
  const artSide = layout.art;
  const nameTop = pad + artSide + SHOP_GAP.text;
  const priceTop = nameTop + layout.name + SHOP_GAP.foot;
  const buttonTop = height - pad - BUTTON.minHeight.sm;
  void px;
  return (
    <SpatialGroupContext.Provider value={group}>
      <SpatialSurface size={[width * px(1), height * px(1)]} finish="card" relief="raised" radius={tokens.radius.md} border={tokens.border.thin} band={0} handlers={body.pointerHandlers} focus={body.state.focused} name={`${id}-body`} userData={{ spatialLabel: name }}>
        {item.icon != null && (
          typeof item.icon === "string" ? null : <SpatialIcon icon={item.icon} size={artSide} at={{ x: width / 2, y: pad + artSide / 2 }} />
        )}
        <SpatialText variant="small" align="center" maxWidth={width - 2 * pad} box={{ x: pad, y: nameTop, width: width - 2 * pad, height: layout.name }}>{item.name}</SpatialText>
        {sold != null && <SpatialText variant="tiny" tone="muted" align="center" box={{ x: pad, y: priceTop, width: width - 2 * pad, height: layout.price }}>{sold}</SpatialText>}
        {showPrice && <SpatialPriceTag price={item.price} currencies={currencies} wallet={wallet} size="sm" material={material} at={{ x: (width - priceTag.width) / 2, y: priceTop + layout.price / 2 }} />}
        <SpatialButton id={`${id}-buy`} label={buttonText} variant={real ? "reward" : "success"} size="sm" disabled={!state.canBuy} onPress={onBuy} box={{ x: (width - buttonW) / 2, y: buttonTop, width: buttonW, height: BUTTON.minHeight.sm }} />
      </SpatialSurface>
    </SpatialGroupContext.Provider>
  );
}

/** The card layout of a grid: the width a card takes in `cols` columns of `width`, and the height every card takes. */
function cardLayoutFor(items: { name: string; price: Price }[], width: number, cols: number, measure: (text: string, variant: "small", maxWidth?: number) => { height: number }): CardLayout {
  const cardW = (width - (cols - 1) * SHOP_GRID.colGap) / cols;
  const artSide = shopArtSide(cardW, false);
  const pad = 12;
  // Every card of the grid takes the height of the tallest: the picture, the name, the price line, the button.
  const nameH = Math.max(0, ...items.map((i) => measure(i.name, "small", cardW - 2 * pad).height));
  const priceH = items.some((i) => i.price !== "free" && !isRealPrice(i.price)) ? measure("00000", "small").height : 0;
  const height = pad + artSide + SHOP_GAP.text + nameH + (priceH ? SHOP_GAP.foot + priceH : 0) + SHOP_GAP.foot + BUTTON.minHeight.sm + pad;
  return { width: cardW, height, art: artSide, name: nameH, price: priceH, button: BUTTON.minHeight.sm };
}

/** The grid of one category: its cards in rows, in a list on the mirror, in the frame it is given (the board's). */
function ShopGrid<T>({
  id, items, labels, currencies, wallet, cols, layout, lowStock, label, material, onBuy, onSelect, emptyText, width, measure, origin,
}: {
  /** Where the grid's top-left corner stands in the frame it is in (the board's), in design px. */
  origin: { x: number; y: number };
  id: string;
  items: SpatialShopItem<T>[];
  labels: typeof SHOP_LABELS;
  currencies: Record<string, Currency>;
  wallet?: Wallet;
  cols: number;
  layout: CardLayout;
  lowStock: number;
  label: string;
  material?: GoozzSpatialMaterial;
  onBuy: (item: SpatialShopItem<T>) => void;
  onSelect?: (item: SpatialShopItem<T>) => void;
  emptyText: string;
  width: number;
  measure: (text: string, variant: "small", maxWidth?: number) => { height: number };
}) {
  const list = useSpatialGroup(`${id}-list`, label, "list");
  if (items.length === 0) {
    return <SpatialText variant="small" tone="muted" align="center" box={{ x: origin.x, y: origin.y, width, height: measure(emptyText, "small").height }}>{emptyText}</SpatialText>;
  }
  const rows: SpatialShopItem<T>[][] = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  const total = rows.length * layout.height + (rows.length - 1) * SHOP_GRID.rowGap;
  return (
    <SpatialGroupContext.Provider value={list}>
      <SpatialScroller box={{ x: origin.x, y: origin.y, width, height: total }} scrollable={false}>
        <SpatialList items={rows} itemSize={layout.height + SHOP_GRID.rowGap} itemAcross={width} keyOf={(row) => row.map((i) => i.id).join("|")}>
          {(row, _r, rowBox) => (
            <>
              {row.map((item, c) => (
                <ShopCardAt
                  key={item.id}
                  box={{ x: c * (layout.width + SHOP_GRID.colGap), y: rowBox.y, width: layout.width, height: layout.height }}
                  id={`${id}-${item.id}`}
                  item={item}
                  layout={layout}
                  state={shopItemState(item, wallet === undefined || canAfford(item.price, wallet), lowStock)}
                  labels={labels}
                  currencies={currencies}
                  wallet={wallet}
                  material={material}
                  onBuy={() => onBuy(item)}
                  onSelect={onSelect ? () => onSelect(item) : undefined}
                />
              ))}
            </>
          )}
        </SpatialList>
      </SpatialScroller>
    </SpatialGroupContext.Provider>
  );
}

/** A card placed at its box of the row's frame. */
function ShopCardAt<T>(props: { box: SpatialBox; id: string; item: SpatialShopItem<T>; layout: CardLayout; state: ShopItemState; labels: typeof SHOP_LABELS; currencies: Record<string, Currency>; wallet?: Wallet; material?: GoozzSpatialMaterial; onBuy: () => void; onSelect?: () => void }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const { box, ...rest } = props;
  return (
    <group position={frame.place(box)}>
      <ShopCard {...rest} layout={{ ...rest.layout, width: box.width, height: box.height }} />
    </group>
  );
}

/**
 * 3D shop: the category tabs over a grid of cards for sale, each with its picture, name, price and buy button.
 */
function SpatialShop<T = unknown>({
  id,
  items,
  wallet,
  currencies = {},
  categories,
  allLabel,
  category: categoryProp,
  defaultCategory = "all",
  onCategoryChange,
  onBuy,
  onSelect,
  title,
  emptyText = "Nothing for sale right now",
  cardSize = SHOP_GRID.cardSize,
  columns,
  lowStock = 5,
  sort,
  labels: labelsProp,
  label,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialShopProps<T>) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L = { ...SHOP_LABELS, ...labelsProp };
  const generated = React.useId();
  const shopId = id ?? `spatial-shop-${generated}`;
  const [inner, setInner] = React.useState(defaultCategory);
  const category = categoryProp !== undefined ? categoryProp : inner;
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const name = label ?? title ?? "Shop";
  const tabs = categories?.length ? [{ id: "all", label: allLabel ?? L.all }, ...categories] : [];
  const setCategory = (next: string) => {
    if (categoryProp === undefined) setInner(next);
    onCategoryChange?.(next);
  };
  const forTab = (tab: string) => {
    const shown = items.filter((i) => tab === "all" || i.category === tab);
    return sort ? [...shown].sort(sort) : shown;
  };
  const cols = columns ?? 3;
  const boardWidth = cols * cardSize + (cols - 1) * SHOP_GRID.colGap;
  const titleH = title != null ? measure(title, "title").height : 0;
  const gap = tokens.space["3"];
  // The tray of the tabs: a label line with the space of its own padding round it, as the tabs stand.
  const tabsH = tabs.length > 0 ? measure("Ag", "label").height + 6 * tokens.space["3"] : 0;
  // The board's height holds the tallest tab's rows, so the board does not change when a tab is pressed.
  const layout = cardLayoutFor(items, boardWidth, cols, measure);
  const tallest = Math.max(1, ...(tabs.length ? tabs.map((t) => forTab(t.id).length) : [items.length]));
  const rowsMax = Math.ceil(tallest / cols);
  const gridH = rowsMax * layout.height + (rowsMax - 1) * SHOP_GRID.rowGap;
  const boardH = (title != null ? titleH + gap : 0) + tabsH + (tabs.length ? 2 * gap : 0) + gridH;
  const yTabs = (title != null ? titleH + gap : 0);
  const yGrid = yTabs + tabsH + (tabs.length ? 2 * gap : 0);
  const noGrid = items.length === 0 ? measure(emptyText, "small").height : 0;
  void noGrid;

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialSurface size={[boardWidth * px(1), boardH * px(1)]} finish="none" relief="flat" border={0} band={0} name={shopId} userData={{ spatialLabel: name }}>
        {title != null && <SpatialText variant="title" align="center" box={{ x: 0, y: 0, width: boardWidth, height: titleH }}>{title}</SpatialText>}
        {tabs.length > 0 && (
          <TabBar id={`${shopId}-tabs`} label={`${name} categories`} tabs={tabs} value={category} onChange={setCategory} box={{ x: 0, y: yTabs, width: boardWidth, height: tabsH }} material={material} />
        )}
        <ShopGridAt
          id={`${shopId}-${category}`}
          items={forTab(category)}
          labels={L}
          currencies={currencies}
          wallet={wallet}
          cols={cols}
          layout={layout}
          lowStock={lowStock}
          label={name}
          material={material}
          onBuy={(item) => { if (!isBuyable(item, wallet)) return; onBuy?.(item); }}
          onSelect={onSelect}
          emptyText={emptyText}
          box={{ x: 0, y: yGrid, width: boardWidth, height: gridH }}
          measure={measure}
        />
      </SpatialSurface>
    </group>
  );
}

/** The tabs of the categories, in the board's frame at their box. */
function TabBar({ id, label, tabs, value, onChange, box, material }: { id: string; label: string; tabs: SpatialShopCategory[]; value: string; onChange: (id: string) => void; box: SpatialBox; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place({ x: box.x, y: box.y, width: box.width, height: box.height }, 0)}>
      <SpatialTabs id={id} label={label} value={value} onValueChange={onChange} material={material}>
        {tabs.map((t) => <SpatialTabsTrigger key={t.id} value={t.id} label={t.label} />)}
      </SpatialTabs>
    </group>
  );
}

/** The grid placed at its box of the board's frame; its width is the board's column span. */
function ShopGridAt<T>(props: Omit<React.ComponentProps<typeof ShopGrid<T>>, "width" | "origin"> & { box: SpatialBox }) {
  const { box, ...rest } = props;
  return <ShopGrid {...rest} origin={{ x: box.x, y: box.y }} width={box.width} />;
}

/** Whether an item can be bought: the state's rule, from the wallet and the item's own flags. */
function isBuyable<T>(item: SpatialShopItem<T>, wallet?: Wallet): boolean {
  return shopItemState(item, wallet === undefined || canAfford(item.price, wallet), 0).canBuy;
}

export { SpatialShop };
```

npm: `import { SpatialShop } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialShopItem, SpatialShopCategory } from "@0xtrou/goozz-ui/spatial"`
