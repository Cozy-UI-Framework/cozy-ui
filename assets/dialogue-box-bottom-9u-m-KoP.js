var e=`import * as React from "react";
import { DialogueBox, type DialogueLine } from "@/components/ui/dialogue-box";
import { Button } from "@/components/ui/button";
import { Scene } from "../art";
import { BuffaloFace, CatFace } from "../art/game";

/* position="bottom" docks the box to the bottom of the nearest positioned parent,
   like in a game. Portraits switch sides per speaker, and a line without a speaker is narration. */
const CAT = { name: "Mochi", portrait: <CatFace width="100%" height="100%" />, side: "left", tone: "info" } as const;
const OX = { name: "Old Ox", portrait: <BuffaloFace width="100%" height="100%" />, side: "right", tone: "reward" } as const;

const LINES: DialogueLine[] = [
  { id: "1", text: "Dawn breaks over the paddy. The mist is still resting on the water." },
  { id: "2", speaker: CAT, text: "Psst. Did you hear that? Something is moving in the reeds." },
  { id: "3", speaker: OX, text: "Hmm. That is only the ducks. Go back to sleep, little one." },
  { id: "4", speaker: CAT, text: "Ducks do not giggle, Old Ox!" },
];

export default function Demo() {
  const [i, setI] = React.useState(0);
  const line = LINES[i] ?? null;
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-[3px] border-[var(--gz-outline)]">
      <div className="absolute inset-0" aria-hidden><Scene width="100%" height="100%" preserveAspectRatio="xMidYMid slice" /></div>
      <DialogueBox
        position="bottom"
        speed={60}
        line={line}
        keys="window"
        onAdvance={() => setI((n) => n + 1)}
        onSkip={() => setI(LINES.length)}
      />
      {!line && (
        <div className="absolute inset-0 grid place-items-center">
          <Button onClick={() => setI(0)}>Replay</Button>
        </div>
      )}
    </div>
  );
}
`;export{e as default};