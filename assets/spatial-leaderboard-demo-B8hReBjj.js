var e=`import * as React from "react";
import { SpatialLeaderboard, type SpatialLeaderboardEntry } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { MEASURED_STAND, MeasuredBoard } from "@/docs/spatial/stage-measure";

/** The camera: 1.5 m in front of the board's centre; the board is fitted by the stage rule for what it draws (MeasuredBoard). */
const FRAME = fitStage(1, 1, { centre: MEASURED_STAND, distance: 1.5 });

const PLAYERS: SpatialLeaderboardEntry[] = [
  { id: "ada", rank: 1, name: "Ada", score: 12450, delta: 2, subtitle: "Level 12" },
  { id: "ren", rank: 2, name: "Ren", score: 11030, delta: -1, subtitle: "Level 11" },
  { id: "mio", rank: 3, name: "Mio", score: 9870, delta: 0, subtitle: "Level 10" },
  { id: "me", rank: 4, name: "Sam", score: 8120, delta: 3, subtitle: "Level 9" },
  { id: "kit", rank: 5, name: "Kit", score: 7010, delta: -2 },
];
const MORE: SpatialLeaderboardEntry[] = [
  { id: "bo", rank: 6, name: "Bo", score: 6400, delta: 1 },
  { id: "lu", rank: 7, name: "Lu", score: 5990, delta: 0 },
];

export default function SpatialLeaderboardDemo() {
  const [period, setPeriod] = React.useState("day");
  const [more, setMore] = React.useState(false);
  const [status, setStatus] = React.useState("Press a place to see it");
  const entries = more ? [...PLAYERS, ...MORE] : PLAYERS;
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <MeasuredBoard distance={1.5}>
      <SpatialLeaderboard
        id="demo-board"
        title="Village ranks"
        entries={entries}
        currentPlayerId="me"
        periods={[{ id: "day", label: "Today" }, { id: "week", label: "Week" }, { id: "all", label: "All time" }]}
        period={period}
        onPeriodChange={(p) => { setPeriod(p); setStatus(\`Showing \${p === "day" ? "today" : p === "week" ? "the week" : "all time"}\`); }}
        hasMore={!more}
        onLoadMore={() => { setMore(true); setStatus("Loaded two more places"); }}
        onSelect={(e) => setStatus(\`Selected \${e.name}, rank \${e.rank}\`)}
      />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
`;export{e as default};