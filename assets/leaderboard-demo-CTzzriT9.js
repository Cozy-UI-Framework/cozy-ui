var e=`import * as React from "react";
import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard";
import { makeEntries } from "./leaderboard-data";

const PERIODS = [{ id: "day", label: "Today" }, { id: "week", label: "Week" }, { id: "all", label: "All time" }];
const seed: Record<string, number> = { day: 1, week: 2, all: 3 };
// Week: the player is 12th, below the fold. All time: they are far outside the list.
const meRank: Record<string, number> = { day: 5, week: 12, all: 0 };
const OUTSIDE: LeaderboardEntry = { id: "me", rank: 1284, name: "Sam", score: 3_120, delta: 40, subtitle: "Level 12" };

export default function Demo() {
  const [period, setPeriod] = React.useState("week");
  const [loading, setLoading] = React.useState(false);
  const [count, setCount] = React.useState(14);
  const [picked, setPicked] = React.useState("");

  const change = (id: string) => {
    setPeriod(id); setCount(14); setLoading(true);
    setTimeout(() => setLoading(false), 700);
  };
  const entries = loading ? [] : makeEntries(1, count, seed[period], meRank[period]);

  return (
    <div className="grid w-full gap-3">
      <Leaderboard
        title="Harvest ranking"
        entries={entries}
        currentPlayerId="me"
        currentPlayer={period === "all" ? OUTSIDE : undefined}
        periods={PERIODS}
        period={period}
        onPeriodChange={change}
        loading={loading}
        hasMore={count < 32}
        onLoadMore={() => setCount((c) => c + 6)}
        onSelect={(e) => setPicked(\`\${e.name}, rank \${e.rank}\`)}
        maxHeight={520}
        formatScore={(n) => \`\${new Intl.NumberFormat("en").format(n)} pts\`}
      />
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{picked || "Scroll the list: your row stays pinned until it comes into view."}</p>
    </div>
  );
}
`;export{e as default};