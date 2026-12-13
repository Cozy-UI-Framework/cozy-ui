var e=`import { Badge } from "@/components/ui/badge";
import { CharacterPortrait, type PortraitTopper } from "@/components/ui/character-portrait";

const toppers: PortraitTopper[] = ["none", "ears", "sprout", "beanie", "cap"];

export default function CharacterPortraitToppers() {
  return (
    <div className="flex flex-col items-start gap-6">
      <div className="flex flex-wrap gap-4">
        {toppers.map((topper) => (
          <div key={topper} className="flex flex-col items-center gap-2">
            <CharacterPortrait mood="happy" topper={topper} size={88} />
            <Badge variant="outline">{topper}</Badge>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-6">
        <div className="flex flex-col items-center gap-2">
          <CharacterPortrait
            mood="focus"
            topper="sprout"
            hair="var(--gz-reward-wall)"
            size={112}
            label="Hero with a sprout"
          />
          <Badge variant="reward">Sprout hero</Badge>
        </div>
        <div className="flex flex-col items-center gap-2">
          <CharacterPortrait mood="focus" topper="ears" hair="var(--gz-outline)" size={112} framed label="Hero with ears" />
          <Badge variant="primary">Ears hero</Badge>
        </div>
      </div>
    </div>
  );
}
`;export{e as default};