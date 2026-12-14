// Fullscreen for the store's game player. Dependency-free (tests/play-player.test.mjs loads it with fake documents).
//
// Two modes: "native" (the browser's Fullscreen API) and "css" (a fixed, full-viewport layout with the page scroll locked: what
// iPhone Safari gets, and what any browser gets when the API is missing or refuses). The player is laid out the same in both,
// so only this module knows the difference. The element asked for fullscreen is the document element, not the player itself:
// the games open dialogs and sheets in portals on <body>, and anything outside the fullscreen element would not be drawn.
//
// `enter()` must run inside the visitor's click (a browser grants fullscreen only to a gesture): the Play button calls it
// before it navigates, and the player page keeps the mode it finds.

export type FullscreenMode = "off" | "native" | "css";

/** The slice of `document` this module touches, so a test can pass a fake. */
export type FullscreenDoc = {
  fullscreenElement: unknown;
  documentElement: { requestFullscreen?: (options?: { navigationUI?: "hide" | "show" | "auto" }) => Promise<void> };
  exitFullscreen?: () => Promise<void>;
  addEventListener: (type: "fullscreenchange", listener: () => void) => void;
  removeEventListener: (type: "fullscreenchange", listener: () => void) => void;
  body?: { style: { overflow: string } };
};

export type FullscreenController = {
  /** The current mode. */
  get: () => FullscreenMode;
  subscribe: (listener: () => void) => () => void;
  /** True once, right after `enter()` ran: the player page asks it on arrival, to start the game at once when the visitor pressed Play. */
  consumeIntent: () => boolean;
  /** Enter fullscreen: native when the browser allows it, else the CSS mode. Resolves with the mode it reached. */
  enter: () => Promise<FullscreenMode>;
  /** Leave whichever mode is on. */
  exit: () => Promise<void>;
  /** Enter when off, exit when on. */
  toggle: () => Promise<FullscreenMode>;
};

export function createFullscreen(doc: FullscreenDoc | null): FullscreenController {
  let mode: FullscreenMode = "off";
  let previousOverflow = "";
  const listeners = new Set<() => void>();
  const set = (next: FullscreenMode) => {
    if (next === mode) return;
    // The page does not scroll behind a full-viewport player.
    if (doc?.body) {
      if (mode === "off") previousOverflow = doc.body.style.overflow;
      doc.body.style.overflow = next === "off" ? previousOverflow : "hidden";
    }
    mode = next;
    listeners.forEach((l) => l());
  };
  // Escape (or the browser's own exit) leaves native fullscreen without telling us: follow it, and keep the shell usable.
  const onChange = () => { if (mode === "native" && !doc?.fullscreenElement) set("off"); };
  doc?.addEventListener("fullscreenchange", onChange);
  let intent = false;
  const api: FullscreenController = {
    get: () => mode,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    consumeIntent() { const v = intent; intent = false; return v; },
    async enter() {
      intent = true;
      if (mode !== "off") return mode;
      const el = doc?.documentElement;
      if (el && typeof el.requestFullscreen === "function") {
        try {
          await el.requestFullscreen({ navigationUI: "hide" });
          set("native");
          return "native";
        } catch { /* denied: fall through to the CSS mode */ }
      }
      set("css");
      return "css";
    },
    async exit() {
      if (mode === "off") return;
      const native = mode === "native";
      set("off");
      if (native && doc?.fullscreenElement && typeof doc.exitFullscreen === "function") { try { await doc.exitFullscreen(); } catch { /* already out */ } }
    },
    async toggle() {
      if (mode === "off") return api.enter();
      await api.exit();
      return "off";
    },
  };
  return api;
}

/** The store's one controller, on the real document (nothing on the server). */
export const playerFullscreen = createFullscreen(typeof document === "undefined" ? null : (document as unknown as FullscreenDoc));
