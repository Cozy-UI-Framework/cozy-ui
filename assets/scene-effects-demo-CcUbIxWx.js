var e=`import * as React from "react";
import { Scene, DepthLayer } from "@/components/ui/scene";
import {
  SceneTransition,
  SceneWeather,
  ParticleEmitter,
} from "@/components/ui/scene-effects";
import { Button } from "@/components/ui/button";
import { Village } from "@/docs/art/parallax";
export default function SceneEffectsDemo() {
  const [take, setTake] = React.useState(0);
  const effects = ["iris", "wipe", "fade"] as const;
  return (
    <div className="grid w-full min-w-0 gap-4">
      <SceneTransition
        key={take}
        at={0.45}
        duration={1.4}
        effect={effects[take % 3]}
        from={
          <Scene light="morning">
            <Village />
            <SceneWeather kind="rain" wind={0.7} />
          </Scene>
        }
        to={
          <Scene
            light="moonlight"
            hud={
              <>
                <ParticleEmitter />
                <ParticleEmitter kind="burst" at={1.4} />
              </>
            }
          >
            <DepthLayer>
              <Village />
            </DepthLayer>
          </Scene>
        }
      />
      <div className="flex flex-wrap justify-center gap-2">
        {effects.map((effect, i) => (
          <Button
            key={effect}
            onClick={() => setTake(take + 3 - (take % 3) + i)}
          >
            Play {effect}
          </Button>
        ))}
      </div>
    </div>
  );
}
`;export{e as default};