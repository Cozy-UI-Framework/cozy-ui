var e=`import { SpeedLines } from "@/components/ui/speed-lines";
import { ScrubStage } from "./moment-stage";

export default function SpeedLinesScrub() {
  return (
    <ScrubStage duration={3}>
      <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 48%, var(--gz-reward), var(--gz-primary))" }} />
      <SpeedLines kind="radial" />
    </ScrubStage>
  );
}
`;export{e as default};