var e=`import * as React from "react";
import {
  LAYER_RULE, SpatialButton, SpatialDropdownMenu, SpatialMenuCheckboxItem, SpatialMenuItem, SpatialMenuLabel, SpatialMenuRadioGroup,
  SpatialMenuRadioItem, SpatialMenuSearch, SpatialMenuSeparator, SpatialMenuSub,
} from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStageUnderTrigger } from "@/docs/spatial/stage-fit";

/** How wide the board is: the 2D demo opens it \`w-60\`. */
const WIDTH = 240;
/**
 * How tall the board is with its rows, each by its rule: the search wrap over the rule's padding (62px), two labels
 * (a --gz-space-2, a line of the smallest text and a --gz-space-1: 29px), nine rows (.gz-menu__item, 40px), four
 * separators (a --gz-space-1, 2px and a --gz-space-1), the rule's padding below and its 3px outline.
 */
const BOARD = 62 + 2 * 29 + 9 * 40 + 4 * 10 + 4 + 2 * 3;
/** The trigger: a button of its own size, 0.42 x 0.18 m, which is 112 x 48 design px. */
const TRIGGER = { width: 112, height: 48 };
/**
 * The trigger, the offset the layer keeps and the board stand as one column, framed as every board is: the board
 * opens under the trigger, where the column was framed, and its last row stays above the desk.
 */
const STAGE = fitStageUnderTrigger(TRIGGER, { width: WIDTH, height: BOARD }, LAYER_RULE.menu.offset);

export default function SpatialDropdownMenuDemo() {
  const [music, setMusic] = React.useState(true);
  const [speed, setSpeed] = React.useState("normal");
  const [log, setLog] = React.useState("");
  const say = (what: string) => setLog(what);
  const chooseSpeed = (value: string) => {
    setSpeed(value);
    say(\`Game speed: \${value}.\`);
  };

  return (
    <SpatialDemoFrame
      status={log || "Type to search, press a row, or step with the arrows"}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={STAGE.orbit}
    >
      <GoozzConsole />
      {/* The board is open from the start, so the page shows the rows before anyone presses the trigger. The search
          row stands at its head, outside the window: the rows scroll under it. The trigger stands at the head of the
          column, its left edge on the board's, at the stage's scale: the board takes the scale of what it is anchored to. */}
      <SpatialDropdownMenu label="Game menu" width={WIDTH} defaultOpen onOpenChange={(open) => say(open ? "The menu is open." : "The menu is closed.")}>
        <SpatialButton id="demo-menu-trigger" label="Menu" variant="primary" position={STAGE.trigger} scale={STAGE.scale} />
        <SpatialMenuSearch placeholder="Search actions…" emptyText="Nothing found" />
        <SpatialMenuLabel label="My village" />
        <SpatialMenuItem label="Visit a friend" shortcut="V" keywords={["neighbour", "travel"]} onSelect={() => say("Visit a friend: chosen.")} />
        <SpatialMenuItem label="Decorate" shortcut="D" keywords={["house", "furniture"]} onSelect={() => say("Decorate: chosen.")} />
        <SpatialMenuItem label="Market (opens at dawn)" disabled />
        <SpatialMenuSeparator />
        <SpatialMenuCheckboxItem label="Music" checked={music} onCheckedChange={(on) => { setMusic(on); say(\`Music \${on ? "on" : "off"}.\`); }} />
        <SpatialMenuSeparator />
        <SpatialMenuLabel label="Game speed" />
        <SpatialMenuRadioGroup value={speed} onValueChange={chooseSpeed}>
          <SpatialMenuRadioItem label="Slow" value="slow" />
          <SpatialMenuRadioItem label="Normal" value="normal" />
          <SpatialMenuRadioItem label="Fast" value="fast" />
        </SpatialMenuRadioGroup>
        <SpatialMenuSeparator />
        <SpatialMenuSub label="Share village…">
          <SpatialMenuItem label="Copy link" onSelect={() => say("Copy link: chosen.")} />
          <SpatialMenuItem label="Write a letter" shortcut="L" onSelect={() => say("Write a letter: chosen.")} />
          <SpatialMenuItem label="Send a postcard" onSelect={() => say("Send a postcard: chosen.")} />
        </SpatialMenuSub>
        <SpatialMenuSeparator />
        <SpatialMenuItem label="Sign out" variant="destructive" onSelect={() => say("Sign out: chosen.")} />
      </SpatialDropdownMenu>
    </SpatialDemoFrame>
  );
}
`;export{e as default};