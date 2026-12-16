// The materials the home page offers. Dependency-free (a test reads it).
// A material is switched on by its `status`: "soon" shows it as coming, "ready" makes it selectable. The switch, the
// live stage and the notes follow. Original, Liquid Glass and Paper are ready (Paper: `[data-material="paper"]` in src/styles).
export type MaterialStatus = "ready" | "soon";
export type HomeMaterial = {
  id: string;
  name: string;
  /** The value of the data-material attribute on the live stage. */
  attr: "plastic" | "glass" | "paper" | "business";
  tagline: string;
  status: MaterialStatus;
  /** An extra class for the stage, e.g. the soft colour backdrop glass needs. */
  stageClass?: string;
  /** The header menu offers the draw-on animation choice (Off, Animation, Animation with pencil) while this material is selected. */
  motionChoice?: boolean;
};

export const MATERIALS: HomeMaterial[] = [
  { id: "plastic", name: "Original", attr: "plastic", tagline: "Soft plastic: a face, a solid wall and a shadow that sinks when you press.", status: "ready" },
  { id: "glass", name: "Liquid Glass", attr: "glass", tagline: "Clear capsules and frosted boards that float over colour and swell when pressed.", status: "ready", stageClass: "gz-glass-backdrop" },
  { id: "paper", name: "Paper", attr: "paper", tagline: "Coloured pencil on paper: a drawn outline, crayon fills and a clay wall, with an opt-in draw-on animation.", status: "ready", motionChoice: true },
  { id: "business", name: "Business", attr: "business", tagline: "Compact controls, flat surfaces and aligned figures for everyday work.", status: "ready" },
];

export const DEFAULT_MATERIAL = "plastic";
export const readyMaterials = (list: HomeMaterial[] = MATERIALS) => list.filter((m) => m.status === "ready");
export const soonMaterials = (list: HomeMaterial[] = MATERIALS) => list.filter((m) => m.status === "soon");

/** The material a stored/requested id means. Unknown ids and materials that are not ready fall back to the default. */
export const resolveMaterial = (id: string | null | undefined, list: HomeMaterial[] = MATERIALS): HomeMaterial =>
  readyMaterials(list).find((m) => m.id === id) ?? list.find((m) => m.id === DEFAULT_MATERIAL) ?? list[0];
/** True when `id` is a known material that is ready (so the page may switch to it). */
export const canSetMaterial = (id: string, list: HomeMaterial[] = MATERIALS) => readyMaterials(list).some((m) => m.id === id);
/** The `data-material` value to put on <html>, or null for the default (the attribute is removed). */
export const materialAttrFor = (m: HomeMaterial): string | null => (m.id === DEFAULT_MATERIAL ? null : m.attr);
