export const toys = [
  ["Moon Rabbit", "🐰", "Sweep the sweets or stretch the rabbit", "#ff93a6"],
  ["Jelly Cat", "🍮", "Squish and stretch the jelly", "#ffad51"],
  ["Carrot Patch", "🥕", "Pull carrots up, tap to replant", "#91ce75"],
  ["Toast Tunes", "🍞", "Glide across the slices to play", "#ffcb76"],
  ["Choco Snap", "🍫", "Break the squares and press them back", "#c88868"],
  ["Lily Pond", "🪷", "Brush the buds to open or close them", "#60d3c4"],
] as const;
export type Zone = [number, number, number, number];
// Orthographic coordinates, positive Y points up.
export function zones(id: number): Zone[] {
  if (id === 1) return [[0, 0, 76, 75]];
  if (id === 3) return Array.from({ length: 8 }, (_, i) => [(i - 3.5) * 11, 0, 11, 54]);
  if (id === 5) return [[0, 0, 28, 28], ...Array.from({ length: 6 }, (_, i): Zone => {
    const a = i * Math.PI / 3;
    return [31 * Math.sin(a), 31 * Math.cos(a), 27, 27];
  })];
  return Array.from({ length: 9 }, (_, i) => [26 * (i % 3 - 1), (1 - Math.floor(i / 3)) * 24, 25, 23]);
}
export type PlayState = { id: number; active: number; hits: number[]; toggles: boolean[]; dx: number; dy: number; grabX: number; grabY: number };
export function fresh(id: number): PlayState {
  const count = zones(id).length;
  return { id, active: -1, hits: Array(count).fill(0), toggles: Array(count).fill(false), dx: 0, dy: 0, grabX: 0, grabY: 0 };
}
export function trigger(s: PlayState, i: number) {
  if (i < 0 || i >= s.hits.length || !Number.isInteger(i)) return;
  s.hits[i]++;
  if (s.id === 2 || s.id >= 4) s.toggles[i] = !s.toggles[i];
}
