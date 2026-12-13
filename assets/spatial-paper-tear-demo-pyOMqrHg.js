var e=`import * as React from "react";
import { SpatialClock, SpatialPaperTear, type TearDirection } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { VillageLayers } from "@/docs/spatial/village-art";
import { useGoozzSpatialColors } from "@/spatial";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialParallax } from "@/spatial";

const DIRECTIONS: TearDirection[] = ["right", "left", "down", "up"];

function Sky() {
  const colors = useGoozzSpatialColors();
  return <color attach="background" args={[colors.pageSky]} />;
}

/** A sheet of paper in front of the village rips away. Scrub the tear or press Tear; pick the way it travels. */
export default function SpatialPaperTearDemo() {
  const [time, setTime] = React.useState(0.9);
  const [playing, setPlaying] = React.useState(false);
  const [direction, setDirection] = React.useState<TearDirection>("right");

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => {
        if (t + delta >= 1.8) {
          setPlaying(false);
          return 1.8;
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
      controls={
        <>
          <DemoField label="Time">
            <div className="w-40">
              <Slider value={[time]} min={0} max={1.8} step={0.01} aria-label="Time in seconds" onValueChange={([v]) => { setPlaying(false); setTime(v); }} />
            </div>
            <Button size="sm" variant="outline" onClick={() => { setTime(0); setPlaying(true); }}>
              Tear
            </Button>
          </DemoField>
          <DemoField label="Direction">
            <ToggleGroup type="single" value={direction} onValueChange={(v) => v && setDirection(v as TearDirection)} aria-label="Direction of the tear">
              {DIRECTIONS.map((d) => <ToggleGroupItem key={d} value={d}>{d}</ToggleGroupItem>)}
            </ToggleGroup>
          </DemoField>
        </>
      }
      status={\`t = \${time.toFixed(2)} s, the tear runs from 0.6 s to 1.2 s\`}
      camera={{ position: [0, 0, 1.2], fov: 41 }}
      target={[0, 0, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 5 }}
    >
      <Sky />
      <SpatialClock time={time}>
        <SpatialParallax camera={{ x: 500, y: 500, z: 1 }}>
          <VillageLayers />
        </SpatialParallax>
        <SpatialPaperTear at={0.6} duration={0.6} direction={direction} position={[0, 0, 0.7]} size={[1.6, 0.9]} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};