var e=`import * as React from "react";
import { SpatialDailyReward, type SpatialDailyRewardDay } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Coin } from "@/docs/art";
import { Gem, Hoe } from "@/docs/art/game";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The calendar as a board, in design px, framed as the rule frames a board. */
const BOARD = { width: 600, height: 380 };
const STAGE = fitStage(BOARD.width, BOARD.height);

const DAY_MS = 86_400_000;

/** The calendar of the 2D demo: seven days, the last one big, a currency or an item each. */
const DAYS: SpatialDailyRewardDay[] = [
  { day: 1, reward: { currency: "coin", amount: 20 } },
  { day: 2, reward: { currency: "coin", amount: 30 } },
  { day: 3, reward: { currency: "coin", amount: 40 } },
  { day: 4, reward: { item: { id: "hoe", name: "Iron hoe", icon: <Hoe /> } } },
  { day: 5, reward: { currency: "gem", amount: 1 } },
  { day: 6, reward: { currency: "coin", amount: 80 } },
  { day: 7, reward: { currency: "gem", amount: 3 } },
];

const CURRENCIES = { coin: { label: "Coins", icon: <Coin /> }, gem: { label: "Gems", icon: <Gem /> } };

export default function SpatialDailyRewardDemo() {
  // Days 1 and 2 are claimed; today is day 3, ready to take.
  const [claimed, setClaimed] = React.useState<number[]>([1, 2]);
  const [canClaim, setCanClaim] = React.useState(true);
  const [nextClaimAt, setNextClaimAt] = React.useState<number | undefined>(undefined);
  const [status, setStatus] = React.useState("Today's reward is ready: claim day 3.");
  const currentDay = DAYS.find((d) => !claimed.includes(d.day))?.day;

  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={STAGE.orbit}>
      <GoozzConsole />
      <SpatialDailyReward
        id="demo-daily"
        days={DAYS}
        claimedDays={claimed}
        currentDay={currentDay}
        streak={claimed.length}
        currencies={CURRENCIES}
        canClaim={canClaim}
        nextClaimAt={nextClaimAt}
        onClaim={(day) => {
          setClaimed((list) => [...list, day.day]);
          setCanClaim(false);
          setNextClaimAt(Date.now() + DAY_MS);
          setStatus(\`Claimed day \${day.day}. The next reward comes in a day.\`);
        }}
        onCountdownEnd={() => {
          setCanClaim(true);
          setNextClaimAt(undefined);
          setStatus("A new reward is ready.");
        }}
        box={{ x: 0, y: 0, width: BOARD.width, height: BOARD.height }}
        position={STAGE.position}
        scale={STAGE.scale}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};