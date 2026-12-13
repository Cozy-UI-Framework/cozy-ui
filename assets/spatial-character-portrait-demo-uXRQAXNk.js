var e=`import { SpatialCharacterPortrait } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const ROW_Y = STAGE.floor + (STAGE.top - STAGE.floor) * 0.5;

export default function SpatialCharacterPortraitDemo() {
  const status = "Four faces: their moods and toppers";
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialCharacterPortrait id="demo-portrait-neutral" mood="neutral" position={[-0.6, ROW_Y, 0.02]} />
      <SpatialCharacterPortrait id="demo-portrait-happy" mood="happy" topper="sprout" position={[-0.2, ROW_Y, 0.02]} />
      <SpatialCharacterPortrait id="demo-portrait-cap" mood="focus" topper="cap" topperColor="#6FB1E0" framed position={[0.2, ROW_Y, 0.02]} />
      <SpatialCharacterPortrait id="demo-portrait-ears" mood="surprised" topper="ears" framed label="Ada, surprised" size={120} position={[0.6, ROW_Y, 0.02]} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};