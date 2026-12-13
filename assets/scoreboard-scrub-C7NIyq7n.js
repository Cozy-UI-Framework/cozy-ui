var e=`import { Scoreboard } from "@/components/ui/scoreboard";
import { useGoozzTime } from "@/components/ui/goozz-frame";
import { ScrubStage } from "./moment-stage";

/* Sun scores at 1.0 s and Moon at 2.0 s. Each change time is passed as changedAt. */
function Board() {
  const t = useGoozzTime();
  return (
    <Scoreboard
      home={{ name: "Sun", score: t >= 1 ? 1 : 0, changedAt: t >= 1 ? 1.0 : undefined }}
      away={{ name: "Moon", score: t >= 2 ? 1 : 0, changedAt: t >= 2 ? 2.0 : undefined, tone: "info" }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    />
  );
}

export default function ScoreboardScrub() {
  return (
    <ScrubStage duration={3}>
      <Board />
    </ScrubStage>
  );
}
`;export{e as default};