// Palette choice as a tiny external store: only components that read it re-render,
// so changing it never touches the page content (important while it hydrates).
import { useSyncExternalStore } from "react";
import { isPaperMotionChoice, type PaperMotionChoice } from "./paper-motion";
import { canSetMaterial, DEFAULT_MATERIAL, materialAttrFor, resolveMaterial } from "../pages/home/materials-data";
import tokens from "../../tokens/tokens.json";
import { readThemeQuery, themeSearch, type ThemeState } from "./theme-url";

// The look can come from the link (?palette=, ?material=, ?motion=; theme-url.ts). A value in the link wins over the saved
// one and is saved, and every change is written back into the address (replaceState), so the address is always shareable.
const PALETTES = Object.keys((tokens as { palettes: Record<string, unknown> }).palettes);
let fromUrl: Partial<ThemeState> | null = null;
function urlTheme(): Partial<ThemeState> {
  if (fromUrl === null) {
    try {
      fromUrl = readThemeQuery(window.location.search, {
        palette: (v) => v === "auto" || PALETTES.includes(v),
        material: (v) => canSetMaterial(v),
        motion: (v) => isPaperMotionChoice(v),
      });
    } catch { fromUrl = {}; }
  }
  return fromUrl;
}
function save(key: string, v: string) { try { localStorage.setItem(key, v); } catch { /* private mode */ } }
/** Writes the current look into the address bar, keeping the path, the other parameters and the hash. No history entry. */
export function syncThemeUrl() {
  if (typeof window === "undefined") return;
  const search = themeSearch(window.location.search, { palette: read(), material: readMaterial(), motion: readPaperMotion() });
  if (search === window.location.search) return;
  window.history.replaceState(window.history.state, "", window.location.pathname + search + window.location.hash);
}

const KEY = "cz-palette";
const listeners = new Set<() => void>();
let current: string | null = null;

function read() {
  if (current === null) {
    const u = urlTheme().palette;
    if (u) { current = u; save(KEY, u); }
    else try { const v = localStorage.getItem(KEY); current = v && (v === "auto" || PALETTES.includes(v)) ? v : "auto"; } catch { current = "auto"; }
  }
  return current;
}
function apply(p: string) {
  const root = document.documentElement;
  if (p === "auto") root.removeAttribute("data-palette");
  else root.setAttribute("data-palette", p);
}
export function setPalette(p: string) {
  current = p;
  apply(p);
  save(KEY, p);
  syncThemeUrl();
  listeners.forEach((l) => l());
}
export function usePalette() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    read,
    () => "auto",
  );
}

// Material: any ready material from materials-data.ts ("plastic" = no attribute), same tiny-store pattern.
const MKEY = "cz-material";
const mListeners = new Set<() => void>();
let material: string | null = null;
function readMaterial() {
  if (material === null) {
    const u = urlTheme().material;
    if (u) { material = u; save(MKEY, u); }
    else try { material = resolveMaterial(localStorage.getItem(MKEY)).id; } catch { material = DEFAULT_MATERIAL; }
  }
  return material;
}
function commitMaterial(id: string) {
  material = id;
  const attr = materialAttrFor(resolveMaterial(id));
  const root = document.documentElement;
  if (attr) root.setAttribute("data-material", attr);
  else root.removeAttribute("data-material");
  save(MKEY, id);
  syncThemeUrl();
  mListeners.forEach((l) => l());
}
/** Switch material, instantly. Unknown or not-ready ids are ignored. */
export function setMaterial(id: string) {
  if (!canSetMaterial(id) || id === readMaterial()) return;
  commitMaterial(id);
}
export function useMaterial() {
  return useSyncExternalStore(
    (l) => (mListeners.add(l), () => mListeners.delete(l)),
    readMaterial,
    () => DEFAULT_MATERIAL,
  );
}

// Paper motion (only offered while the material is Paper): "off" (default, drawn at once), "draw" (components are drawn in,
// no pencil) or "pencil" (drawn in by a pencil). Same tiny-store pattern; PaperRuntime re-inits the painter when it changes.
export { isPaperMotionChoice, paperOptionsFor, type PaperMotionChoice } from "./paper-motion";
const PKEY = "cz-paper-motion";
const pListeners = new Set<() => void>();
let paperMotion: PaperMotionChoice | null = null;
function readPaperMotion(): PaperMotionChoice {
  if (paperMotion === null) {
    const u = urlTheme().motion;
    if (u && isPaperMotionChoice(u)) { paperMotion = u; save(PKEY, u); }
    else try { const v = localStorage.getItem(PKEY); paperMotion = isPaperMotionChoice(v) ? v : "off"; } catch { paperMotion = "off"; }
  }
  return paperMotion;
}
export function setPaperMotion(v: string) {
  if (!isPaperMotionChoice(v) || v === readPaperMotion()) return;
  paperMotion = v;
  save(PKEY, v);
  syncThemeUrl();
  pListeners.forEach((l) => l());
}
export function usePaperMotion(): PaperMotionChoice {
  return useSyncExternalStore((l) => (pListeners.add(l), () => pListeners.delete(l)), readPaperMotion, () => "off");
}
