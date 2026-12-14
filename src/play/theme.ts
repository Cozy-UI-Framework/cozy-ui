// The look switch of the store: material and palette, on <html> (data-material, data-palette), saved under the same
// localStorage keys as the docs so a visitor's choice follows them between the two. The inline script of index.html applies
// the saved look before the first paint; this module changes it afterwards.
import { useSyncExternalStore } from "react";

export const MATERIALS = [{ id: "plastic", label: "Plastic" }, { id: "glass", label: "Glass" }, { id: "paper", label: "Paper" }] as const;
export const PALETTES = [
  { id: "auto", label: "Automatic" }, { id: "village", label: "Village" }, { id: "meadow", label: "Meadow" },
  { id: "lotus", label: "Lotus" }, { id: "river", label: "River" }, { id: "lantern", label: "Lantern (dark)" },
] as const;

const KEYS = { material: "gz-material", palette: "gz-palette" } as const;
const listeners = new Set<() => void>();
const valid = {
  material: (v: string | null): v is string => !!v && MATERIALS.some((m) => m.id === v),
  palette: (v: string | null): v is string => !!v && PALETTES.some((p) => p.id === v),
};

function read(kind: "material" | "palette"): string {
  if (typeof document === "undefined") return kind === "material" ? "plastic" : "auto";
  const attr = document.documentElement.getAttribute(`data-${kind}`);
  if (valid[kind](attr)) return attr;
  return kind === "material" ? "plastic" : "auto";
}

export function setLook(kind: "material" | "palette", id: string) {
  if (!valid[kind](id)) return;
  const root = document.documentElement;
  if (id === "auto" || (kind === "material" && id === "plastic")) root.removeAttribute(`data-${kind}`);
  else root.setAttribute(`data-${kind}`, id);
  try { localStorage.setItem(KEYS[kind], id); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));
export const useMaterialId = () => useSyncExternalStore(subscribe, () => read("material"), () => "plastic");
export const usePaletteId = () => useSyncExternalStore(subscribe, () => read("palette"), () => "auto");
