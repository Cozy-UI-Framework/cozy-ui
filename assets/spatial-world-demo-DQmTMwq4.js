var e=`import * as React from "react";
import { SpatialDiorama } from "@/spatial";
import { SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Button } from "@/components/ui/button";
const scenes = [
  ["forest-cottage", "Cozy Cottage", "golden-hour", "leaves", "clay"],
  ["paper-kingdom", "Paper Kingdom", "moonlight", "snow", "paper"],
  ["toy-workshop", "Toy Workshop", "morning", "none", "plastic"],
  ["tea-room", "VR Tea Room", "golden-hour", "fireflies", "wood"],
] as const;
export default function SpatialWorldDemo() {
  const [index, setIndex] = React.useState(0);
  const [preset, title, mood, weather, material] = scenes[index];
  const [x, setX] = React.useState(0.56);
  const [moving, setMoving] = React.useState(false);
  return (
    <SpatialDemoFrame
      title={title}
      phoneLayout
      camera={{ position: [1.8, 2.8, 4.65], fov: 42, fixedLens: true }}
      target={[0, 0.52, 0]}
      orbit={{ enabled: !moving, minDistance: 2, maxDistance: 14 }}
      status={title + " · " + material}
      primary={
        <Button onClick={() => setIndex((index + 1) % 4)}>Next scene</Button>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {scenes.map((s, i) => (
            <Button
              key={s[0]}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {s[1]}
            </Button>
          ))}
          <Button onClick={() => setMoving(!moving)}>
            {moving ? "Manual camera" : "Slow orbit"}
          </Button>
          {index >= 2 && (
            <Button onClick={() => setX(-x)}>
              {index === 2 ? "Move block" : "Move cup"}
            </Button>
          )}
        </div>
      }
    >
      <SpatialDiorama
        preset={preset}
        mood={mood}
        material={material}
        weather={weather}
        camera={moving ? "slow-orbit" : false}
        itemX={x}
        onMove={setX}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};