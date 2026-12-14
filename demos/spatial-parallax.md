# Spatial Parallax (3D / VR / AR)

The same village as layers at real depths in 3D, VR and AR: a camera path with a cut and an impact shake, hand-held drift and tilt, and a sheet of paper that rips away to reveal it. Orbit the diorama while it plays.

Every piece of this game is a Goozz UI component plus a few lines of state. Open the Code tab to copy it.

## Source

```tsx
import * as React from "react";
import { SpatialClock, SpatialPaperTear, SpatialParallax, useGoozzSpatialColors, type CamKey, type CamKick } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { VillageLayers } from "@/docs/spatial/village-art";
import { stageOf } from "@/docs/art/parallax";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

/**
 * Spatial Parallax: the village as layers at real depths. Drag the stage to orbit it (the camera path moves the diorama, not
 * your view), set the depth between the layers, play the camera path (zoom in, a cut, an impact shake, zoom out) and
 * tear the sheet of paper in front. In VR or AR, walk round it.
 */

const castle = stageOf(1050, 470);
const PATH: CamKey[] = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2.2, cam: { x: castle.x, y: castle.y, z: 2.2, ry: -4 }, ease: "out" },
  { at: 3.4, cam: { x: castle.x, y: castle.y, z: 2.2, ry: -4 } },
  { at: 3.4, cam: { x: 250, y: 780, z: 1.6, roll: 2 }, cut: true },
  { at: 6, cam: { x: 500, y: 500, z: 1 } },
];
const KICKS: CamKick[] = [{ at: 3.4, amount: 14, duration: 0.6 }];
const LENGTH = 6;

function Backdrop() {
  const colors = useGoozzSpatialColors();
  return <color attach="background" args={[colors.pageSky]} />;
}

/** A clock in seconds that runs while `on`, from `from`, and stops at `to`. */
function useRun(to: number) {
  const [time, setTime] = React.useState(0);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    if (!on) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      let done = false;
      setTime((t) => {
        if (t + dt >= to) { done = true; return to; }
        return t + dt;
      });
      if (done) setOn(false);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [on, to]);
  return { time, setTime, on, setOn };
}

export default function DemoSpatialParallax() {
  const path = useRun(LENGTH);
  const tear = useRun(1.2);
  const [depth, setDepth] = React.useState(1);
  const [handheld, setHandheld] = React.useState(false);
  const [tilt, setTilt] = React.useState(true);
  const [torn, setTorn] = React.useState(true);
  const [pull, setPull] = React.useState(1.2);

  return (
    <SpatialDemoFrame
      phoneLayout
      title="Spatial Parallax"
      primary={
        <Button variant="reward" onClick={() => { if (path.time >= LENGTH) path.setTime(0); path.setOn(!path.on); }}>
          {path.on ? "Pause" : "Play camera path"}
        </Button>
      }
      toggles={[
        { id: "handheld", label: "Hand-held", checked: handheld, onChange: setHandheld },
        { id: "tilt", label: "Tilt", checked: tilt, onChange: setTilt },
      ]}
      controls={
        <>
          <DemoField label="Camera path">
            <div className="w-36">
              <Slider value={[path.time]} min={0} max={LENGTH} step={0.01} aria-label="Camera path time in seconds" onValueChange={([v]) => { path.setOn(false); path.setTime(v); }} />
            </div>
            <Button size="sm" variant="outline" onClick={() => { if (path.time >= LENGTH) path.setTime(0); path.setOn(!path.on); }}>
              {path.on ? "Pause" : "Play camera path"}
            </Button>
          </DemoField>
          <DemoField label="Distance">
            <div className="w-28">
              <Slider value={[pull]} min={0.6} max={2.4} step={0.01} aria-label="Distance from the camera to the focus plane in metres" onValueChange={([v]) => setPull(v)} />
            </div>
          </DemoField>
          <DemoField label="Depth">
            <div className="w-28">
              <Slider value={[depth]} min={0} max={1} step={0.01} aria-label="Share of the depth between layers" onValueChange={([v]) => setDepth(v)} />
            </div>
          </DemoField>
          <DemoField label="Paper">
            <Button size="sm" variant="outline" onClick={() => { tear.setTime(0); tear.setOn(true); setTorn(false); }}>
              Next scene
            </Button>
          </DemoField>
        </>
      }
      status={`path ${path.time.toFixed(1)} s · distance ${pull.toFixed(1)} m`}
      camera={{ position: [0, 0, 1.2], fov: 41 }}
      target={[0, 0, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 5 }}
    >
      <Backdrop />
      <SpatialClock time={path.time}>
        <SpatialParallax path={PATH} shakes={KICKS} handheld={handheld} tilt={tilt ? 1 : 0} distance={pull}>
          <VillageLayers spread={depth} />
        </SpatialParallax>
      </SpatialClock>
      {!torn && (
        <SpatialClock time={tear.time}>
          <SpatialPaperTear at={0.1} duration={0.9} position={[0, 0, 0.7]} />
        </SpatialClock>
      )}
    </SpatialDemoFrame>
  );
}
```

Docs: https://www.goozz.io/demos/spatial-parallax/
