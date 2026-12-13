var e=`import * as React from "react";
import { SpatialSlider, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Length of a track, in metres. */
const TRACK = 1.12;

function SliderRows({ volume, brightness, disabled, pending, error, onVolume, onBrightness }: { volume: number; brightness: number; disabled: boolean; pending: boolean; error: boolean; onVolume: (value: number) => void; onBrightness: (value: number) => void }) {
  // Two sliders in a column, each with its name and value above it. Free text is centred on the position it is
  // given, so the name is set half its width in from the left end of the track and the value half its width in
  // from the right.
  const measure = useSpatialMeasure();
  const half = (text: string) => (measure(text, "small").width * 0.00375) / 2;
  const left = (text: string) => -TRACK / 2 + half(text);
  const right = (text: string) => TRACK / 2 - half(text);
  return (
    <>
      <SpatialText variant="small" tone="muted" position={[left("Volume"), 0.55, 0.02]}>
        Volume
      </SpatialText>
      <SpatialText variant="small" position={[right(volume + "%"), 0.55, 0.02]}>
        {volume + "%"}
      </SpatialText>
      <SpatialSlider id="demo-slider-volume" label="Volume" value={volume} onValueChange={onVolume} disabled={disabled} pending={pending} error={error} width={TRACK} position={[0, 0.47, 0.02]} />
      <SpatialText variant="small" tone="muted" position={[left("Brightness"), 0.29, 0.02]}>
        Brightness
      </SpatialText>
      <SpatialText variant="small" position={[right(String(brightness)), 0.29, 0.02]}>
        {String(brightness)}
      </SpatialText>
      <SpatialSlider id="demo-slider-brightness" label="Brightness" value={brightness} onValueChange={onBrightness} min={1} max={10} step={1} disabled={disabled} width={TRACK} position={[0, 0.21, 0.02]} />
    </>
  );
}


export default function SpatialSliderDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [volume, setVolume] = React.useState(60);
  const [brightness, setBrightness] = React.useState(7);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={\`Volume: \${volume}% · Brightness: \${brightness}\`}
      camera={{ position: [0.21, 0.43, 1.38], fov: 38 }}
      target={[0, 0.36, 0]}
      orbit={{ minDistance: 0.8, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SliderRows volume={volume} brightness={brightness} disabled={disabled} pending={pending} error={error} onVolume={setVolume} onBrightness={setBrightness} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};