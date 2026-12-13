var e=`import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QuestLog, type Quest } from "@/components/ui/quest-log";
import { rewardLabel } from "@/components/ui/reward-core";
import { makeQuests } from "./quest-log-data";

export default function QuestLogDemo() {
  const [quests, setQuests] = React.useState<Quest[]>(makeQuests);
  const [log, setLog] = React.useState("");
  const patch = (id: string, fn: (q: Quest) => Quest) => setQuests((list) => list.map((q) => (q.id === id ? fn(q) : q)));

  // The game owns the rules: this adds progress and completes the quest when every objective is done.
  const advance = () => setQuests((list) => list.map((q) => {
    if (q.id !== "paddy") return q;
    const objectives = q.objectives.map((o) => ({ ...o, current: Math.min(o.target, o.current + 2) }));
    return { ...q, objectives, status: objectives.every((o) => o.current >= o.target) ? "complete" : q.status };
  }));

  return (
    <div className="grid w-full gap-3">
      <QuestLog
        quests={quests}
        onSelect={(q) => setLog(q ? \`Selected \${q.title}\` : "Back to the list")}
        onTrack={(q, tracked) => { patch(q.id, (x) => ({ ...x, tracked })); setLog(\`\${tracked ? "Tracking" : "Stopped tracking"} \${q.title}\`); }}
        onClaim={(q) => {
          patch(q.id, (x) => ({ ...x, status: "claimed", tracked: false }));
          toast.success(\`\${q.title} done\`, { description: (q.rewards ?? []).map((r) => rewardLabel(r)).join(", ") });
        }}
        onAbandon={(q) => { setQuests((list) => list.filter((x) => x.id !== q.id)); setLog(\`Abandoned \${q.title}\`); }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={advance}>Work on Planting season</Button>
        <Button size="sm" variant="outline" onClick={() => setQuests(makeQuests())}>Reset</Button>
      </div>
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Select a quest, track it, claim the finished one."}</p>
    </div>
  );
}
`;export{e as default};