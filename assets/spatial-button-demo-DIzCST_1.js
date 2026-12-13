var e=`import * as React from "react";
import { SpatialButton } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function ButtonRows({
  pending,
  disabled,
  onPress,
}: {
  pending: boolean;
  disabled: boolean;
  onPress: (name: string) => void;
}) {
  return (
    <>
      {/* Top row: primary, reward, success */}
      <SpatialButton
        id="demo-btn-primary"
        label="Start"
        variant="primary"
        position={[-0.62, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Start (primary)")}
      />
      <SpatialButton
        id="demo-btn-reward"
        label="Test"
        variant="reward"
        position={[0, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Test (reward)")}
      />
      <SpatialButton
        id="demo-btn-success"
        label="Ready"
        variant="success"
        position={[0.62, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Ready (success)")}
      />

      {/* Bottom row: secondary, outline, destructive */}
      <SpatialButton
        id="demo-btn-secondary"
        label="Reset"
        variant="secondary"
        position={[-0.62, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Reset (secondary)")}
      />
      <SpatialButton
        id="demo-btn-outline"
        label="Details"
        variant="outline"
        position={[0, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Details (outline)")}
      />
      <SpatialButton
        id="demo-btn-danger"
        label="Stop"
        variant="destructive"
        position={[0.62, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Stop (destructive)")}
      />
    </>
  );
}


export default function SpatialButtonDemo() {
  const [pending, setPending] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [pressCount, setPressCount] = React.useState(0);
  const [lastLabel, setLastLabel] = React.useState("");

  const handlePress = (name: string) => {
    setPressCount((n) => n + 1);
    setLastLabel(name);
  };

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={\`Presses: \${pressCount}\${lastLabel ? \` · last: \${lastLabel}\` : ""}\`}
      camera={{ position: [0.31, 0.35, 2.07], fov: 38 }}
      target={[0, 0.24, 0]}
      orbit={{ minDistance: 1.1, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <ButtonRows pending={pending} disabled={disabled} onPress={handlePress} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};