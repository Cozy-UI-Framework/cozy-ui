var e=`import * as React from "react";
import { SpatialQuestLog, type SpatialQuest } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { MEASURED_STAND, MeasuredBoard } from "@/docs/spatial/stage-measure";
import { CURRENCIES } from "@/docs/examples/economy-data";

/** The camera: 1.5 m in front of the board's centre; the board is fitted by the stage rule for what it draws (MeasuredBoard). */
const FRAME = fitStage(1, 1, { centre: MEASURED_STAND, distance: 1.5 });

const START: SpatialQuest[] = [
  { id: "rice", title: "Rice for Granny Lan", description: "She needs ten rice seeds for the festival.", giver: { name: "Granny Lan" }, objectives: [{ id: "a", label: "Plant rice", current: 3, target: 10 }], rewards: [{ currency: "coin", amount: 120 }], status: "active", tracked: true },
  { id: "lantern", title: "Lanterns for the night", description: "Hang lanterns along the lane.", giver: { name: "Mio" }, objectives: [{ id: "b", label: "Hang lanterns", current: 4, target: 4 }], rewards: [{ currency: "coin", amount: 80 }], status: "complete" },
  { id: "fish", title: "Fish for the pond", objectives: [{ id: "c", label: "Catch carp", current: 1, target: 3 }], status: "active" },
  { id: "old", title: "Dig the old well", objectives: [{ id: "d", label: "Dig", current: 5, target: 5 }], rewards: [{ currency: "coin", amount: 40 }], status: "claimed" },
];

export default function SpatialQuestLogDemo() {
  const [quests, setQuests] = React.useState(START);
  const [filter, setFilter] = React.useState<"active" | "completed">("active");
  const [status, setStatus] = React.useState("Press a quest for its details");
  const update = (id: string, change: Partial<SpatialQuest>) => setQuests((list) => list.map((q) => (q.id === id ? { ...q, ...change } : q)));
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <MeasuredBoard distance={1.5}>
      <SpatialQuestLog
        id="demo-quests"
        distance={2.2}
        quests={quests}
        currencies={CURRENCIES}
        filter={filter}
        onFilterChange={(f) => { setFilter(f); setStatus(\`Showing the \${f === "active" ? "active" : "completed"} quests\`); }}
        onSelect={(q) => setStatus(q ? \`\${q.title}\` : "Quest closed")}
        onClaim={(q) => { update(q.id, { status: "claimed" }); setStatus(\`Claimed the rewards of \${q.title}\`); }}
        onTrack={(q, tracked) => { update(q.id, { tracked }); setStatus(\`\${tracked ? "Tracking" : "Stopped tracking"} \${q.title}\`); }}
        onAbandon={(q) => { update(q.id, { status: "failed" }); setStatus(\`Abandoned \${q.title}\`); }}
      />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
`;export{e as default};