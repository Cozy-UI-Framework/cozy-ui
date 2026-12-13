var e=`import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { GoozzFrame, useGoozzTime } from "@/components/ui/goozz-frame";
import { DisplayText } from "@/components/ui/display-text";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { ease, pop, progress } from "@/lib/timeline";

/** Everything here is a function of the frame's time: the same time always draws the same picture. */
function Moment() {
  const t = useGoozzTime();
  const power = progress(t, 0.2, 1.6, ease.inOut);
  return (
    <div className="flex flex-col items-center gap-3">
      <div style={{ scale: String(pop(t, 1.7, 0.45)) }}>
        <DisplayText size="lg" tone="reward">
          LEVEL UP!
        </DisplayText>
      </div>
      <div className="flex w-full max-w-xs items-center gap-2">
        <Badge variant="reward">Power</Badge>
        <Progress value={Math.round(power * 100)} tone="reward" />
      </div>
      <Badge variant={t >= 1.7 ? "success" : "outline"}>t = {t.toFixed(2)} s</Badge>
    </div>
  );
}

export default function GoozzFrameDemo() {
  const [time, setTime] = React.useState(1.9);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 py-2">
      <GoozzFrame time={time} className="flex h-44 w-full items-center justify-center">
        <Moment />
      </GoozzFrame>
      <Slider aria-label="Time" min={0} max={2.5} step={0.01} value={[time]} onValueChange={([v]) => setTime(v)} />
    </div>
  );
}
`;export{e as default};