var e=`import { ComboCounter } from "@/components/ui/combo-counter";
import { useGoozzTime } from "@/components/ui/goozz-frame";
import { ScrubStage } from "./moment-stage";

/* The count rises at 0.6 s, 1.4 s and 2.2 s. The change time is passed as changedAt, so each frame is drawn from t. */
function Combo() {
  const t = useGoozzTime();
  const count = t >= 2.2 ? 3 : t >= 1.4 ? 2 : t >= 0.6 ? 1 : 0;
  const changedAt = count === 0 ? undefined : count === 1 ? 0.6 : count === 2 ? 1.4 : 2.2;
  return (
    <ComboCounter count={count} changedAt={changedAt} className="absolute left-1/2 top-4 -translate-x-1/2" />
  );
}

export default function ComboCounterScrub() {
  return (
    <ScrubStage duration={3}>
      <Combo />
    </ScrubStage>
  );
}
`;export{e as default};