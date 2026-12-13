var e=`import * as React from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialAccordion, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage, STAGE_WALL } from "@/docs/spatial/stage-fit";
import { ACCORDION, accordionHeight, layoutAccordionRows } from "@/spatial/accordion-state";
import type { AccordionRow } from "@/spatial/accordion-state";

/** The three rows of the 2D demo. */
const ROWS: AccordionRow[] = [
  { value: "grow", title: "How do crops grow while I'm away?", content: "They keep growing in real time. Ripe crops wait for you; nothing is lost." },
  { value: "visit", title: "Can friends visit my village?", content: "Yes. They can walk around, water a plot for you and leave a gift at the gate." },
  { value: "rain", title: "What happens when it rains?", content: "Bring drying rice inside. Fields love it: rain waters every plot at once." },
];

/** How wide the stack is: .gz-accordion in the 2D demo, max-w-md. */
const WIDTH = 448;
/**
 * Where the camera stands from the stack: 1.5 m in front of a centre high enough for the tallest stack, every row
 * open. The stack's height is known only where its words are measured, so the camera is set outside the scene
 * and the stack takes the rule's place and scale at that distance (stage-fit.ts).
 */
const CAMERA = { distance: 1.5, height: 0.45 };
const STAND: [number, number, number] = [STAGE_WALL[0], CAMERA.height, STAGE_WALL[2]];
/** The camera, its target and its orbit, for a stack of the tallest the three rows make. */
const FRAME = fitStage(WIDTH, 360, { centre: STAND, distance: CAMERA.distance });

/**
 * The stack on the wall, framed by the stage rule for the tallest it can be — every row open, as the multiple
 * root lets them be — so the camera and the scale stand still while the rows unfold and fold, and no row ever
 * stands behind the desk.
 */
function OnWall({ type }: { type: "single" | "multiple" }) {
  const { tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const border = tokens.border.thick;
  const gap = tokens.space["3"] + ACCORDION.margin;
  // The rule's own room for the words of a row, as the stack lays itself out by it (accordion-state.ts).
  const tallest = React.useMemo(
    () =>
      accordionHeight(
        layoutAccordionRows(
          ROWS,
          WIDTH,
          border,
          { padX: tokens.space["4"], chevronGap: tokens.space["3"], innerPadTop: tokens.space["3"], innerPadX: tokens.space["4"], padY: tokens.space["3"], innerPadBottom: tokens.space["4"] },
          measure,
        ),
        ROWS.map((row) => row.value),
        gap,
      ),
    [measure, border, tokens, gap],
  );
  const stage = fitStage(WIDTH, tallest, { centre: STAND, distance: CAMERA.distance });
  return (
    <group position={stage.position} scale={stage.scale}>
      <SpatialAccordion type={type} collapsible defaultValue={type === "single" ? "grow" : ["grow"]} items={ROWS} width={WIDTH} />
    </group>
  );
}

export default function SpatialAccordionDemo() {
  const [type, setType] = React.useState<"single" | "multiple">("single");
  return (
    <SpatialDemoFrame
      controls={
        <DemoField label="Type">
          <ToggleGroup type="single" value={type} onValueChange={(v) => v && setType(v as "single" | "multiple")} aria-label="Accordion type">
            <ToggleGroupItem value="single">Single</ToggleGroupItem>
            <ToggleGroupItem value="multiple">Multiple</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={type === "single" ? "Single: one row open, and it folds back." : "Multiple: every row on its own."}
      camera={FRAME.camera}
      target={FRAME.target}
      orbit={FRAME.orbit}
    >
      <GoozzConsole />
      {/* The rows of the 2D demo, the first open, unfolding on the rule's own motion. */}
      <OnWall type={type} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};