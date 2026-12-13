var e=`import * as React from "react";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";

export default function Demo() {
  const [state, setState] = React.useState<"ready" | "pending" | "error" | "disabled">("ready");
  const [bypass, setBypass] = React.useState(true);
  const [throttle, setThrottle] = React.useState([64]);

  return (
    <div className="grid w-full gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusIndicator status="online" label="Pump running" />
        <StatusIndicator status="idle" label="Standby" />
        <StatusIndicator status="pending" label="Testing valve" />
        <StatusIndicator status="warning" label="High head" />
        <StatusIndicator status="error" label="Seal fault" />
        <StatusIndicator status="offline" label="Offline" />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <StatusIndicator variant="inline" status="online" label="Inline lamp" />
        <StatusIndicator variant="inline" status="warning" label="Caution" />
        <StatusIndicator variant="dot" status="online" label="Dot only" />
        <StatusIndicator variant="dot" status="error" label="Error dot" />
      </div>

      <div className="grid gap-3 rounded-2xl border-2 border-[var(--gz-outline-soft)] bg-[var(--gz-surface-sunken)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-sm">Standardized control states</strong>
          <div className="flex flex-wrap gap-1.5">
            {(["ready", "pending", "error", "disabled"] as const).map((s) => (
              <Button key={s} size="sm" variant={state === s ? "default" : "outline"} onClick={() => setState(s)}>
                {s}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            variant="reward"
            pending={state === "pending"}
            error={state === "error" ? "Command rejected" : false}
            disabled={state === "disabled"}
          >
            Test valve
          </Button>
          <Switch
            checked={bypass}
            onCheckedChange={setBypass}
            pending={state === "pending"}
            error={state === "error" ? "Actuator jammed" : false}
            disabled={state === "disabled"}
            aria-label="Bypass valve"
          />
          <div className="min-w-[160px] flex-1">
            <Slider
              value={throttle}
              onValueChange={setThrottle}
              pending={state === "pending"}
              error={state === "error"}
              disabled={state === "disabled"}
              aria-label="Throttle"
            />
          </div>
        </div>
        <Progress value={throttle[0]} pending={state === "pending"} error={state === "error"} aria-label="Loop charge" />
      </div>
    </div>
  );
}
`;export{e as default};