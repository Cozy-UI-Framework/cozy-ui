var e=`import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";
import type { CamKey, CamKick } from "@/lib/camera";
import { Clouds, DEPTHS, CastleHill, FarMountains, Grass, NearMountains, Sky, stageOf } from "@/docs/art/parallax";
import { ScrubStage } from "./moment-stage";

const castle = stageOf(1050, 470);
/** Wide, push in to the castle, cut to the grass, pull back out. The shake lands when the camera cuts. */
const PATH: CamKey[] = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2.4, cam: { x: castle.x, y: castle.y, z: 2.6, ry: -4 }, ease: "out" },
  { at: 3.6, cam: { x: castle.x, y: castle.y, z: 2.6, ry: -4 } },
  { at: 3.6, cam: { x: 250, y: 780, z: 1.8, roll: 2 }, cut: true },
  { at: 6, cam: { x: 500, y: 500, z: 1 } },
];
const SHAKES: CamKick[] = [{ at: 3.6, amount: 14, duration: 0.6 }];

export default function ParallaxScenePath() {
  return (
    <ScrubStage duration={6} initial={2.4} playable>
      <ParallaxScene path={PATH} handheld shakes={SHAKES} className="absolute inset-0 !rounded-none">
        <ParallaxLayer depth={DEPTHS.sky}><Sky /></ParallaxLayer>
        <ParallaxLayer depth={DEPTHS.far}><FarMountains /></ParallaxLayer>
        <ParallaxLayer depth={DEPTHS.near}><NearMountains /></ParallaxLayer>
        <ParallaxLayer depth={DEPTHS.clouds}><Clouds /></ParallaxLayer>
        <ParallaxLayer depth={DEPTHS.hill}><CastleHill /></ParallaxLayer>
        <ParallaxLayer depth={DEPTHS.grass} blur={1}><Grass /></ParallaxLayer>
      </ParallaxScene>
    </ScrubStage>
  );
}
`;export{e as default};