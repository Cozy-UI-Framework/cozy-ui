var e=`import * as React from "react";
import { Achievements, achievementToast, type Achievement } from "@/components/ui/achievements";
import { Button } from "@/components/ui/button";
import { makeAchievements } from "./achievements-data";

export default function AchievementsDemo() {
  const [list, setList] = React.useState<Achievement[]>(makeAchievements);
  const [log, setLog] = React.useState("");

  // The game decides when something unlocks. Setting \`unlockedAt\` is all the component needs.
  const unlockNext = () => {
    const next = list.find((a) => a.unlockedAt == null);
    if (!next) return setLog("Everything is unlocked.");
    setList((l) => l.map((a) => (a.id === next.id ? { ...a, unlockedAt: Date.now() } : a)));
    achievementToast({ ...next, unlockedAt: Date.now() });
  };

  return (
    <div className="grid w-full gap-3">
      <Achievements achievements={list} onSelect={(a) => setLog(a ? \`Selected \${a.name}\` : "Selection cleared")} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="reward" onClick={unlockNext}>Unlock the next one</Button>
        <Button size="sm" variant="outline" onClick={() => setList(makeAchievements())}>Reset</Button>
        <span className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log}</span>
      </div>
    </div>
  );
}
`;export{e as default};