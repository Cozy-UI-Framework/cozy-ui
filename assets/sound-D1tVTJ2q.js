var e=`import * as React from "react";
import {
  GOOZZ_SOUND_MATERIALS,
  GOOZZ_SOUND_PRESET,
  GOOZZ_THEME_PACK,
  GLASS_SOUND_PRESET,
  PAPER_SOUND_PRESET,
  PLASTIC_SOUND_PRESET,
  createSoundEngine,
  getSoundPreset,
  registerSoundPreset,
  renderGoozzSound,
  soundMaterialFor,
  type GoozzSoundCue,
  type GoozzSoundMaterial,
  type GoozzThemePack,
  type SoundCueSource,
  type SoundPreset,
} from "@/lib/sound-engine";

export type GoozzSoundContextValue = {
  muted: boolean;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  volume: number;
  setVolume: (volume: number) => void;
  preset: string;
  setPreset: (preset: string) => void;
  /** Play a cue. Pass the element that made it so the material preset can match its material. */
  play: (cue: GoozzSoundCue, target?: Element | null) => boolean;
};

const GoozzSoundContext = React.createContext<GoozzSoundContextValue | null>(null);

export type GoozzSoundProviderProps = {
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (volume: number) => void;
  /** Sound pack: "goozz" (default: Lotus Drops), "plastic", "glass", "paper", or one added with registerSoundPreset. */
  preset?: string;
  /** Override individual cues with custom Web Audio synth functions or audio file URLs. */
  overrides?: Partial<Record<GoozzSoundCue, SoundCueSource>>;
  children: React.ReactNode;
};

/** Optional Web Audio sound provider for Goozz UI controls and app-triggered outcome cues. */
function GoozzSoundProvider({
  muted: controlledMuted,
  defaultMuted = false,
  onMutedChange,
  volume: controlledVolume,
  defaultVolume = 0.7,
  onVolumeChange,
  preset: presetProp,
  overrides,
  children,
}: GoozzSoundProviderProps) {
  const [innerMuted, setInnerMuted] = React.useState(defaultMuted);
  const [innerVolume, setInnerVolume] = React.useState(defaultVolume);
  const [innerPreset, setInnerPreset] = React.useState(presetProp ?? "goozz");

  const muted = controlledMuted !== undefined ? controlledMuted : innerMuted;
  const volume = controlledVolume !== undefined ? controlledVolume : innerVolume;
  const preset = presetProp ?? innerPreset;

  const engineRef = React.useRef<ReturnType<typeof createSoundEngine> | null>(null);
  if (!engineRef.current) {
    engineRef.current = createSoundEngine({ muted, volume, preset, overrides });
  }

  React.useEffect(() => {
    engineRef.current?.setMuted(muted);
  }, [muted]);
  React.useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);
  React.useEffect(() => {
    engineRef.current?.setPreset(preset);
  }, [preset]);
  React.useEffect(() => {
    engineRef.current?.setOverrides(overrides);
  }, [overrides]);

  const setMuted = React.useCallback(
    (next: boolean) => {
      if (controlledMuted === undefined) setInnerMuted(next);
      engineRef.current?.setMuted(next);
      onMutedChange?.(next);
    },
    [controlledMuted, onMutedChange],
  );

  const toggleMuted = React.useCallback(() => setMuted(!muted), [muted, setMuted]);

  const setVolume = React.useCallback(
    (next: number) => {
      const clamped = Math.min(1, Math.max(0, next));
      if (controlledVolume === undefined) setInnerVolume(clamped);
      engineRef.current?.setVolume(clamped);
      onVolumeChange?.(clamped);
    },
    [controlledVolume, onVolumeChange],
  );

  const play = React.useCallback((cue: GoozzSoundCue, target?: Element | null) => engineRef.current?.play(cue, target) ?? false, []);

  const value = React.useMemo<GoozzSoundContextValue>(
    () => ({
      muted,
      setMuted,
      toggleMuted,
      volume,
      setVolume,
      preset,
      setPreset: setInnerPreset,
      play,
    }),
    [muted, setMuted, toggleMuted, volume, setVolume, preset, play],
  );

  return <GoozzSoundContext.Provider value={value}>{children}</GoozzSoundContext.Provider>;
}

export function useGoozzSound(): GoozzSoundContextValue {
  const ctx = React.useContext(GoozzSoundContext);
  if (!ctx) throw new Error("useGoozzSound must be used inside <GoozzSoundProvider>");
  return ctx;
}

export function useOptionalGoozzSound(): GoozzSoundContextValue | null {
  return React.useContext(GoozzSoundContext);
}

export {
  GoozzSoundProvider,
  GOOZZ_SOUND_MATERIALS,
  GOOZZ_SOUND_PRESET,
  GOOZZ_THEME_PACK,
  GLASS_SOUND_PRESET,
  PAPER_SOUND_PRESET,
  PLASTIC_SOUND_PRESET,
  createSoundEngine,
  getSoundPreset,
  registerSoundPreset,
  renderGoozzSound,
  soundMaterialFor,
};
export { createLotusDrops, LOTUS_REWARD_STAGGER, LOTUS_DROPS_SOUND_PRESET } from "@/lib/lotus-drops";
export type { GoozzSoundCue, GoozzSoundMaterial, GoozzThemePack, SoundCueSource, SoundPreset };
`;export{e as default};