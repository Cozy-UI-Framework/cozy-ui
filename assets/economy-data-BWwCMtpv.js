var e=`// Sample currencies and shop items shared by the CurrencyBar and PurchaseDialog examples.
import type { Currency, Wallet } from "@/components/ui/economy-core";
import { DEFAULT_CURRENCIES } from "@/components/ui/economy-core";
import type { PurchaseItem } from "@/components/ui/purchase-dialog";
import { Coin, Grain } from "@/docs/art";
import { Gem, Lantern, Teapot } from "@/docs/art/game";

const Bolt = () => (
  <svg viewBox="0 0 32 32" aria-hidden>
    <path d="M18 3 7 18h8l-2 11 12-17h-8Z" fill="#8DB84A" stroke="var(--gz-outline)" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M17 8l-6 9" stroke="#E4F2C4" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CURRENCIES: Record<string, Currency> = {
  ...DEFAULT_CURRENCIES,
  energy: { label: "Energy", icon: <Bolt />, color: "#8DB84A" },
};

export const START_WALLET: Wallet = { coin: 1250, gem: 40, energy: 35 };

export type ShopData = { grant?: Wallet };

export const SHOP_ITEMS: PurchaseItem<ShopData>[] = [
  { id: "lantern", name: "Paper lantern", icon: <Lantern />, rarity: "rare", description: "Hang it by the door for the mid-autumn festival.", price: { currency: "coin", amount: 45 } },
  { id: "teapot", name: "Jade teapot", icon: <Teapot />, rarity: "epic", description: "Guests stay longer when it is on the table.", price: { currency: "coin", amount: 1320 } },
  { id: "rice", name: "Rice seeds", icon: <Grain />, rarity: "common", description: "Ten seeds in a paper bag. Plant in a flooded paddy.", quantity: 10, price: { currency: "coin", amount: 20 } },
  { id: "gems", name: "Pouch of gems", label: "Pouch of gems", icon: <Gem />, rarity: "legendary", description: "80 shiny gems for the festival market.", price: { real: "$4.99" }, data: { grant: { gem: 80 } } },
  { id: "gift", name: "Daily gift", icon: <Coin />, rarity: "uncommon", description: "A thank-you from the village. Come back tomorrow for another.", price: "free", data: { grant: { coin: 50 } } },
];
`;export{e as default};