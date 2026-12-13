var e=`import { Button } from "@/components/ui/button";
import { PaperTear, usePaperTear } from "@/components/ui/paper-tear";
import { stageOf, Village } from "@/docs/art/parallax";

const castle = stageOf(1050, 470);

/** Tear from the wide view to the castle. usePaperTear runs the progress on the live clock; Tear again rewinds it. */
export default function PaperTearDemo() {
  const tear = usePaperTear(0.8);
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <PaperTear
        className="overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)]"
        progress={tear.progress}
        from={<Village />}
        to={<Village camera={{ x: castle.x, y: castle.y, z: 2.4 }} />}
      />
      <Button size="sm" variant="secondary" onClick={tear.play} disabled={tear.playing}>
        {tear.progress >= 1 ? "Tear again" : "Tear the page"}
      </Button>
    </div>
  );
}
`;export{e as default};