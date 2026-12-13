// Docs only. The sky, lights and grass ground the prop demos stand on, all from the palette.
import { useGoozzSpatialColors } from "@/spatial";
import { mixHexColors } from "@/spatial/material";

/** Sky, lights and a grass ground for a scene of props. Every colour is a role of the active palette, so Lantern is an evening. */
export function PropStage({ radius = 14 }: { radius?: number }) {
  const colors = useGoozzSpatialColors();
  const grass = mixHexColors(colors.successBright, colors.page, 0.65);
  return (
    <>
      <color attach="background" args={[colors.pageSky]} />
      <hemisphereLight args={[colors.pageSky, colors.successBright, 1.2]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[-6, 10, 8]} intensity={1.7} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-near={1} shadow-camera-far={40} />
      <directionalLight position={[8, 4, -6]} intensity={0.45} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial color={grass} roughness={1} />
      </mesh>
    </>
  );
}
