export const flavours = [
  ["Peach", "Tap or sweep the sweets", "#ff93a6"],
  ["Honey", "Follow the golden spark", "#ffbd49"],
  ["Matcha", "Pop opposite pairs", "#9dd97a"],
  ["Blueberry", "Play the star backwards", "#9daafa"],
  ["Melon", "Hop around the ring", "#56d5bc"],
  ["Festival", "Play the rainbow", "#df9bf7"],
] as const;
const paths = [
  [],
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 4, 1, 5, 2, 6, 3, 7],
  [7, 6, 5, 4, 3, 2, 1, 0],
  [0, 3, 6, 1, 4, 7, 2, 5],
  [0, 2, 4, 6, 7, 5, 3, 1],
];
export function nextSweet(level: number, popped: number[]) {
  return paths[level]?.[popped.length];
}
export function popSweet(level: number, popped: number[], index: number) {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index > 7 ||
    popped.includes(index)
  )
    return popped;
  const target = nextSweet(level, popped);
  return target !== undefined && target !== index ? popped : [...popped, index];
}
