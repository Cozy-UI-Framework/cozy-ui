var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { QuestTracker, type Quest } from "@/components/ui/quest-log";
import { Scene } from "@/docs/art";
import { makeQuests } from "./quest-log-data";

export default function QuestLogTracker() {
  const [quests, setQuests] = React.useState<Quest[]>(makeQuests);
  const [log, setLog] = React.useState("");
  const bump = () => setQuests((list) => list.map((q) => {
    if (!q.tracked || q.status !== "active") return q;
    const objectives = q.objectives.map((o, i) => (i === 0 ? { ...o, current: Math.min(o.target, o.current + 1) } : o));
    return { ...q, objectives, status: objectives.every((o) => o.current >= o.target) ? "complete" : q.status };
  }));
  return (
    <div className="grid w-full gap-3">
      <div className="relative h-[300px] w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-[3px] border-[var(--gz-outline)]">
        <Scene className="absolute inset-0 h-full w-full" />
        <QuestTracker quests={quests} title="Quests" className="absolute right-3 top-3" onSelect={(q) => setLog(\`Open the log on \${q.title}\`)} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={bump}>Do something useful</Button>
        <Button size="sm" variant="outline" onClick={() => setQuests(makeQuests())}>Reset</Button>
        <span className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log}</span>
      </div>
    </div>
  );
}
`;export{e as default};