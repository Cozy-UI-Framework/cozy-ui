var e=`import * as React from "react";
import { SpatialButton, SpatialGameShell, SpatialText, useGoozzSpatialTheme, useSpatialDialogFlow, type SpatialGameShellPanel, type SpatialGameShellOverlay } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The HUD's buttons: a column left of centre, in the shell's space (metres), so the three stay in a phone's frame too. */
const HUD = {
  bag: [-0.15, 0.6, 0.05] as [number, number, number],
  map: [-0.15, 0.36, 0.05] as [number, number, number],
  pause: [-0.15, 0.12, 0.05] as [number, number, number],
};

/** The rows of the side panel: one button the room of the board gives it, under the title. */
function PanelRows({ onUse }: { onUse: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  return <SpatialButton id="demo-shell-use" label="Use potion" variant="secondary" box={{ x: 0, y: flow.at, width: flow.width, height: tokens.size.controlMd }} onPress={onUse} />;
}

/** The rows of the overlay: Resume, which closes it. */
function OverlayRows({ onResume }: { onResume: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  return <SpatialButton id="demo-shell-resume" label="Resume" variant="primary" box={{ x: 0, y: flow.at, width: flow.width, height: tokens.size.controlMd }} onPress={onResume} />;
}

export default function SpatialGameShellDemo() {
  const [bag, setBag] = React.useState(false);
  const [pause, setPause] = React.useState(false);
  const [map, setMap] = React.useState(false);
  const [status, setStatus] = React.useState("Playing: the stage is free.");
  /** A HUD button opens its board and says so, as the board's own close does. */
  const openBoard = (name: "bag" | "map" | "pause") => {
    if (name === "bag") setBag(true);
    else if (name === "map") setMap(true);
    else setPause(true);
    setStatus(name === "pause" ? "Pause: open." : \`\${name === "bag" ? "Bag" : "Map"}: open.\`);
  };

  const panels: SpatialGameShellPanel[] = [
    {
      id: "bag",
      open: bag,
      onOpenChange: (next) => {
        setBag(next);
        setStatus(next ? "Bag: open." : "Bag: closed.");
      },
      title: "Bag",
      description: "What you carry",
      side: "right",
      distance: 2.4,
      children: <PanelRows onUse={() => setStatus("Used a potion.")} />,
    },
    {
      id: "map",
      open: map,
      onOpenChange: (next) => {
        setMap(next);
        setStatus(next ? "Map: open." : "Map: closed.");
      },
      title: "Map",
      side: "left",
      distance: 2.4,
    },
  ];
  const overlay: SpatialGameShellOverlay = {
    id: "pause",
    open: pause,
    onOpenChange: (next) => {
      setPause(next);
      setStatus(next ? "Pause: open." : "Pause: closed.");
    },
    title: "Paused",
    description: "The game waits",
    size: "sm",
    distance: 2.2,
    children: <OverlayRows onResume={() => setPause(false)} />,
  };

  return (
    <SpatialDemoFrame status={status} camera={{ position: [0.1, 0.5, 1.55], fov: 38 }} target={[0, 0.3, 0]} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialGameShell
        id="demo-game-shell"
        panels={panels}
        overlay={overlay}
        onStageFocus={() => setStatus((s) => (s.endsWith("open.") || s.endsWith("closed.") ? \`\${s} Focus is back on the stage.\` : s))}
        hud={
          <>
            <SpatialButton id="demo-shell-hud-bag" label="Bag" variant="outline" size="sm" position={HUD.bag} onPress={() => openBoard("bag")} />
            <SpatialButton id="demo-shell-hud-map" label="Map" variant="outline" size="sm" position={HUD.map} onPress={() => openBoard("map")} />
            <SpatialButton id="demo-shell-hud-pause" label="Pause" variant="outline" size="sm" position={HUD.pause} onPress={() => openBoard("pause")} />
          </>
        }
      >
        <SpatialText variant="heading" position={[0.45, 0, 0.02]}>
          The stage
        </SpatialText>
      </SpatialGameShell>
    </SpatialDemoFrame>
  );
}
`;export{e as default};