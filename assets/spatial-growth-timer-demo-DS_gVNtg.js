var e=`import * as React from "react";
import { SpatialButton, SpatialGrowthTimer } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { CURRENCIES, START_WALLET } from "@/docs/examples/economy-data";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const ROW_Y = (k: number) => STAGE.floor + (STAGE.top - STAGE.floor) * (0.62 - k * 0.2);

const MINUTE = 60_000;
const start = () => {
  const now = Date.now();
  return {
    paddy: { startedAt: now, endsAt: now + 3 * MINUTE },
    bread: { startedAt: now, endsAt: now + 90_000 },
    tea: { startedAt: now, endsAt: now + 25_000 },
  };
};

export default function SpatialGrowthTimerDemo() {
  const [timers, setTimers] = React.useState(start);
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [paused, setPaused] = React.useState(false);
  const [status, setStatus] = React.useState("Rice paddy is growing. Speed it up, or pause it");
  const finish = (key: keyof ReturnType<typeof start>, name: string) => {
    setTimers((t) => ({ ...t, [key]: { ...t[key], endsAt: Date.now() } }));
    setStatus(\`\${name} is finished\`);
  };
  const cost = { currency: "coin", amount: 20 };
  const cannot = wallet.coin === undefined || wallet.coin < cost.amount;
  return (
    <SpatialDemoFrame toggles={[{ id: "pause", label: "Pause the paddy", checked: paused, onChange: setPaused }]} status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialGrowthTimer
        id="demo-timer-paddy"
        label="Rice paddy"
        startedAt={timers.paddy.startedAt}
        endsAt={timers.paddy.endsAt}
        paused={paused}
        speedUp={{ cost, label: "Speed up" }}
        wallet={wallet}
        currencies={CURRENCIES}
        position={[-0.45, ROW_Y(0), 0.02]}
        onSpeedUp={() => {
          setWallet((w) => ({ ...w, coin: (w.coin ?? 0) - cost.amount }));
          finish("paddy", "Rice paddy");
        }}
        onComplete={() => setStatus("Rice paddy is ready")}
      />
      <SpatialGrowthTimer
        id="demo-timer-bread"
        variant="bar"
        label="Bread"
        startedAt={timers.bread.startedAt}
        endsAt={timers.bread.endsAt}
        position={[0.2, ROW_Y(0), 0.02]}
        onComplete={() => setStatus("Bread is ready")}
      />
      <SpatialGrowthTimer
        id="demo-timer-tea"
        variant="chip"
        size="sm"
        label="Tea"
        startedAt={timers.tea.startedAt}
        endsAt={timers.tea.endsAt}
        position={[0.3, ROW_Y(1), 0.02]}
        onComplete={() => setStatus("Tea is ready")}
      />
      <SpatialButton id="demo-timer-reset" label={cannot ? "Coins are short" : "Start again"} variant="outline" width={0.5} position={[0.36, ROW_Y(2), 0.02]} onPress={() => (setTimers(start()), setWallet(START_WALLET), setStatus("Started again"))} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};