// What the whole store shares: the catalogue, the search text and the chosen shelf tab.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { PlayCategory, PlayItem } from "./data/inventory";

export type StoreState = { items: readonly PlayItem[]; q: string; setQ: (q: string) => void; shelf: PlayCategory | "all"; setShelf: (s: PlayCategory | "all") => void; results: PlayItem[] | null };
const Ctx = createContext<StoreState | null>(null);
export const useStore = () => { const v = useContext(Ctx); if (!v) throw new Error("useStore needs <StoreProvider>"); return v; };

/** Matches every word of the query against a title, tagline, pitch, tags and the lines inside. */
export const matches = (item: PlayItem, q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = [item.title, item.tagline, item.pitch, item.id, ...item.tags, ...item.inside].join(" ").toLowerCase();
  return words.every((w) => hay.includes(w));
};

export function StoreProvider({ items, children }: { items: readonly PlayItem[]; children: ReactNode }) {
  const [q, setQ] = useState("");
  const [shelf, setShelf] = useState<PlayCategory | "all">("all");
  const results = useMemo(() => (q.trim() ? items.filter((i) => matches(i, q)) : null), [items, q]);
  return <Ctx.Provider value={{ items, q, setQ, shelf, setShelf, results }}>{children}</Ctx.Provider>;
}
