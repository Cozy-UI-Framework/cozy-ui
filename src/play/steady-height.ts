// The player's height in the CSS fullscreen mode (iPhone Safari), which cannot hide Safari's bars. They collapse and come back as
// the visitor touches the screen; following them resized the game each time. The height is taken once, and changes only when the
// phone turns (the width changes) or once to shrink, so a bar that comes back never covers the game. It never grows back.

export type Steady = { width: number; height: number };

export function nextSteady(prev: Steady | null, width: number, height: number): Steady {
  if (!prev || prev.width !== width) return { width, height };
  return height < prev.height ? { width, height } : prev;
}
