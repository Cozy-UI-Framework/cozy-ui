// The sections of Goozz Spatial, in reading order. A component page says which one it belongs to with `section`
// (a missing section means "Components"). The Core sections carry the titles of the 2D sidebar, so one control is
// found under the same title in 2D and in 3D.
// Kept apart from index.ts, which needs Vite: scripts/spatial-collect.mjs reads this list under plain Node.
export const SPATIAL_SECTION_ORDER = ["Components", "Forms", "Simulation & controls", "Layout", "Overlays", "Feedback", "Data display", "Navigation", "Motion & video", "Game kit", "Props & camera"] as const;
export type SpatialSection = (typeof SPATIAL_SECTION_ORDER)[number];
