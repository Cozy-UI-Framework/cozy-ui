import { createLotusDrops, LOTUS_REWARD_STAGGER } from "@/components/ui/sound";
export const stagger = LOTUS_REWARD_STAGGER;
let ctx: AudioContext | undefined,
  pack: ReturnType<typeof createLotusDrops> | undefined,
  score: HTMLAudioElement | undefined,
  fade = 0,
  silent = false;
let mix = { music: 60, buttons: 65, combat: 65, rewards: 80 };
export function configure(v: typeof mix) {
  mix = v;
  pack?.configure(v);
}
export function setSilent(v: boolean) {
  silent = v;
  pack?.mute(v);
  if (score) score.muted = v;
}
export function unlock() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    pack = createLotusDrops(ctx);
    pack.configure(mix);
    pack.mute(silent);
  }
  if (ctx.state === "suspended") void ctx.resume();
}
export function dispose() {
  cancelAnimationFrame(fade);
  score?.pause();
  score = undefined;
  pack?.hush();
  pack = undefined;
  void ctx?.close();
  ctx = undefined;
}
export function sound(id: number) {
  pack?.sound(id);
}
export function quack() {
  pack?.quack();
}
export function claimSound() {
  pack?.claimSound();
}
export function hush() {
  pack?.hush();
}
export function finish(won: boolean, rarity: string, boss: boolean) {
  pack?.finish(won, rarity, boss);
}
export function ui(action: "build" | "upgrade" | "buy" | "perk") {
  pack?.ui(action);
}
export function buttonAudio() {
  const fire = (e: Event) => {
    const b = (e.target as Element)?.closest?.(
      'button,[role="tab"],[role="radio"],[role="switch"]',
    );
    if (
      !b ||
      !b.closest(".duck-siege,.gz-gamemenu,.gz-reward") ||
      b.matches(":disabled,[aria-disabled=true]")
    )
      return;
    unlock();
    if (b.closest(".gz-reward__actions") || b.matches(".pad:not(.built)"))
      return;
    const label = (b.getAttribute("aria-label") || b.textContent || "").trim();
    if (e.type === "pointerdown") pack?.play("press");
    else if (!/upgrade|buy|take it/i.test(label))
      pack?.play(
        /close|pause|back|sell/i.test(label)
          ? "panelClose"
          : b.matches(".blueprint")
            ? "panelOpen"
            : "release",
      );
  };
  document.addEventListener("pointerdown", fire, true);
  document.addEventListener("click", fire, true);
  return () => {
    document.removeEventListener("pointerdown", fire, true);
    document.removeEventListener("click", fire, true);
  };
}
export function music(play: boolean, volume: number, duck = false) {
  cancelAnimationFrame(fade);
  if (!score && !play) return;
  const track = (score ??= new Audio("/play/assets/duck-siege/lotus.mp3"));
  track.loop = true;
  track.muted = silent;
  if (silent || !play || !volume) {
    track.pause();
    return;
  }
  const target = volume * 0.005 * (duck ? 0.18 : 1);
  if (track.paused) {
    track.volume = target;
    track.play().catch(() => {});
    return;
  }
  const begin = performance.now(),
    v = track.volume;
  const ramp = (now: number) => {
    const p = Math.min(1, (now - begin) / 140);
    track.volume = Math.max(0, v + (target - v) * p);
    if (p < 1) fade = requestAnimationFrame(ramp);
  };
  fade = requestAnimationFrame(ramp);
}
