// Goozz extras: game and cozy-kit icons that Lucide does not have.
import { circle, roundRect, star } from "../shapes";
import type { IconSource } from "../types";
import { clay, DRAFTED_2026_12_14, honey } from "./tints";

/** A gold coin with a star and a shine. */
export const coin: IconSource = {
  name: "coin",
  aliases: [],
  tags: ["money", "gold", "currency", "reward", "game"],
  category: "goozz",
  style: "cozy",
  line: [circle(12, 12, 8.5), circle(12, 12, 5.5), star(12, 12.3, 3.4, 1.6), "M6.8 9.5a5.8 5.8 0 0 1 2.4-2.8"],
  tint: [honey(circle(12, 12, 8.5))],
  provenance: DRAFTED_2026_12_14,
};

const lid = "M3.5 10.5V9.5a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v1";

/** A treasure chest with a domed lid and a lock plate. */
export const chest: IconSource = {
  name: "chest",
  aliases: [],
  tags: ["treasure", "loot", "reward", "box", "game"],
  category: "goozz",
  style: "cozy",
  line: [roundRect(3.5, 10.5, 17, 9.5, 2), lid, "M3.5 13.5h17", roundRect(10.5, 12, 3, 3.5, 0.8)],
  tint: [honey(roundRect(3.5, 10.5, 17, 9.5, 2)), clay(`${lid}Z`)],
  provenance: DRAFTED_2026_12_14,
};
