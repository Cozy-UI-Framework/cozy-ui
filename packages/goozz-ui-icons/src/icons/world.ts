// World: the home and the sky. Soft faces belong to sky things only (sun, cloud, star).
import { circle, face, rays } from "../shapes";
import type { IconSource } from "../types";
import { DRAFTED_2026_12_14, honey, peach, sky } from "./tints";

const door = "M10 20v-3.5a2 2 0 0 1 4 0V20";

/** A house with a chimney and an arched door. */
export const house: IconSource = {
  name: "house",
  aliases: ["home"],
  tags: ["home", "building", "living", "residence", "start"],
  category: "world",
  style: "cozy",
  line: ["M3.5 11.5L12 4.5l8.5 7", "M5.8 9.8V19a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1V9.8", door, "M15.5 6.6V3.8h2.2v4.6"],
  tint: [peach("M6 10.2L12 5.3l6 4.9V19.5H6Z"), honey(`${door}Z`)],
  provenance: DRAFTED_2026_12_14,
};

/** A smiling sun with eight short rays. */
export const sun: IconSource = {
  name: "sun",
  aliases: [],
  tags: ["day", "light", "weather", "bright", "brightness"],
  category: "world",
  style: "cozy",
  line: [circle(12, 12, 4.6), ...rays(8, 7.2, 8.6), ...face(11.4)],
  tint: [honey(circle(12, 12, 4.6))],
  provenance: DRAFTED_2026_12_14,
};

const cloudShape = "M6.5 18.5h11a3.5 3.5 0 0 0 .6-6.95A5 5 0 0 0 8.6 9.6 4.5 4.5 0 0 0 6.5 18.5Z";

/** A smiling cloud. */
export const cloud: IconSource = {
  name: "cloud",
  aliases: [],
  tags: ["weather", "sky", "storage", "upload"],
  category: "world",
  style: "cozy",
  line: [cloudShape, ...face(13.6)],
  tint: [sky(cloudShape)],
  provenance: DRAFTED_2026_12_14,
};
