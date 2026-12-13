var e=`import * as React from "react";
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
        onCategoryChange={(id) => setStatus(\`Showing \${id === "all" ? "everything" : id}\`)}
        onBuy={(item) => {
          const cost = typeof item.price === "object" && "amount" in item.price ? item.price.amount : 0;
          setWallet((w) => ({ ...w, coin: (w.coin ?? 0) - cost }));
          setStatus(\`Bought \${item.name}\`);
        }}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};