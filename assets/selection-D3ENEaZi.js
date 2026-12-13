var e=`// Pure helpers for synchronized entity selection across 3D scenes, 2D schematics, charts and panels.

export type SelectionId = string | null;

export type SelectionState = {
  selectedId: SelectionId;
  hoveredId: SelectionId;
};

export function toggleSelection(current: SelectionId, next: string, allowDeselect = false): SelectionId {
  if (allowDeselect && current === next) return null;
  return next;
}

export function isEntitySelected(selectedId: SelectionId, entityId?: string | null): boolean {
  return Boolean(entityId && selectedId === entityId);
}
`;export{e as default};