var e=`import * as React from "react";
import { GoozzSoundProvider, useGoozzSound, type GoozzSoundCue, type GoozzSoundMaterial } from "@/components/ui/sound";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Knob } from "@/components/ui/knob";
import { Badge } from "@/components/ui/badge";

const CUES: { cue: GoozzSoundCue; label: string }[] = [
  { cue: "hover", label: "Hover" },
  { cue: "press", label: "Press" },
  { cue: "release", label: "Release" },
  { cue: "panelOpen", label: "Panel open" },
  { cue: "panelClose", label: "Panel close" },
  { cue: "drag", label: "Drag" },
  { cue: "drop", label: "Drop" },
  { cue: "tick", label: "Tick" },
  { cue: "success", label: "Success" },
  { cue: "error", label: "Error" },
];

const MATERIALS: { id: GoozzSoundMaterial | "goozz"; label: string; hint: string }[] = [
  { id: "goozz", label: "Lotus Drops", hint: "default • soft pops and bells" },
  { id: "plastic", label: "Plastic", hint: "a soft toy: thock, pop, bounce" },
  { id: "glass", label: "Glass", hint: "drops and thin glass" },
  { id: "paper", label: "Paper", hint: "pencil, paper and an eraser" },
];

function SoundPlaygroundInner() {
  const [material, setMaterial] = React.useState<GoozzSoundMaterial | "goozz">("goozz");
  const stage = React.useRef<HTMLDivElement>(null);
  const { muted, setMuted, volume, setVolume, setPreset, play } = useGoozzSound();
  const [testing, setTesting] = React.useState(false);
  const [dial, setDial] = React.useState(55);
  const [log, setLog] = React.useState("Pick a sound pack, then press any cue or control. Every sound is synthesised in code.");

  const fire = (cue: GoozzSoundCue, from: Element) => {
    const played = play(cue, from);
    setLog(played ? \`Played "\${cue}" in \${material} at \${Math.round(volume * 100)}% volume\` : \`Muted — skipped "\${cue}"\`);
  };

  const runAsyncAction = () => {
    setTesting(true);
    setLog("Pending… app waits for real result before playing success cue.");
    window.setTimeout(() => {
      setTesting(false);
      play("success", stage.current);
      setLog('Result ready -> app called play("success")');
    }, 600);
  };

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sound pack">
        {MATERIALS.map((m) => (
          <Button key={m.id} size="sm" variant={material === m.id ? "default" : "outline"} aria-pressed={material === m.id} sound={false} onClick={() => {setMaterial(m.id); setPreset(m.id)}}>
            {m.label}
          </Button>
        ))}
        <span className="text-sm text-[var(--gz-text-muted)]">{MATERIALS.find((m) => m.id === material)?.hint}</span>
      </div>
      <div ref={stage} data-material={material === "goozz" ? "plastic" : material} className={\`grid gap-4 rounded-2xl p-3 \${material === "glass" ? "gz-glass-backdrop" : ""}\`}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--gz-outline-soft)] bg-[var(--gz-surface-sunken)] p-4">
        <div className="flex items-center gap-3">
          <Switch checked={!muted} onCheckedChange={(on) => setMuted(!on)} aria-label="Sound enabled" />
          <span className="text-sm font-semibold">{muted ? "Muted" : "Sound on"}</span>
          <Badge variant="outline">{Math.round(volume * 100)}%</Badge>
        </div>
        <div className="min-w-[180px] flex-1 max-w-[260px]">
          <Slider
            value={[Math.round(volume * 100)]}
            min={0}
            max={100}
            step={5}
            onValueChange={([v]) => setVolume(v / 100)}
            aria-label="Master sound volume"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CUES.map(({ cue, label }) => (
          <Button key={cue} size="sm" variant="outline" sound={false} onClick={(e) => fire(cue, e.currentTarget)}>
            {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[var(--gz-outline-soft)] bg-[var(--gz-surface)] p-4">
        <Knob value={dial} min={0} max={100} step={5} unit="%" label="Detent ticks" size="sm" onValueChange={setDial} />
        <Button variant="reward" pending={testing} onClick={runAsyncAction}>
          {testing ? "Running test…" : "Test async action → success cue"}
        </Button>
      </div>

      </div>
      <p className="text-xs text-[var(--gz-text-muted)]" aria-live="polite">{log}</p>
    </div>
  );
}

export default function Demo() {
  return (
    <GoozzSoundProvider defaultVolume={0.7}>
      <SoundPlaygroundInner />
    </GoozzSoundProvider>
  );
}
`;export{e as default};