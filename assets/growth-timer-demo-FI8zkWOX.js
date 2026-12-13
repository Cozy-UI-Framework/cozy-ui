var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { GrowthTimer } from "@/components/ui/growth-timer";
import { Grain } from "@/docs/art";

const SECONDS = 20;
const span = () => { const n = Date.now(); return { startedAt: n, endsAt: n + SECONDS * 1000 }; };

export default function Demo() {
  const [t, setT] = React.useState(span);
  const [gems, setGems] = React.useState(5);
  const [log, setLog] = React.useState("");
  const speedUp = { cost: { currency: "gem", amount: 2 } };
  const finish = () => { setGems((g) => g - 2); setT((x) => ({ ...x, endsAt: Date.now() })); };
  return (
    <div className="grid w-full max-w-[420px] gap-5">
      <div className="flex flex-wrap items-start gap-6">
        <GrowthTimer variant="ring" size="lg" label="Rice paddy" icon={<Grain />} {...t} speedUp={speedUp} wallet={{ gem: gems }} onSpeedUp={finish} onComplete={() => setLog("Rice paddy is ready")} />
      </div>
      <GrowthTimer variant="bar" label="Rice paddy" icon={<Grain />} {...t} />
      <div><GrowthTimer variant="chip" label="Rice" {...t} speedUp={speedUp} wallet={{ gem: gems }} onSpeedUp={finish} /></div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => { setT(span()); setLog(""); }}>Plant again (20 s)</Button>
        <span className="text-sm text-[var(--gz-text-muted)]">Gems: {gems}</span>
        <Button size="sm" variant="secondary" onClick={() => setGems((g) => g + 5)}>Find 5 gems</Button>
      </div>
      <p className="m-0 text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "One end time drives all three. Speed up costs 2 gems."}</p>
    </div>
  );
}
`;export{e as default};