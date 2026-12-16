var e=`import * as React from "react";
import { Diorama } from "@/components/ui/scene";
import { Atmosphere, SceneWeather } from "@/components/ui/scene-effects";
import { GoozzFrame } from "@/components/ui/goozz-frame";
import { Button } from "@/components/ui/button";
import {
  Sky,
  FarMountains,
  NearMountains,
  Clouds,
  CastleHill,
  Grass,
  DEPTHS,
} from "@/docs/art/parallax";

export default function SceneDemo() {
  const [time, setTime] = React.useState<number | null>(null);
  const [snow, setSnow] = React.useState(false);
  const world = (
    <Diorama
      shot="pan"
      loop
      duration={10}
      focus={{ z: 1.18 }}
      light={snow ? "morning" : "golden-hour"}
      hud={
        <Button
          className="absolute right-3 top-3"
          onClick={() => setSnow(!snow)}
        >
          {snow ? "Bring back autumn" : "Let it snow"}
        </Button>
      }
      layers={[
        { id: "sky", depth: DEPTHS.sky, art: <Sky /> },
        { id: "far", depth: DEPTHS.far, art: <FarMountains /> },
        { id: "mist", depth: 0.4, art: <Atmosphere /> },
        { id: "near", depth: DEPTHS.near, art: <NearMountains /> },
        { id: "clouds", depth: DEPTHS.clouds, art: <Clouds /> },
        { id: "hill", depth: 1, art: <CastleHill /> },
        { id: "grass", depth: DEPTHS.grass, art: <Grass /> },
        {
          id: "weather",
          depth: 0,
          art: (
            <SceneWeather
              kind={snow ? "snow" : "leaves"}
              count={48}
              wind={0.55}
            />
          ),
        },
      ]}
    />
  );
  return (
    <div className="grid w-full min-w-0 gap-4">
      {time === null ? world : <GoozzFrame time={time}>{world}</GoozzFrame>}
      <div className="flex items-center gap-3">
        <input
          className="min-w-0 flex-1"
          type="range"
          aria-label="Scene time in seconds"
          min={0}
          max={10}
          step={0.01}
          value={time ?? 0}
          onChange={(e) => setTime(e.currentTarget.valueAsNumber)}
        />
        <Button onClick={() => setTime(time === null ? 0 : null)}>
          {time === null ? "Scrub" : "Play"}
        </Button>
      </div>
    </div>
  );
}
`;export{e as default};