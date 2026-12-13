var e=`import * as React from "react";
import { Knob } from "@/components/ui/knob";
import { Button } from "@/components/ui/button";

export default function Demo() {
  const [speed, setSpeed] = React.useState(65);
  const [pressure, setPressure] = React.useState(4.2);
  const [mode, setMode] = React.useState<"normal" | "pending" | "error" | "disabled">("normal");
  const [log, setLog] = React.useState("Drag vertically, scroll or press arrow keys.");

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-end justify-center gap-6">
        <Knob
          value={speed}
          min={0}
          max={100}
          step={5}
          unit="%"
          label="Pump speed"
          tone="reward"
          pending={mode === "pending"}
          error={mode === "error" ? "Over-torque fault" : false}
          disabled={mode === "disabled"}
          onValueChange={(v) => {
            setSpeed(v);
            setLog(\`onValueChange(speed = \${v}%)\`);
          }}
          onValueCommit={(v) => setLog(\`onValueCommit(speed = \${v}%)\`)}
        />
        <Knob
          value={pressure}
          min={0}
          max={10}
          step={0.2}
          unit="bar"
          label="Target head"
          tone="primary"
          size="lg"
          pending={mode === "pending"}
          error={mode === "error"}
          disabled={mode === "disabled"}
          onValueChange={(v) => {
            setPressure(v);
            setLog(\`onValueChange(head = \${v} bar)\`);
          }}
          onValueCommit={(v) => setLog(\`onValueCommit(head = \${v} bar)\`)}
        />
        <Knob defaultValue={40} min={0} max={100} unit="Hz" label="Inverter" tone="info" size="sm" />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {(["normal", "pending", "error", "disabled"] as const).map((m) => (
          <Button key={m} size="sm" variant={mode === m ? "default" : "outline"} onClick={() => setMode(m)}>
            {m}
          </Button>
        ))}
      </div>
      <p className="text-center text-xs text-[var(--gz-text-muted)]" aria-live="polite">{log}</p>
    </div>
  );
}
`;export{e as default};