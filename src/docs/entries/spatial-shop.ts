import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-shop",
  title: "Spatial Shop",
  file: "spatial-shop",
  section: "Game kit",
  order: 91,
  short: "3D Goozz shop: category tabs over a grid of cards for sale, each with its picture, name, price and buy button.",
  card: {
    what: "The kit's shop in depth: tabs for the categories, a grid of cards to buy, and a price that goes red when the wallet cannot cover it.",
    props: "items, wallet, currencies, categories, category, onBuy, onSelect, title, cardSize, columns, lowStock, sort, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz shop: the place to spend the wallet. Category tabs, All first, switch the grid of cards; each card shows its picture, name, price and a buy button. A card that the wallet cannot cover shows its price in the danger colour, and its button is disabled. Sold-out and owned cards say so. The shop takes the wallet and the items as data and reports the purchase; the game takes the money.",
  examples: [{ id: "spatial-shop-demo", description: "Four things for sale in two categories. Switch the tab, buy the lantern, try the teapot the wallet cannot cover, and take the free daily gift." }],
  usage: `import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>`,
  props: [
    { name: "items", type: "SpatialShopItem[]", default: "required", description: "{ id, name, label?, icon?, price, category?, discount?, stock?, soldOut?, owned?, disabled?, data? }. The price is one Price: a currency amount, a real price, or \"free\"." },
    { name: "wallet", type: "Wallet", default: "", description: "The currencies the buyer has. Without one every card can be bought." },
    { name: "currencies", type: "Record<string, Currency>", default: "", description: "The icons and names of the currencies, for the prices." },
    { name: "categories", type: "{ id, label }[]", default: "", description: "The tabs after All. Without them the cards are one grid." },
    { name: "allLabel", type: "string", default: "All", description: "The label of the first tab." },
    { name: "category / defaultCategory", type: "string", default: "all", description: "The tab shown: controlled, or uncontrolled." },
    { name: "onCategoryChange", type: "(id) => void", default: "", description: "Called when a tab is pressed." },
    { name: "onBuy", type: "(item) => void", default: "", description: "Called when a buy button is pressed for an item that can be bought." },
    { name: "onSelect", type: "(item) => void", default: "", description: "Called when a card's body is pressed. Without it, the body buys." },
    { name: "title", type: "string", default: "", description: "The heading above the shop." },
    { name: "emptyText", type: "string", default: "Nothing for sale right now", description: "Shown when a tab has nothing in it." },
    { name: "cardSize", type: "number", default: "168", description: "A card's width in design px; the grid fits as many as the tab is wide." },
    { name: "columns", type: "number", default: "", description: "The number of columns, instead of fitting them." },
    { name: "lowStock", type: "number", default: "5", description: "A stock at or under this is \"n left\" on the card." },
    { name: "sort", type: "(a, b) => number", default: "", description: "The order of the cards." },
    { name: "labels", type: "Partial<ShopLabels>", default: "the 2D strings", description: "Overrides any built-in string: buy, soldOut, owned, all, free, notEnough." },
    { name: "id / label / material", type: "string / string / \"plastic\" | \"glass\"", default: "auto / the title / inherits", description: "Stable id for SpatialA11yMirror; the name of the lists; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The cards are the rule's grid: auto-fill over the card width (168 px, or `cardSize`), 12 px across and 18 px between rows; the art is 62% of the card at most 120 px, the text gap 4 and the foot gap 6. The card's padding is the kit's space-3.",
    "Not carried: the featured row, the rarity edge and the ribbon, the badge, the bonus and the discount flags (the discount is read by the buy button's name only), the countdowns of a deal and of the restock, the pack amount, and the arrow keys between cards. A price with several currencies is not carried: one price per item.",
    "On the SpatialA11yMirror the tabs are a tab list; the cards are a list of listitems, each holding its body and its buy button. A card that cannot be bought keeps its disabled button on the mirror.",
  ],
};
