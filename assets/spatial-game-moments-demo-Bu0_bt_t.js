var e=`import * as React from "react";
import { SpatialBadge, SpatialComboCounter, SpatialCutIn, SpatialGameMoments, SpatialButton, SpatialScoreboard, SpatialScreenFlash, SpatialSkillCharge, SpatialSlider, SpatialVictoryBanner } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The combo of the 2D overview: 7.5 s, with two cut-ins, a counter that climbs, a charge, a flash and a banner. */
const DURATION = 7.5;
const HUNDREDTHS = 750;

export default function SpatialGameMomentsDemo() {
  const [time, setTime] = React.useState(4.4);
  const [playing, setPlaying] = React.useState(false);

  // Play runs the clock forward from where it is and wraps to the start at the end.
  React.useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = (now - last) / 1000;
      last = now;
      setTime((t) => (t + step >= DURATION ? 0 : t + step));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const combo = time >= 3.4 ? 3 : time >= 2.0 ? 2 : time >= 0.6 ? 1 : 0;
  const comboAt = [undefined, 0.6, 2.0, 3.4][combo];
  return (
    <SpatialDemoFrame
      status={\`The combo at \${time.toFixed(2)} s of \${DURATION.toFixed(2)} s, \${playing ? "playing" : "paused"}.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-moments-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialButton id="demo-moments-play" label={playing ? "Pause" : "Play"} variant="primary" onPress={() => setPlaying((on) => !on)} position={[0.72, 0.62, 0.02]} />
      <SpatialGameMoments time={time}>
        <SpatialScoreboard home={{ name: "Sun", score: time >= 6.0 ? 1 : 0, changedAt: 6.0 }} away={{ name: "Moon", score: 0, tone: "info" }} position={[-0.22, 0.3, 0]} scale={0.5} />
        <SpatialComboCounter count={combo} changedAt={comboAt} position={[0.24, 0.3, 0]} scale={0.5} />
        <SpatialCutIn at={0.6} tone="primary" title="PETAL BURST!" badges={<SpatialBadge label="COMBO ×1" variant="secondary" />} />
        <SpatialCutIn at={2.0} side="right" tone="info" title="MOON DASH" badges={<SpatialBadge label="COMBO ×2" variant="secondary" />} />
        <SpatialSkillCharge at={3.4} from={3.7} to={5.3} until={5.7} name={["SUN", "BLAZE!!"]} />
        <SpatialScreenFlash at={[5.7, 6.0]} />
        <SpatialVictoryBanner at={6.0} text="LEVEL UP!" scale={0.55}>
          <SpatialBadge label="COMBO ×3" variant="secondary" />
        </SpatialVictoryBanner>
      </SpatialGameMoments>
    </SpatialDemoFrame>
  );
}
`;export{e as default};