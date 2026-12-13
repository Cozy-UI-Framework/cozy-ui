var e=`import * as React from "react";
import { SpatialDialogueBox, type SpatialDialogueLine } from "@/spatial";
import { RiceGlyph } from "@/components/ui/glyphs";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The board: the 2D box's own width (its max-width, 960px) at the height its line and choices take. */
const FRAME = fitStage(960, 300, { distance: 1.9 });

const LINES: SpatialDialogueLine<string>[] = [
  {
    id: "greeting",
    speaker: { name: "Mabel", tone: "success", portrait: <RiceGlyph /> },
    text: "Good morning, farmer! The rain came early this year, so the paddies are full.",
  },
  {
    id: "offer",
    speaker: { name: "Mabel", tone: "success", portrait: <RiceGlyph /> },
    text: "Will you buy seeds for the north field?",
    choices: [
      { id: "yes", label: "Yes, buy the seeds", hint: "Costs 20 coins" },
      { id: "no", label: "Not today" },
      { id: "big", label: "Buy the big sack", disabled: true, hint: "Needs 200 coins" },
    ],
  },
  {
    id: "thanks",
    speaker: { name: "Mabel", tone: "success", portrait: <RiceGlyph /> },
    text: "Thank you. The field will be ready by spring.",
  },
  { id: "lane", text: "The lane goes quiet as the rain eases off." },
];

export default function SpatialDialogueBoxDemo() {
  const [index, setIndex] = React.useState(0);
  const [status, setStatus] = React.useState("Conversation begins.");
  const line = index < LINES.length ? LINES[index] : null;
  // Moves to the next line; the status names the line it reached, or the note that the press was about.
  const advance = (note?: string) => {
    const to = index + 1;
    setIndex(to);
    setStatus(note ?? (to < LINES.length ? \`Advanced to: \${LINES[to].id}.\` : "Conversation ended."));
  };

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <SpatialDialogueBox
        id="demo-dialogue"
        line={line}
        onAdvance={() => advance()}
        onChoose={(choice) => advance(\`Chose: \${choice.label}.\`)}
        onSkip={() => {
          setIndex(LINES.length);
          setStatus("Skipped the conversation.");
        }}
        at={FRAME.position}
        scale={FRAME.scale}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};