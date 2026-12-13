// Docs only. Lets every Spatial demo be tried in VR and AR on a desktop: when the browser has no real WebXR for a
// mode, "Enter WebXR VR/AR" enters an emulated Meta Quest 3 (@0xtrou/cozy-ui-xr-emulator, built on IWER).
//
// Lazy: the package is imported only when a session is entered (or the switch is turned on) with emulation on,
// never on page load. Install order: @react-three/xr reads navigator.xr when a session is requested, not when its
// store is created, so installing right before the request is early enough; useCozyXR needs no change. The package
// installs with forceInstall, so it replaces a desktop Chromium's own navigator.xr, and uninstall puts that back.
// ?xr=emulate (xr-flag.ts) installs it before the page mounts and starts the switch on. The kit (@0xtrou/cozy-ui) never imports this file (tests/xr-emulator.test.mjs).
import * as React from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { XREmulatorHandle } from "@0xtrou/cozy-ui-xr-emulator";

export type XrMode = "immersive-vr" | "immersive-ar";

type State = {
  /** What the browser itself supports, read before any emulator exists. null until known. */
  native: { vr: boolean; ar: boolean } | null;
  /** The visitor's choice; null follows the default (on for a mode the browser does not support). */
  choice: boolean | null;
  installed: boolean;
  loading: boolean;
  error: string | null;
  /** How the emulated controllers are driven, one at a time: "scene", the controllers in the scene alone; or
   * "devui", IWER's DevUI over them (mode button, keyboard and mouse, every controller button). */
  controls: "scene" | "devui";
};

const initial: State = { native: null, choice: null, installed: false, loading: false, error: null, controls: "scene" };
let state: State = initial;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  applyControls();
  listeners.forEach((l) => l());
};

/** Shows IWER's DevUI only in the "devui" controls, so the two ways of driving the controllers never show at once. */
function applyControls(): void {
  const devui = handle?.device.devui;
  if (!devui) return;
  const display = state.controls === "devui" ? "" : "none";
  devui.devUIContainer.style.display = display;
  devui.devUICanvas.style.display = display;
}

/** The emulated headset (IWER XRDevice) while installed, for tooling that poses it, such as the launch-shots harness. */
export function xrEmulatorDevice(): XREmulatorHandle["device"] | undefined {
  return handle?.device;
}

/** Chooses how the emulated controllers are driven. */
export function setXrControls(controls: State["controls"]): void {
  set({ controls });
}

let handle: XREmulatorHandle | undefined;
let pending: Promise<void> | undefined;
let detecting: Promise<void> | undefined;

/** True when the page is in its own emulated-headset state from ?xr=emulate (installed by main.tsx before mount). */
export function adoptInstalled(h: XREmulatorHandle): void {
  handle = h;
  set({ installed: true, choice: true, native: { vr: false, ar: false } });
}

/** Asks the browser what it supports natively, once and before an emulator can hide it. Loads nothing. */
export function detectNative(): Promise<void> {
  if (typeof navigator === "undefined" || state.native || state.installed) return Promise.resolve();
  detecting ??= (async () => {
    const xr = (navigator as Navigator & { xr?: XRSystem }).xr;
    const ask = (mode: XrMode) => (xr?.isSessionSupported ? xr.isSessionSupported(mode).catch(() => false) : Promise.resolve(false));
    const [vr, ar] = await Promise.all([ask("immersive-vr"), ask("immersive-ar")]);
    if (!state.installed) set({ native: { vr, ar } });
  })();
  return detecting;
}

/** Whether a mode is entered on the emulated headset: the visitor's choice, else on unless the browser supports the mode. */
export function emulationOn(s: State, mode: XrMode): boolean {
  if (s.choice !== null) return s.choice;
  const native = s.native ? (mode === "immersive-vr" ? s.native.vr : s.native.ar) : false;
  return !native;
}

/** Loads the emulator package (its own chunk, with iwer) and installs the headset. Idempotent. */
export function installEmulator(): Promise<void> {
  if (state.installed) return Promise.resolve();
  pending ??= (async () => {
    set({ loading: true, error: null });
    try {
      await detectNative();
      const { installXREmulator } = await import("@0xtrou/cozy-ui-xr-emulator");
      handle = installXREmulator();
      await installDevUI(handle);
      set({ installed: true });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "The emulator could not be loaded." });
      throw e;
    } finally {
      pending = undefined;
      set({ loading: false });
    }
  })();
  return pending;
}

/** Restores the browser's own navigator.xr. */
export function uninstallEmulator(): void {
  handle?.uninstall();
  handle = undefined;
  set({ installed: false });
}

/** ?xr=emulate: install before React mounts and keep the handle, so the switch starts on and can turn it off. */
export async function installDocsEmulatorFromFlag(): Promise<void> {
  await detectNative();
  const { installXREmulator } = await import("@0xtrou/cozy-ui-xr-emulator");
  const h = installXREmulator();
  await installDevUI(h);
  adoptInstalled(h);
}

/** IWER's DevUI over an emulated session: the controller / hand mode button, the keyboard and mouse to move the
 * headset and the controllers, and the controller buttons to press. Its own chunk, loaded with the emulator. */
