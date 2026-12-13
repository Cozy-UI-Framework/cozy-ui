// Paper material: shared types. Dependency-free (tests import it).
export type RGB = [number, number, number];
export type RGBA = [number, number, number, number];
export type PaperMotion = "cartoon" | "draw" | "none";
/** Defaults: motion "cartoon", pencil true. motion true = "cartoon", false = "none". */
export type PaperOptions = { motion?: PaperMotion | boolean; pencil?: boolean };
export type PaperFeatures = { draw: boolean; sweep: boolean; land: boolean };
export type FeatureEnv = {
  supports?: (prop: string, value: string) => boolean;
  smil?: boolean;
  objectUrl?: boolean;
  registerProperty?: boolean;
  additiveAnimation?: boolean;
};
