var e=`import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SkillTree, spentPoints } from "@/components/ui/skill-tree";
import { FARMER_BRANCHES, FARMER_NODES, TOTAL_POINTS_START } from "./skill-tree-data";

export default function SkillTreeDemo() {
  const [ranks, setRanks] = useState<Record<string, number>>({ till: 1 });
  const [total, setTotal] = useState(TOTAL_POINTS_START);
  const [level, setLevel] = useState(2);
  const points = total - spentPoints(ranks, FARMER_NODES);

  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="reward" size="sm" onClick={() => setTotal((t) => t + 1)}>+1 point</Button>
        <Button variant="secondary" size="sm" onClick={() => setLevel((l) => l + 1)}>Level up</Button>
        <span className="text-sm" style={{ color: "var(--gz-text-muted)" }}>Farmer level {level}</span>
      </div>
      <SkillTree
        nodes={FARMER_NODES}
        branches={FARMER_BRANCHES}
        ranks={ranks}
        onRanksChange={(next, change) => {
          setRanks(next);
          if (change.to === change.from + 1 && change.node.kind === "keystone") toast("Cloud Festival unlocked!");
        }}
        points={points}
        level={level}
        allowRefund
        onReset={() => setRanks({})}
      />
    </div>
  );
}
`;export{e as default};