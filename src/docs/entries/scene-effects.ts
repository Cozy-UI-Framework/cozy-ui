import type { ComponentDoc } from "../content";
export const doc: ComponentDoc = {
  slug: "scene-effects",
  title: "Scene Effects",
  file: "scene-effects",
  extraFiles: ["lib/scene-math", "moment-core"],
  dependencies: [],
  description:
    "Place Atmosphere between layers for haze. SceneWeather and ParticleEmitter sample a seeded field at the current time. SceneTransition reveals the next scene while keeping a single view interactive.",
  examples: [
    {
      id: "scene-effects-demo",
      description:
        "Reveal moonlight and fireflies through the rain. Replay the shot with different transitions.",
    },
  ],
  usage: `import { Scene, SceneWeather, ParticleEmitter, Atmosphere } from "@goozz-ui/ui"

<Scene>
  <Atmosphere density={0.4} />
  <SceneWeather kind="snow" seed={7} wind={0.2} />
  <ParticleEmitter kind="burst" at={1} />
</Scene>`,
  props: [
    {
      name: "kind",
      type: "rain | leaves | snow | fireflies | burst",
      default: "fireflies",
      description:
        "SceneWeather requires one of the first three. ParticleEmitter supports all five. Burst plays once.",
    },
    {
      name: "seed / count / wind",
      type: "number",
      default: "1 / 32 / 0",
      description:
        "Integer seed, particle count and horizontal drift between -1 and 1.",
    },
    {
      name: "quality",
      type: "low | high",
      default: "high",
      description: "Caps each emitter at 24 or 120 particles.",
    },
    {
      name: "from / to",
      type: "ReactNode",
      default: "",
      description:
        "SceneTransition keeps both views mounted. Give them matching aspect ratios and unique IDs.",
    },
    {
      name: "effect",
      type: "fade | wipe | iris",
      default: "fade",
      description:
        "Transition style. Reduced motion shows the destination immediately outside GoozzFrame.",
    },
    {
      name: "at / duration",
      type: "number",
      default: "0 / preset",
      description:
        "Start and duration in seconds. Change the key to replay live.",
    },
  ],
};
