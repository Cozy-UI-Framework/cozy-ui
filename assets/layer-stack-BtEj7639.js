var e=`// Pure LIFO layer stack helpers for GameShell (and any layered game/simulation UI).
// Kept DOM-free so focus/layer sequencing can be tested deterministically in Node.

export type ShellLayerKind = "panel" | "overlay";

export type ShellLayer = {
  id: string;
  kind: ShellLayerKind;
  closeOnEscape: boolean;
  closeOnBackdrop: boolean;
};

/** Push a layer onto the top of the stack (if already present, update and move it to the top). */
export function pushLayer(stack: readonly ShellLayer[], layer: ShellLayer): ShellLayer[] {
  const rest = stack.filter((entry) => entry.id !== layer.id);
  return [...rest, layer];
}

/** Remove a layer by id while preserving the relative order of remaining layers. */
export function removeLayer(stack: readonly ShellLayer[], id: string): ShellLayer[] {
  return stack.filter((entry) => entry.id !== id);
}

/** Return the top-most layer, or undefined if the stack is empty. */
export function topLayer(stack: readonly ShellLayer[]): ShellLayer | undefined {
  return stack.length ? stack[stack.length - 1] : undefined;
}

/** Pop the top layer only if it allows Escape dismissal; returns the closed layer and the next stack. */
export function popEscapeLayer(stack: readonly ShellLayer[]): { closed: ShellLayer | undefined; next: ShellLayer[] } {
  const top = topLayer(stack);
  if (!top || !top.closeOnEscape) return { closed: undefined, next: [...stack] };
  return { closed: top, next: stack.slice(0, -1) };
}

/** 0-based depth of a layer id in the stack, or -1 if absent. */
export function layerDepth(stack: readonly ShellLayer[], id: string): number {
  return stack.findIndex((entry) => entry.id === id);
}
`;export{e as default};