var e=`import * as React from "react";
import { SpatialButton, SpatialPurchaseDialog, type SpatialPurchaseItem } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Coin } from "@/docs/art";
import { Gem } from "@/docs/art/game";

/** The trigger on the console's wall, in metres, and how wide it is. The dialog is a floating board in front of the camera. */
const TRIGGER = { x: -0.42, y: 0.36, width: 0.42 };

const CHARM: SpatialPurchaseItem = {
  id: "charm",
  name: "Lucky charm",
  description: "A little charm for a good harvest.",
  icon: <Coin />,
  price: { currency: "coin", amount: 12 },
  rarity: "rare",
};

const CURRENCIES = {
  coin: { label: "Coins", icon: <Coin /> },
  gem: { label: "Gems", icon: <Gem /> },
};

export default function SpatialPurchaseDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [wallet, setWallet] = React.useState({ coin: 120, gem: 0 });
  const [status, setStatus] = React.useState("Press Buy lucky charm to open the purchase.");

  return (
    <SpatialDemoFrame status={status} camera={{ position: [0.1, 0.5, 1.55], fov: 38 }} target={[0, 0.3, 0]} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialPurchaseDialog
        trigger={<SpatialButton id="demo-purchase-trigger" label="Buy lucky charm" width={TRIGGER.width} position={[TRIGGER.x, TRIGGER.y, 0.02]} />}
        item={CHARM}
        currencies={CURRENCIES}
        wallet={wallet}
        maxQuantity={20}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setStatus("Closed without buying.");
        }}
        onQuantityChange={(next) => {
          setStatus(\`Quantity \${next}: \${next * 12} coins.\`);
        }}
        onConfirm={(item, count) => {
          const cost = (item.price as { amount: number }).amount * count;
          setWallet((w) => ({ ...w, coin: w.coin - cost }));
          setStatus(\`Bought \${count}× \${item.label ?? item.name}.\`);
        }}
        onGetMore={() => setStatus("Opening the shop for more coins.")}
        // The board is taller than the view at the dialog's own distance: it stands a little farther, so all of it shows.
        distance={2.6}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};