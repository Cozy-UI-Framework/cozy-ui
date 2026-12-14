// Actions: plain where they must read at 16 px (x, check), cozy where there is room for a story (search).
import { circle } from "../shapes";
import type { IconSource } from "../types";
import { clay, DRAFTED_2026_12_14, sky } from "./tints";

export const x: IconSource = {
  name: "x",
  aliases: [],
  tags: ["close", "cancel", "remove", "delete", "dismiss", "cross"],
  category: "actions",
  style: "plain",
  line: ["M6 6l12 12", "M18 6L6 18"],
  tint: [],
  provenance: DRAFTED_2026_12_14,
};

export const check: IconSource = {
  name: "check",
  aliases: [],
  tags: ["done", "tick", "confirm", "complete", "yes"],
  category: "actions",
  style: "plain",
  line: ["M5 12.5l4.5 4.5L19 7"],
  tint: [],
  provenance: DRAFTED_2026_12_14,
};

/** A lens with a shine and a capsule handle. */
export const search: IconSource = {
  name: "search",
  aliases: [],
  tags: ["find", "magnifier", "lens", "look", "zoom"],
  category: "actions",
  style: "cozy",
  line: [circle(10.5, 10.5, 6), "M7.6 9a3.2 3.2 0 0 1 2.2-2", "M15 15l1.2 1.2", "M16.4 15.2l3.6 3.6a1.4 1.4 0 0 1-2 2l-3.6-3.6Z"],
  tint: [sky(circle(10.5, 10.5, 6)), clay("M16.4 15.2l3.6 3.6a1.4 1.4 0 0 1-2 2l-3.6-3.6Z")],
  provenance: DRAFTED_2026_12_14,
};
