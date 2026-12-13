var e=`import * as React from "react";
import { SpatialTabs, SpatialTabsContent, SpatialTabsTrigger, SpatialText, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.55 m in front of the wall, a hand's width aside, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.55, 0.02);
/** The tabs stand about the middle of the wall the camera shows. */
const MID = (STAGE.floor + STAGE.top) / 2;

/** What each panel says: the four rooms of the farm. */
const PANELS: Record<string, string> = {
  fields: "Rice and vegetable plots: plant, wait, harvest.",
  orchard: "Banana grove and luffa trellis.",
  barn: "Chicken coop and fish pond.",
  weather: "Two days of rain, then sun for the rest of the week.",
};

/** One line of a panel, set on the panel's first line as the page's own text: the measured line box centres it at its height below the panel's top-left corner. */
function PanelLine({ text }: { text: string }) {
  const measure = useSpatialMeasure();
  const line = measure(text, "body");
  return <SpatialText variant="body" box={{ x: 0, y: line.height / 2 }}>{text}</SpatialText>;
}

/** The tabs of the demo, inside the scene: four triggers, one carrying a glyph. */
function FarmTabs({ onPick }: { onPick: (where: string) => void }) {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const [tab, setTab] = React.useState("fields");
  const pick = (next: string) => {
    setTab(next);
    onPick(next);
  };
  // The tabs are their tray and the line of the panel a --gz-space-4 under it (.gz-tabs__content): the tray's
  // centre, where the tabs stand, is half that panel above the middle, so the two are centred on the wall.
  const panel = tokens.space["4"] + Math.max(...Object.values(PANELS).map((line) => measure(line, "body").height));
  const centre: [number, number, number] = [0, MID + (panel / 2) * px(1), 0.02];
  return (
    <SpatialTabs id="demo-tabs" label="Farm" value={tab} onValueChange={pick} position={centre}>
      <SpatialTabsTrigger value="fields" label="Fields" glyph="rice" />
      <SpatialTabsTrigger value="orchard" label="Orchard" />
      <SpatialTabsTrigger value="barn" label="Barn" />
      <SpatialTabsTrigger value="weather" label="Weather" />
      {Object.entries(PANELS).map(([value, text]) => (
        <SpatialTabsContent key={value} value={value}>
          <PanelLine text={text} />
        </SpatialTabsContent>
      ))}
    </SpatialTabs>
  );
}

export default function SpatialTabsDemo() {
  const [tab, setTab] = React.useState("fields");
  return (
    <SpatialDemoFrame
      status={\`On: \${tab} · Press a trigger; the indicator slides beneath it and the panel rises in.\`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <FarmTabs onPick={setTab} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};