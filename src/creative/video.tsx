import * as React from "react";
import { GoozzFrame } from "../components/ui/goozz-frame";
import { useArtboard, TypographyLockup } from "./artwork";
import {
  active,
  frameTime,
  ramp,
  type Rate,
  type Span,
  type AudioTrackSpec,
} from "./time";
const Clock = React.createContext({ frame: 0, fps: 30 as Rate, seconds: 0 });
export const useComposition = () => React.useContext(Clock);
export function Composition({
  frame,
  fps = 30,
  children,
}: {
  frame: number;
  fps?: Rate;
  children: React.ReactNode;
}) {
  const seconds = frameTime(frame, fps);
  return (
    <GoozzFrame time={seconds}>
      <Clock.Provider value={{ frame, fps, seconds }}>
        {children}
      </Clock.Provider>
    </GoozzFrame>
  );
}
export function Sequence({
  children,
  ...span
}: Span & { children: React.ReactNode }) {
  const clock = useComposition();
  if (!active(clock.frame, span)) return null;
  const frame = clock.frame - span.from;
  return (
    <Clock.Provider value={{ ...clock, frame, seconds: frame / clock.fps }}>
      {children}
    </Clock.Provider>
  );
}
export function SceneCut({
  at,
  before,
  after,
}: {
  at: number;
  before: React.ReactNode;
  after: React.ReactNode;
}) {
  return useComposition().frame < at ? before : after;
}
export function Transition({
  children,
  from,
  until,
  out = false,
}: Span & { children: React.ReactNode; out?: boolean }) {
  const u = ramp(useComposition().frame, from, until);
  return <g opacity={out ? 1 - u : u}>{children}</g>;
}
export function CameraShot({
  children,
  zoom = 1.12,
  from,
  until,
  x = 0,
  y = 0,
}: Span & {
  children: React.ReactNode;
  zoom?: number;
  x?: number;
  y?: number;
}) {
  const { width, height } = useArtboard(),
    u = ramp(useComposition().frame, from, until);
  return (
    <g
      transform={`translate(${width / 2 + x * u} ${height / 2 + y * u}) scale(${1 + (zoom - 1) * u}) translate(${-width / 2} ${-height / 2})`}
    >
      {children}
    </g>
  );
}
export function KineticText({ text, from, until }: Span & { text: string }) {
  const b = useArtboard(),
    u = ramp(useComposition().frame, from, until);
  return (
    <g transform={`translate(0 ${b.short * 0.055 * (1 - u)})`} opacity={u}>
      <TypographyLockup title={text} />
    </g>
  );
}
export function TitleScene({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return <TypographyLockup title={title} subtitle={subtitle} y={0.5} />;
}
export function EndCard({ title, action }: { title: string; action: string }) {
  return <TypographyLockup title={title} subtitle={action} y={0.62} />;
}
export function LowerThird({ text }: { text: string }) {
  const { width, height, short, colors } = useArtboard();
  return (
    <g transform={`translate(${width / 2} ${height - short * 0.12})`}>
      <rect
        x={-width * 0.4}
        y={-short * 0.042}
        width={width * 0.8}
        height={short * 0.084}
        rx={short * 0.03}
        fill={colors.text}
      />
      <text
        fill={colors.page}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.min(
          short * 0.036,
          (width * 0.74) / Math.max(1, text.length * 0.72),
        )}
      >
        {text}
      </text>
    </g>
  );
}
export function CaptionTrack({
  cues,
}: {
  cues: readonly (Span & { text: string })[];
}) {
  const { frame } = useComposition(),
    cue = cues.find((c) => active(frame, c));
  return cue ? <LowerThird text={cue.text} /> : null;
}
/** Audio is data for the offline mixer. Rendering a frame never starts playback. */
export function AudioTrack(spec: AudioTrackSpec) {
  return spec;
}
