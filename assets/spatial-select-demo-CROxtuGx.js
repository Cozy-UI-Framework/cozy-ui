var e=`import * as React from "react";
import { LAYER_RULE, SpatialMenuLabel, SpatialMenuSeparator, SpatialSelect, SpatialSelectOption } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStageUnderTrigger } from "@/docs/spatial/stage-fit";
import { SPATIAL_METERS_PER_PX } from "@/spatial/units";

/** A trigger of the demo, 0.46 m wide: 123 design px. The two stand side by side, a --gz-space-6 apart. */
const TRIGGER = 123;
const GAP = 32;
/**
 * How tall the crop board is with its rows, each by its rule: two labels (29px), six rows (.gz-menu__item, 40px), a
 * separator (10px), the rule's padding and its 3px outline. It is never narrower than the rule's 180px.
 */
const BOARD = 2 * 29 + 6 * 40 + 10 + 4 + 6;
/**
 * The two triggers, the offset the layer keeps and the crop board under the first stand as one column, framed as
 * every board is: a board opens under its trigger, where the column was framed, clear of the desk.
 */
const STAGE = fitStageUnderTrigger({ width: 2 * TRIGGER + GAP, height: 48 }, { width: 180, height: BOARD }, LAYER_RULE.menu.offset);
/** Where each trigger's centre stands in the row, in metres at the row's own scale. */
const AT = ((TRIGGER + GAP) / 2) * SPATIAL_METERS_PER_PX;

export default function SpatialSelectDemo() {
  const [crop, setCrop] = React.useState("rice");
  const [toppings, setToppings] = React.useState<readonly string[]>(["eggs"]);
  const [log, setLog] = React.useState("");
  const say = (what: string) => setLog(what);
  const pickCrop = (value: string | readonly string[]) => {
    setCrop(value as string);
    say(\`Crop: \${value}.\`);
  };
  const pickToppings = (value: string | readonly string[]) => {
    const set = value as readonly string[];
    setToppings(set);
    say(set.length ? \`Toppings: \${set.join(", ")}.\` : "Toppings: none.");
  };

  return (
    <SpatialDemoFrame
      status={log || \`Crop: \${crop}. Toppings: \${toppings.join(", ")}. Press a trigger, step with the arrows, or type to reach a row.\`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={STAGE.orbit}
    >
      <GoozzConsole />
      {/* The crop select is open from the start, so the page shows the board before anyone presses the trigger:
          the groups of the 2D demo as the menu's label and separator rows, and the check stamped into the chosen one.
          The triggers stand at the head of the column at the stage's scale: a board takes the scale of its trigger. */}
      <group position={STAGE.trigger} scale={STAGE.scale}>
      <SpatialSelect id="demo-select-crop" label="Crop" placeholder="Pick a crop…" defaultValue="rice" onValueChange={pickCrop} defaultOpen position={[-AT, 0, 0]} width={0.46}>
        <SpatialMenuLabel label="Fields" />
        <SpatialSelectOption value="rice" label="Rice" />
        <SpatialSelectOption value="corn" label="Corn" />
        <SpatialSelectOption value="sweet-potato" label="Sweet potato" />
        <SpatialMenuSeparator />
        <SpatialMenuLabel label="Garden" />
        <SpatialSelectOption value="luffa" label="Luffa gourd" />
        <SpatialSelectOption value="spinach" label="Water spinach" />
        <SpatialSelectOption value="pumpkin" label="Pumpkin (level 9)" disabled />
      </SpatialSelect>
      {/* The multiple one stays open while rows are marked and unmarked; the trigger says the set joined with ", ". */}
      <SpatialSelect id="demo-select-toppings" label="Toppings" multiple placeholder="Pick toppings…" defaultValue={["eggs"]} onValueChange={pickToppings} position={[AT, 0, 0]} width={0.46}>
        <SpatialSelectOption value="eggs" label="Eggs" />
        <SpatialSelectOption value="mushrooms" label="Mushrooms" />
        <SpatialSelectOption value="cheese" label="Cheese" />
        <SpatialSelectOption value="chili" label="Chili" />
      </SpatialSelect>
      </group>
    </SpatialDemoFrame>
  );
}
`;export{e as default};