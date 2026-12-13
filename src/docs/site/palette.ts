// Palette choice as a tiny external store: only components that read it re-render,
// so changing it never touches the page content (important while it hydrates).
import { useSyncExternalStore } from "react";
import { canSetMaterial, DEFAULT_MATERIAL, materialAttrFor, resolveMaterial } from "../pages/home/materials-data";

const KEY = "cz-palette";
const listeners = new Set<() => void>();
let current: string | null = null;

function read() {
  if (current === null) {
    try { current = localStorage.getItem(KEY) || "auto"; } catch { current = "auto"; }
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
  try { localStorage.setItem(KEY, p); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}
export function usePalette() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    read,
    () => "auto",
  );
}
/** Inline in <head>: applies the saved palette before the first paint. */
export const PALETTE_BOOT = `try{var p=localStorage.getItem("${KEY}");if(p&&p!=="auto")document.documentElement.setAttribute("data-palette",p)}catch(e){}`;

// Material: any ready material from materials-data.ts ("plastic" = no attribute), same tiny-store pattern.
const MKEY = "cz-material";
const mListeners = new Set<() => void>();
let material: string | null = null;
function readMaterial() {
  if (material === null) {
    try { material = resolveMaterial(localStorage.getItem(MKEY)).id; } catch { material = DEFAULT_MATERIAL; }
  }
  return material;
}
function commitMaterial(id: string) {
  material = id;
  const attr = materialAttrFor(resolveMaterial(id));
  const root = document.documentElement;
  if (attr) root.setAttribute("data-material", attr);
  else root.removeAttribute("data-material");
  try { localStorage.setItem(MKEY, id); } catch { /* private mode */ }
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
export type PaperMotionChoice = "off" | "draw" | "pencil";
const PKEY = "cz-paper-motion";
const pListeners = new Set<() => void>();
let paperMotion: PaperMotionChoice | null = null;
export const isPaperMotionChoice = (v: unknown): v is PaperMotionChoice => v === "off" || v === "draw" || v === "pencil";
function readPaperMotion(): PaperMotionChoice {
  if (paperMotion === null) {
    try { const v = localStorage.getItem(PKEY); paperMotion = isPaperMotionChoice(v) ? v : "off"; } catch { paperMotion = "off"; }
  }
  return paperMotion;
}
/** The painter options for a choice. */
export function paperOptionsFor(choice: PaperMotionChoice): { motion: "none" | "draw" | "cartoon"; pencil: boolean } {
  return choice === "draw" ? { motion: "draw", pencil: false } : choice === "pencil" ? { motion: "cartoon", pencil: true } : { motion: "none", pencil: false };
}
export function setPaperMotion(v: string) {
  if (!isPaperMotionChoice(v) || v === readPaperMotion()) return;
  paperMotion = v;
  try { localStorage.setItem(PKEY, v); } catch { /* private mode */ }
  pListeners.forEach((l) => l());
}
export function usePaperMotion(): PaperMotionChoice {
  return useSyncExternalStore((l) => (pListeners.add(l), () => pListeners.delete(l)), readPaperMotion, () => "off");
}
