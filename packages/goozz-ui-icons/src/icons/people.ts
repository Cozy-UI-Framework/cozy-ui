// People and comms.
import { roundRect, smallHeart } from "../shapes";
import type { IconSource } from "../types";
import { DRAFTED_2026_12_14, peach, rose } from "./tints";

const heartShape = "M12 19.5s-7.5-4.4-7.5-9.8A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 9.8-7.5 9.8Z";

/** A plump heart with a shine. */
export const heart: IconSource = {
  name: "heart",
  aliases: [],
  tags: ["like", "love", "favourite", "favorite", "health"],
  category: "people",
  style: "cozy",
  line: [heartShape, "M7.3 10.2a2 2 0 0 1 1.6-1.9"],
  tint: [rose(heartShape)],
  provenance: DRAFTED_2026_12_14,
};

const envelope = roundRect(3, 5.5, 18, 13, 2.5);
const seal = smallHeart(12, 13.8, 1.3);

/** An envelope sealed with a heart. */
export const mail: IconSource = {
  name: "mail",
  aliases: [],
  tags: ["email", "letter", "message", "envelope", "inbox"],
  category: "people",
  style: "cozy",
  line: [envelope, "M3.8 7.2L12 12.4l8.2-5.2", seal],
  tint: [peach(envelope), rose(seal)],
  provenance: DRAFTED_2026_12_14,
};
