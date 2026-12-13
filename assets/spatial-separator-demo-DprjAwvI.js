var e=`import * as React from "react";
import { SpatialSeparator, SpatialText, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { SEPARATOR, SEPARATOR_LENGTH } from "@/spatial/separator-state";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.55 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.55);
/** The 2D demo's block stands in the middle of the wall the camera shows. */
const BLOCK_AT: [number, number, number] = [0, (STAGE.floor + STAGE.top) / 2, 0.02];

const TITLE = "Cloudvale";
const LINE = "A village in the clouds, population 12.";
const WORDS = ["Fields", "Barn", "Market"];

/**
 * The 2D demo's block (w-full max-w-sm): a title and a line under it a --gz-space-1 apart, the groove a
 * --gz-space-4 under them and above the row, and the row (h-6) of words a --gz-space-4 apart, parted by vertical
 * grooves as tall as itself. A text given only a position is centred on it, so each stands where its measured
 * width puts its left edge on the block's.
 */
function Block() {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const title = measure(TITLE, "body");
  const line = measure(LINE, "small");
  const words = WORDS.map((word) => measure(word, "small"));
  const gap1 = tokens.space["1"];
  const gap4 = tokens.space["4"];
  const row = tokens.space["6"];
  const thick = SEPARATOR.thickness;
  const tall = title.height + gap1 + line.height + 2 * gap4 + thick + row;
  // Down from the block's top edge, in design px.
  const at = (x: number, down: number): [number, number, number] => [x * px(1), (tall / 2 - down) * px(1), 0];
  let down = title.height / 2;
  const titleAt = at(-SEPARATOR_LENGTH / 2 + title.width / 2, down);
  down += title.height / 2 + gap1 + line.height / 2;
  const lineAt = at(-SEPARATOR_LENGTH / 2 + line.width / 2, down);
  down += line.height / 2 + gap4 + thick / 2;
  const grooveAt = at(0, down);
  down += thick / 2 + gap4 + row / 2;
  // The row: a word, a groove, a word.
  const pieces: React.ReactNode[] = [];
  let x = -SEPARATOR_LENGTH / 2;
  WORDS.forEach((word, i) => {
    pieces.push(
      <SpatialText key={word} variant="small" position={at(x + words[i].width / 2, down)}>
        {word}
      </SpatialText>,
    );
    x += words[i].width + gap4;
    if (i < WORDS.length - 1) {
      pieces.push(<SpatialSeparator key={\`\${word}-groove\`} orientation="vertical" length={row * px(1)} position={at(x + thick / 2, down)} />);
      x += thick + gap4;
    }
  });
  return (
    <group name="demo-separator" position={BLOCK_AT}>
      <SpatialText variant="body" position={titleAt}>
        {TITLE}
      </SpatialText>
      <SpatialText variant="small" tone="muted" position={lineAt}>
        {LINE}
      </SpatialText>
      <SpatialSeparator length={SEPARATOR_LENGTH * px(1)} position={grooveAt} />
      {pieces}
    </group>
  );
}

export default function SpatialSeparatorDemo() {
  return (
    <SpatialDemoFrame
      status="A carved groove under a title, and a row parted by vertical grooves."
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <Block />
    </SpatialDemoFrame>
  );
}
`;export{e as default};