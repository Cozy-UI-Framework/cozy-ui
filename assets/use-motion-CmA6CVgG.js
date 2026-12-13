var e=`// Frame-loop motion for Goozz Spatial: durations and easings come from the motion tokens.
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import {
  prefersReducedMotion,
  SPATIAL_REST,
  spatialPoseAt,
  spatialRoundReversed,
  type SpatialExtent,
  type SpatialKeyframes,
  type SpatialPose,
} from "./material";
import { easeProgress } from "./motion";
import { kitAnimation } from "./kit-keyframes";
import { useGoozzSpatialTheme } from "./theme";
import type { Bezier } from "./units";

/** Longest frame that still counts as time passing: a hitch or a waking tab must not finish a tween at once. */
const MAX_FRAME_MS = 100;

/**
 * A number that glides to its target on the frame loop with the kit's duration and easing. Retargeting
 * mid-flight starts from where the value is, so quick taps never jump. Honors prefers-reduced-motion.
 */
export function useSpatialTween(target: number, durationMs: number, ease: Bezier): React.RefObject<number> {
  const value = React.useRef(target);
  const from = React.useRef(target);
  const goal = React.useRef(target);
  const elapsed = React.useRef<number | null>(null);

  if (goal.current !== target) {
    from.current = value.current;
    goal.current = target;
    elapsed.current = null;
  }

  useFrame((_, delta) => {
    const end = goal.current;
    if (value.current === end) return;
    // The overshoot of ease-bounce passes 1 and comes back: only the clock ends the tween, never the progress.
    if (elapsed.current === null) elapsed.current = 0;
    elapsed.current = Math.min(durationMs, elapsed.current + Math.min(delta, MAX_FRAME_MS / 1000) * 1000);
    const progress = prefersReducedMotion() ? 1 : easeProgress(elapsed.current, durationMs, ease);
    value.current = from.current + (end - from.current) * progress;
    if (elapsed.current >= durationMs) {
      value.current = end;
      elapsed.current = null;
    }
  });

  return value;
}

/** An animation of the kit for the hooks here: its \`animation:\` as its rule plays it, read with the theme's tokens (kitAnimation). */
export function useKitAnimation(animation: string): SpatialKeyframes {
  const { tokens } = useGoozzSpatialTheme();
  return kitAnimation(animation, { tokens });
}

/** Whether an animation leaves its last keyframe on the piece once it has run. */
const holds = (animation: SpatialKeyframes) => animation.fill === "forwards" || animation.fill === "both";

/**
 * A piece playing a one-shot animation of the kit: gz-jelly when a checkbox is chosen, gz-squish as a switch
 * thumb lands, gz-stamp as a check mark appears, gz-rise as a panel of tabs comes in. It runs from the first
 * frame the piece is on stage and again whenever \`take\` changes while \`when\` holds (a checkbox is not carried
 * while it empties). Read the pose on the frame loop. \`extent\` is what a length the keyframes write in % is
 * taken of. As CSS fills: before a delay the piece holds the first keyframe when the animation fills backwards,
 * and after the run it keeps the last one while the animation fills forwards (a piece that has floated away
 * stays gone until it runs again); otherwise it rests. Honors prefers-reduced-motion: the kit then plays an
 * animation once in a millisecond, so the piece only rests, or holds what the animation fills.
 */
export function useSpatialPose(animation: SpatialKeyframes | null, take: unknown, when = true, extent?: SpatialExtent): React.RefObject<SpatialPose> {
  const pose = React.useRef<SpatialPose>(SPATIAL_REST);
  const elapsed = React.useRef<number | null>(animation && when ? 0 : null);
  /** What the last run left on the piece: its last pose while the animation fills forwards, rest otherwise. */
  const left = React.useRef<SpatialPose>(SPATIAL_REST);
  const seen = React.useRef(take);
  const held = React.useRef(when);

  if (seen.current !== take || held.current !== when) {
    seen.current = take;
    held.current = when;
    left.current = SPATIAL_REST;
    elapsed.current = animation && when ? 0 : null;
  }

  useFrame((_, delta) => {
    if (!animation) {
      pose.current = SPATIAL_REST;
      return;
    }
    if (elapsed.current === null) {
      pose.current = left.current;
      return;
    }
    const delayMs = animation.delayMs ?? 0;
    const end = animation.durationMs + delayMs;
    elapsed.current = Math.min(end, elapsed.current + Math.min(delta, MAX_FRAME_MS / 1000) * 1000);
    const reduced = prefersReducedMotion();
    // In its delay the piece is where the keyframes have it (the first keyframe, or rest); then the run, or
    // its end at once for someone who asked for less motion.
    pose.current = reduced
      ? elapsed.current < delayMs
        ? spatialPoseAt(animation, elapsed.current, extent)
        : holds(animation)
          ? spatialPoseAt(animation, end, extent)
          : SPATIAL_REST
      : spatialPoseAt(animation, elapsed.current, extent);
    if (elapsed.current >= end) {
      elapsed.current = null;
      left.current = holds(animation) ? pose.current : SPATIAL_REST;
    }
  });

  return pose;
}

/**
 * A piece playing a looping animation of the kit: gz-spin on a pending ring, gz-bob on a bouncing badge,
 * gz-pulse-soft on a pending thumb, gz-status-ring around a lamp, gz-glint on a finished progress. It runs from
 * the first frame the piece is on stage, for as long as \`when\` holds, and starts over whenever \`when\` comes
 * back. Read the pose on the frame loop. It keeps the clock's time, as a CSS animation does, so pieces looping
 * together stay in step, and plays its direction: a round of alternate runs back from where the last one ended.
 * Honors prefers-reduced-motion, where the kit plays an animation once in a millisecond and then rests: the piece
 * then only rests.
 */
export function useSpatialLoop(animation: SpatialKeyframes | null, extent?: SpatialExtent, when = true): React.RefObject<SpatialPose> {
  const pose = React.useRef<SpatialPose>(SPATIAL_REST);
  const held = React.useRef(when);
  const clock = React.useRef<number | null>(animation && when ? 0 : null);
  if (held.current !== when) {
    held.current = when;
    clock.current = animation && when ? 0 : null;
  }
  // The delay holds the first round back only; after it the loop is the keyframes' own. Which rounds run
  // backwards is decided here, round by round, so the keyframes are sampled straight.
  const loop = React.useMemo(() => (animation ? { ...animation, delayMs: 0, direction: undefined } : null), [animation]);
  const delayMs = animation?.delayMs ?? 0;

  useFrame((_, delta) => {
    if (!loop || loop.durationMs <= 0 || clock.current === null) {
      pose.current = SPATIAL_REST;
      return;
    }
    clock.current += delta * 1000;
    const time = clock.current - delayMs;
    if (time < 0 || prefersReducedMotion()) {
      pose.current = SPATIAL_REST;
      return;
    }
    // A round that runs backwards (alternate, reverse) is the keyframes read from their end to their start.
    const round = Math.floor(time / loop.durationMs);
    const into = time - round * loop.durationMs;
    pose.current = spatialPoseAt(loop, spatialRoundReversed(animation as SpatialKeyframes, round) ? loop.durationMs - into : into, extent);
  });

  return pose;
}
`;export{e as default};