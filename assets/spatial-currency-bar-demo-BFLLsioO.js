var e=`import * as React from "react";
import { SpatialButton, SpatialCurrencyBar } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { CURRENCIES, START_WALLET } from "./economy-data";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
/** The bar stands in the upper half of what the camera shows, the buttons under it. */
const BAR_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.66, 0.02];
const BUTTONS_Y = STAGE.floor + (STAGE.top - STAGE.floor) * 0.26;
const COLUMNS = [-0.5, 0, 0.5];
/** The column of chips stands at the left of the wall and the buttons in a column at the right: three chips stacked are as tall as the wall shows. */
const MIDDLE = (STAGE.floor + STAGE.top) / 2;
const COLUMN_AT: [number, number, number] = [-0.5, MIDDLE, 0.02];
/** Where the three buttons stand: in a row under the bar, or in a column beside the stacked chips. */
const buttonAt = (index: number, vertical: boolean): [number, number, number] => (vertical ? [0.5, MIDDLE + (1 - index) * 0.22, 0.02] : [COLUMNS[index], BUTTONS_Y, 0.02]);

export default function SpatialCurrencyBarDemo() {
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const [vertical, setVertical] = React.useState(false);
  const [status, setStatus] = React.useState("Press a chip, a +, or a button below");
  const add = (id: string, amount: number) => setWallet((w) => ({ ...w, [id]: Math.max(0, Math.min(id === "energy" ? 60 : Infinity, (w[id] ?? 0) + amount)) }));

  return (
    <SpatialDemoFrame
      toggles={[{ id: "vertical", label: "Vertical", checked: vertical, onChange: setVertical }]}
      status={status}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialCurrencyBar
        id="demo-wallet"
        wallet={wallet}
        currencies={CURRENCIES}
        caps={{ energy: 60 }}
        addable={["coin", "gem"]}
        orientation={vertical ? "vertical" : "horizontal"}
        position={vertical ? COLUMN_AT : BAR_AT}
        onAdd={(id) => {
          add(id, id === "energy" ? 10 : 100);
          setStatus(\`Added to \${CURRENCIES[id]?.label ?? id}\`);
        }}
        onCurrencySelect={(id) => setStatus(\`Opened the shop on \${CURRENCIES[id]?.label ?? id}\`)}
        highlight={highlight}
        onHighlightEnd={() => setHighlight(null)}
      />
      <SpatialButton id="demo-wallet-earn" label="Earn 50 coins" variant="success" width={0.42} position={buttonAt(0, vertical)} onPress={() => (add("coin", 50), setStatus("Earned 50 coins"))} />
      <SpatialButton id="demo-wallet-spend" label="Spend 300" variant="outline" width={0.42} position={buttonAt(1, vertical)} onPress={() => (add("coin", -300), setStatus("Spent 300 coins"))} />
      <SpatialButton id="demo-wallet-short" label="Not enough" variant="destructive" width={0.42} position={buttonAt(2, vertical)} onPress={() => (setHighlight("gem"), setStatus("Not enough gems"))} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};