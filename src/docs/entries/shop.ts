import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "shop", title: "Shop", file: "shop", extraFiles: ["game-core", "economy-core", "button"], dependencies: ["radix-ui", "class-variance-authority"],
  description: "An in-game store grid: category tabs, a featured deal row with countdowns, discounts, low stock, sold-out and owned states, a wallet check that greys out what the player cannot afford, and currency packs for real money. It only draws the shop. Your game keeps the wallet and the stock, and charges the player from the `onBuy` event.",
  examples: [
    { id: "shop-demo", description: "A village general store. Buying updates a local wallet with `spend()`; the corn is 20% off, the banana sapling is low on stock, the pumpkin is sold out, the watering can is owned, and the teapot is too expensive (red price, disabled Buy). Arrow keys move between cards, Enter buys." },
    { id: "shop-gems", title: "Gem packs for real money", description: "`kind: \"pack\"` items with a `{ real: \"$4.99\" }` price show a big amount, a bonus ribbon and the price on the button. `tag` adds a ribbon such as \"Best value\"; `featured` lifts the starter bundle into a wide card." },
    { id: "shop-custom", title: "Controlled, sorted and translated", description: "A controlled `category`, `sort`, a fixed `columns` count, localized `labels` and `renderItem` for the card body. `onSelect` takes over card clicks (for a detail view), so only the Buy button buys." },
  ],
  usage: `import { Shop } from "@/components/ui/shop"\nimport { spend } from "@/components/ui/economy-core"\n\nconst [wallet, setWallet] = useState({ coin: 1250, gem: 40 })\n\n<Shop\n  title="General store"\n  wallet={wallet}\n  items={[\n    { id: "rice", name: "Rice seeds", icon: <Grain />, price: { currency: "coin", amount: 20 } },\n    { id: "moon", name: "Moon gem", icon: <Gem />, price: { currency: "gem", amount: 25 }, rarity: "legendary", stock: 3 },\n  ]}\n  onBuy={(item) => setWallet((w) => spend(w, item.price) ?? w)}\n/>`,
  props: [
    { name: "items", type: "ShopItem<T>[]", default: "", description: "{ id, name, label?, icon?, description?, price, rarity?, category?, badge?, discount?, stock?, soldOut?, owned?, limit?, endsAt?, featured?, kind?, amount?, bonus?, tag?, disabled?, data? }. `price` is a `Price` or an array of prices that are all paid. `icon` is a React node or an image URL." },
    { name: "wallet", type: "Wallet", default: "", description: "What the player has. Items the wallet cannot cover get a red price and a disabled Buy button (the card stays selectable). Without it nothing is greyed out." },
    { name: "currencies", type: "Record<string, Currency>", default: "DEFAULT_CURRENCIES", description: "Names and icons of your currencies (coins and gems by default)." },
    { name: "categories", type: "{ id, label, icon? }[]", default: "", description: "Tabs. An \"All\" tab is added first. Items match by `category`." },
    { name: "category / defaultCategory / onCategoryChange", type: "string / string / (id) => void", default: '"all"', description: "Control the open tab. Use \"all\" for the first tab." },
    { name: "allLabel", type: "ReactNode", default: '"All"', description: "Text of the first tab." },
    { name: "onBuy", type: "(item) => void", default: "", description: "Buy was pressed. Only called for items that can be bought (not sold out, owned, disabled or too expensive). Takes the money in your game." },
    { name: "onSelect", type: "(item) => void", default: "", description: "The card body was clicked or Enter was pressed on it, e.g. to open details. Works for every item. If you do not set it, clicking the card buys." },
    { name: "title / headerEnd", type: "ReactNode", default: "", description: "Header text and a slot at its end, e.g. a `CurrencyBar`." },
    { name: "refreshAt", type: "number", default: "", description: "Epoch ms of the next stock refresh. The header shows \"New stock in 3h 12m\" until then." },
    { name: "item.endsAt", type: "number", default: "", description: "Epoch ms when a deal ends. The card counts down and hides the countdown once the time has passed." },
    { name: "cardSize / columns", type: "number", default: "168 / auto", description: "Minimum card width in px (cards grow to fill the row), or a fixed column count (it falls back to `cardSize` on narrow containers). Cards in a row share one height." },
    { name: "lowStock", type: "number", default: "5", description: "Shows \"3 left\" when `stock` is at or below this." },
    { name: "sort", type: "(a, b) => number", default: "items order", description: "Sort function for the featured row and the grid." },
    { name: "renderItem", type: "(item, state) => ReactNode", default: "", description: "Replace the inside of the card body. `state` is { soldOut, owned, affordable, canBuy, lowStock, featured }. Keep it non-interactive; the price and Buy button stay." },
    { name: "labels", type: "Partial<ShopLabels>", default: "English", description: "buy, soldOut, owned, all, free, left(n), newStockIn(time), endsIn(time), bonus(bonus), discount(percent), notEnough, was." },
    { name: "emptyText / rarities / label", type: "ReactNode / Record<string, RarityConfig> / string", default: '"Nothing for sale right now"', description: "Empty message, your own rarity set, and the accessible name of the list (defaults to the title)." },
  ],
  notes: [
    "The Buy button reads \"Buy\" with the price shown above it. Real-money prices and free items put the price (or \"Free\") on the button instead, so a pack always says what it will charge.",
    "Cards use a roving tabindex: Tab enters the grid once, arrow keys, Home and End move between cards, Enter buys or selects. Sold-out and owned cards say so to screen readers. Announcing a purchase (toast, aria-live) is up to your game.",
    "Goozz UI never charges real money. For `{ real: \"$4.99\" }` items, call your store SDK (App Store, Google Play, Stripe) from `onBuy`.",
  ],
};
