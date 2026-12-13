var e=`import * as React from "react";
import { SpatialClock, SpatialParallax, type CamKey, type CamKick } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { VillageLayers } from "@/docs/spatial/village-art";
import { stageOf } from "@/docs/art/parallax";
import { useGoozzSpatialColors } from "@/spatial";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

const castle = stageOf(1050, 470);
/** The same path as the 2D scene: wide, push in to the castle, cut to the grass, pull back. */
const PATH: CamKey[] = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2.4, cam: { x: castle.x, y: castle.y, z: 2.2, ry: -4 }, ease: "out" },
  { at: 3.6, cam: { x: castle.x, y: castle.y, z: 2.2, ry: -4 } },
  { at: 3.6, cam: { x: 250, y: 780, z: 1.6, roll: 2 }, cut: true },
  { at: 6, cam: { x: 500, y: 500, z: 1 } },
];
const SHAKES: CamKick[] = [{ at: 3.6, amount: 14, duration: 0.6 }];
const LENGTH = 6;

function Sky() {
  const colors = useGoozzSpatialColors();
  return <color attach="background" args={[colors.pageSky]} />;
}

/** The village in depth. The layers stand at real distances; the camera path moves the diorama, so orbit it while it plays. */
export default function SpatialParallaxDemo() {
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [handheld, setHandheld] = React.useState(false);
  const [shake, setShake] = React.useState(true);
  const [tilt, setTilt] = React.useState(true);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => {
        if (t + delta >= LENGTH) {
          setPlaying(false);
          return LENGTH;
        }
        return t + delta;
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "handheld", label: "Hand-held", checked: handheld, onChange: setHandheld },
        { id: "shake", label: "Impact shake", checked: shake, onChange: setShake },
        { id: "tilt", label: "Tilt", checked: tilt, onChange: setTilt },
      ]}
      controls={
        <DemoField label="Camera path">
          <div className="w-44">
            <Slider value={[time]} min={0} max={LENGTH} step={0.01} aria-label="Time in seconds" onValueChange={([v]) => { setPlaying(false); setTime(v); }} />
          </div>
          <Button size="sm" variant="outline" onClick={() => { if (time >= LENGTH) setTime(0); setPlaying((p) => !p); }}>
            {playing ? "Pause" : "Play camera path"}
          </Button>
        </DemoField>
      }
      status={\`t = \${time.toFixed(2)} s\`}
      camera={{ position: [0, 0, 1.2], fov: 41 }}
      target={[0, 0, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 5 }}
    >
      <Sky />
      <SpatialClock time={time}>
        <SpatialParallax path={PATH} shakes={shake ? SHAKES : undefined} handheld={handheld} tilt={tilt ? 1 : 0}>
          <VillageLayers />
        </SpatialParallax>
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};