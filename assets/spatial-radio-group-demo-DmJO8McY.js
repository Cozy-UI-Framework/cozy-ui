var e=`import * as React from "react";
import { SpatialRadioGroup, SpatialRadioGroupItem, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** .gz-radio-group keeps 12px between two options, a 28px circle each. */
/** Radio to radio down the column: the circle, and the gap under it. */
const STEP = (28 + 12) * 0.00375;
/** Where the column of options stands. */
const DRIVE_X = -0.42;
const SPEEDS = ["Low", "Cruise", "Fast", "Turbo"] as const;
const DRIVES = ["Auto", "Manual", "Hold"] as const;

function RadioRows({ speed, drive, disabled, onSpeed, onDrive }: { speed: string; drive: string; disabled: boolean; onSpeed: (value: string) => void; onDrive: (value: string) => void }) {
  // Free text is centred on the position it is given, so a name is set half its width past the circle's edge.
  const measure = useSpatialMeasure();
  const beside = (x: number, name: string) => x + (28 / 2 + 8) * 0.00375 + (measure(name, "small").width * 0.00375) / 2;
  // Each name sits beside its circle, as in 2D, so across the row the circles are as far apart as the longest
  // name needs: the circle, 8px, the name, then the group's 12px gap.
  const widest = Math.max(...SPEEDS.map((name) => measure(name, "small").width));
  const pitch = (28 + 8 + widest + 12) * 0.00375;
  const speedLeft = -((SPEEDS.length - 1) * pitch) / 2;
  return (
    <>
      {/* A row of options, each with its name beside it */}
      <SpatialRadioGroup id="demo-radio-speed" label="Speed" value={speed} onValueChange={onSpeed} disabled={disabled} gap={pitch - 28 * 0.00375} position={[speedLeft, 0.58, 0.02]}>
        {SPEEDS.map((name) => (
          <SpatialRadioGroupItem key={name} value={name} label={name} />
        ))}
      </SpatialRadioGroup>
      {SPEEDS.map((name, i) => (
        <SpatialText key={name} variant="small" tone="muted" position={[beside(speedLeft + i * pitch, name), 0.58, 0.02]}>
          {name}
        </SpatialText>
      ))}

      {/* The same options as a column, each with its name beside it */}
      <SpatialRadioGroup id="demo-radio-drive" label="Drive" value={drive} onValueChange={onDrive} disabled={disabled} orientation="column" position={[DRIVE_X, 0.3, 0.02]}>
        {DRIVES.map((name) => (
          <SpatialRadioGroupItem key={name} value={name} label={name} />
        ))}
      </SpatialRadioGroup>
      {DRIVES.map((name, i) => (
        <SpatialText key={name} variant="small" tone="muted" position={[beside(DRIVE_X, name), 0.3 - i * STEP, 0.02]}>
          {name}
        </SpatialText>
      ))}
    </>
  );
}

export default function SpatialRadioGroupDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [speed, setSpeed] = React.useState("Cruise");
  const [drive, setDrive] = React.useState("Auto");

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={\`Speed: \${speed} · Drive: \${drive}\`}
      camera={{ position: [0.28, 0.42, 1.48], fov: 38 }}
      target={[0.06, 0.34, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <RadioRows speed={speed} drive={drive} disabled={disabled} onSpeed={setSpeed} onDrive={setDrive} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};