async function installDevUI(h: XREmulatorHandle): Promise<void> {
  // The screenshot harness (shots.html) turns it off with <html data-xr-devui="off">, for clean gallery shots.
  if (h.device.devui || document.documentElement.dataset.xrDevui === "off") return;
  const { DevUI } = await import("@iwer/devui");
  h.device.installDevUI(DevUI);
  applyControls();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export type XrEmulation = {
  state: State;
  /** Whether a mode is entered emulated right now. */
  on: (mode: XrMode) => boolean;
  /** Turns emulation on or off for every mode. On loads and installs the emulator; off restores the browser's own WebXR. */
  setOn: (on: boolean) => Promise<void>;
  /** Installs the emulator when `mode` is emulated and it is not installed yet; removes it when `mode` is not emulated. Call before requesting a session. */
  prepare: (mode: XrMode) => Promise<void>;
};

/** Emulation state for a demo toolbar. `endSession` is called before the emulator is removed. */
export function useXrEmulation(endSession?: () => Promise<void>): XrEmulation {
  const s = React.useSyncExternalStore(subscribe, () => state, () => initial);
  React.useEffect(() => {
    void detectNative();
  }, []);
  const end = React.useRef(endSession);
  end.current = endSession;
  return React.useMemo<XrEmulation>(
    () => ({
      state: s,
      on: (mode) => emulationOn(s, mode),
      setOn: async (on) => {
        await detectNative();
        set({ choice: on });
        if (on) await installEmulator().catch(() => undefined);
        else if (state.installed) {
          await end.current?.();
          uninstallEmulator();
        }
      },
      prepare: async (mode) => {
        await detectNative();
        if (emulationOn(state, mode)) await installEmulator();
        else if (state.installed) {
          await end.current?.();
          uninstallEmulator();
        }
      },
    }),
    [s],
  );
}

/** The labelled switch of a demo toolbar, and what to know when it is on. */
export function EmulatedQuestSwitch({ emulation, sessionMode, onExit }: { emulation: XrEmulation; sessionMode: "none" | XrMode; onExit: () => Promise<void> | void }) {
  const mode: XrMode = sessionMode === "immersive-ar" ? "immersive-ar" : "immersive-vr";
  const { state: s } = emulation;
  const hintId = React.useId();
  const on = emulation.on(mode);
  const hint = s.error
    ? "Could not load the emulator."
    : on
      ? "No headset needed: VR and AR run on an emulated headset."
      : "Using this browser's own WebXR.";
  return (
    <div className="flex flex-wrap items-center gap-2" data-slot="xr-emulation">
      <label className="flex items-center gap-2 text-xs font-semibold text-[var(--cz-text)]">
        <Switch
          data-slot="xr-emulation-switch"
          checked={on}
          pending={s.loading}
          onCheckedChange={(next) => void emulation.setOn(next)}
          aria-describedby={hintId}
        />
        Emulated Quest 3
      </label>
      {sessionMode !== "none" && s.installed && <EmulatedSessionBar mode={sessionMode} onExit={onExit} controls={s.controls} />}
      <span id={hintId} className={`text-xs ${s.error ? "font-semibold text-[var(--cz-text)]" : "text-[var(--cz-text-muted)]"}`} role={s.error ? "alert" : undefined}>
        {hint}
      </span>
    </div>
  );
}

/**
 * IWER presents an emulated session in a fixed layer over the whole page (z-index 999), so the stage's own buttons
 * cannot be reached while it runs. This bar sits above that layer, at the bottom between the DevUI controller panels and clear of its mode buttons at the top: it says the session is emulated and ends it.
 * Escape ends it too.
 */
function EmulatedSessionBar({ mode, onExit, controls }: { mode: XrMode; onExit: () => Promise<void> | void; controls: State["controls"] }) {
  const exit = React.useRef(onExit);
  exit.current = onExit;
  const label = mode === "immersive-ar" ? "AR" : "VR";
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") void exit.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      data-slot="xr-emulated-bar"
      role="status"
      className="fixed bottom-3 left-1/2 z-[1000] flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-[var(--cz-outline)] bg-[var(--cz-surface)] px-3 py-2 text-[var(--cz-text)] shadow-md"
    >
      <Badge variant="info" data-slot="xr-emulated-badge">Emulated Quest 3 {label} session</Badge>
      {handle?.device.devui && (
        <ToggleGroup
          type="single"
          value={controls}
          onValueChange={(next) => next && setXrControls(next as State["controls"])}
          aria-label="How the controllers are driven"
        >
          <ToggleGroupItem value="scene">Controllers</ToggleGroupItem>
          <ToggleGroupItem value="devui">DevUI + keyboard</ToggleGroupItem>
        </ToggleGroup>
      )}
      <Button size="sm" variant="destructive" autoFocus onClick={() => void exit.current()}>
        Exit {label} session
      </Button>
      <span className="text-xs text-[var(--cz-text-muted)]">or press Esc</span>
    </div>,
    document.body,
  );
}
