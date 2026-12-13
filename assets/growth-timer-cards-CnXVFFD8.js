var e=`import * as React from "react";
import { GrowthTimer } from "@/components/ui/growth-timer";
import { Fish, Grain, Tools } from "@/docs/art";
import { Teapot } from "@/docs/art/game";

type Job = { id: string; name: string; icon: React.ReactNode; startedAt: number; endsAt: number; cost: number };
const mk = (id: string, name: string, icon: React.ReactNode, seconds: number, cost: number, ahead = 0): Job => {
  const now = Date.now();
  return { id, name, icon, cost, startedAt: now - ahead * 1000, endsAt: now + (seconds - ahead) * 1000 };
};

export default function Cards() {
  const [jobs, setJobs] = React.useState<Job[]>(() => [
    mk("rice", "Rice dumplings", <Grain />, 30, 1, 6),
    mk("tea", "Jasmine tea", <Teapot />, 18, 1),
    mk("fish", "Smoked carp", <Fish />, 90, 3, 10),
    mk("rake", "New rake", <Tools />, 180, 5, 20),
  ]);
  const [gems, setGems] = React.useState(6);
  const [done, setDone] = React.useState<string[]>([]);
  return (
    <div className="grid w-full gap-4">
      <p className="m-0 text-sm text-[var(--gz-text-muted)]" aria-live="polite">Gems: {gems}{done.length ? \` · Finished: \${done.join(", ")}\` : ""}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {jobs.map((j) => (
          <div key={j.id} className="grid gap-3 rounded-[var(--gz-radius-lg)] border-[length:var(--gz-border-thick)] border-[var(--gz-outline)] bg-[var(--gz-surface)] p-3">
            <GrowthTimer
              variant="bar"
              label={j.name}
              icon={j.icon}
              startedAt={j.startedAt}
              endsAt={j.endsAt}
              speedUp={{ cost: { currency: "gem", amount: j.cost } }}
              wallet={{ gem: gems }}
              onSpeedUp={() => { setGems((g) => g - j.cost); setJobs((all) => all.map((x) => (x.id === j.id ? { ...x, endsAt: Date.now() } : x))); }}
              onComplete={() => setDone((d) => [...d, j.name])}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
`;export{e as default};