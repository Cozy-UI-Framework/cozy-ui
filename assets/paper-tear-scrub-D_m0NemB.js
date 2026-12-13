var e=`import { PaperTear } from "@/components/ui/paper-tear";
import { stageOf, Village } from "@/docs/art/parallax";
import { ScrubStage } from "./moment-stage";

const castle = stageOf(1050, 470);

/** The tear is a function of the clock: at 1 s it starts, and 0.6 s later it has crossed. */
export default function PaperTearScrub() {
  return (
    <ScrubStage duration={2.4} initial={1.3} playable>
      <PaperTear className="absolute inset-0 !aspect-auto" at={1} duration={0.6} direction="right" seed={7} from={<Village />} to={<Village camera={{ x: castle.x, y: castle.y, z: 2.4 }} />} />
    </ScrubStage>
  );
}
`;export{e as default};