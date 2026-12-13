var e=`import * as React from "react";
import { SpatialGameMenu, type SpatialGameMenuItem, type SpatialGameSetting } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

const ITEMS: SpatialGameMenuItem[] = [
  { id: "resume", label: "Resume", primary: true },
  { id: "save", label: "Save game", hint: "Last saved 2 min ago" },
  { id: "quit", label: "Quit", destructive: true, confirm: "Quit without saving?" },
];

const SETTINGS: SpatialGameSetting[] = [
  { id: "music", section: "Audio", label: "Music", description: "Background tune", type: "slider", min: 0, max: 100, step: 5 },
  { id: "sfx", section: "Audio", label: "Effects", type: "slider", min: 0, max: 100, step: 5 },
  { id: "fullscreen", section: "Display", label: "Fullscreen", type: "switch" },
  {
    id: "quality",
    section: "Display",
    label: "Quality",
    type: "segmented",
    options: [
      { value: "low", label: "Low" },
      { value: "high", label: "High" },
    ],
  },
  {
    id: "difficulty",
    section: "Display",
    label: "Difficulty",
    type: "select",
    options: [
      { value: "easy", label: "Easy" },
      { value: "normal", label: "Normal" },
      { value: "hard", label: "Hard" },
    ],
  },
];

export default function SpatialGameMenuDemo() {
  const [open, setOpen] = React.useState(true);
  const [values, setValues] = React.useState<Record<string, unknown>>({ music: 60, sfx: 80, fullscreen: false, quality: "high", difficulty: "normal" });
  const [status, setStatus] = React.useState("Paused: the menu is open.");

  return (
    <SpatialDemoFrame
      status={status}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialGameMenu
        id="demo-game-menu"
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setStatus("Closed. Press Escape to open the menu again.");
          else setStatus("Paused: the menu is open.");
        }}
        items={ITEMS}
        onAction={(id) => {
          setStatus(\`Action: \${id}.\`);
          if (id === "resume") setOpen(false);
        }}
        settings={SETTINGS}
        values={values}
        onValueChange={(id, value, setting) => {
          setValues((current) => ({ ...current, [id]: value }));
          setStatus(\`\${setting.label}: \${typeof value === "number" ? \`\${value}%\` : String(value)}.\`);
        }}
        formatValue={(_setting, value) => \`\${value}%\`}
        escapeToOpen
        settingsLayout="tabs"
        distance={2.6}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};