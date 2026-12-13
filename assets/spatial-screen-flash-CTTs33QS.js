var e=`// The screen flash of a game moment (.gz-flash, drawn in 2D by src/components/ui/screen-flash.tsx): a full-frame wash
// that peaks at each time in \`at\` and fades over \`width\` seconds either side. One plane on the moment layer whose
// opacity is flashOpacity of the clock. It draws nothing between its peaks, and nothing under reduced motion. In an
// immersive session its peak is halved (flashPeak). The 2D rule blends the wash "screen"; a plane blends normally, so
// the wash is a little less bright than the page's over a light scene.
import * as React from "react";
import { cssColorText } from "../css";
import { SpatialUnlitMaterial } from "../materials";
import { SpatialSessionContext } from "../layer";
import type { GoozzSpatialMaterial } from "../material";
import { useInSpatialMomentLayer, useSpatialMoment, useSpatialMomentFrame, SpatialMomentLayer } from "../moment";
import { FLASH_COLOR, FLASH_DEFAULT, flashAlpha } from "../speed-lines-state";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialScreenFlashProps = {
  /** Clock time in seconds at which the flash peaks, or several times. Default 0. */
  at?: number | readonly number[];
  /** Seconds the flash takes to fade in and out either side of each peak. Default 0.1. */
  width?: number;
  /** Peak opacity, 0 to 1. Default 0.85 (halved in an immersive session). */
  peak?: number;
  /** \`surface\` washes the frame in the surface colour, \`reward\` in the reward colour. Default \`surface\`. */
  tone?: "surface" | "reward";
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

function FlashPiece({ at, width, peak, tone, t, reduced, id, material }: SpatialScreenFlashProps & { t: number; reduced: boolean }) {
  const frame = useSpatialMomentFrame();
  const immersive = React.useContext(SpatialSessionContext);
  const { read } = useGoozzSpatialTheme(material);
  const alpha = flashAlpha(t, at ?? 0, { width: width ?? FLASH_DEFAULT.width, peak: peak ?? FLASH_DEFAULT.peak, immersive });
  if (reduced || alpha <= 0.01) return null;
  const colour = cssColorText(FLASH_COLOR[tone ?? "surface"], read);
  if (!colour) throw new Error(\`Goozz Spatial: "\${FLASH_COLOR[tone ?? "surface"]}" cannot be read as the colour of a flash\`);
  return (
    <mesh name={id}>
      <planeGeometry args={[frame.width * frame.unit, frame.height * frame.unit]} />
      <SpatialUnlitMaterial color={colour} opacity={alpha} depthWrite={false} />
    </mesh>
  );
}

function SpatialScreenFlash({ material, ...props }: SpatialScreenFlashProps) {
  const inLayer = useInSpatialMomentLayer();
  const moment = useSpatialMoment({ at: 0, rest: 0 });
  const piece = <FlashPiece {...props} material={material} t={moment.t} reduced={moment.reduced} />;
  return inLayer ? piece : <SpatialMomentLayer material={material}>{piece}</SpatialMomentLayer>;
}

export { SpatialScreenFlash };
`;export{e as default};