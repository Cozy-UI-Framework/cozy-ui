// Status: alerts, notices and the bell.
import type { IconSource } from "../types";
import { DRAFTED_2026_12_14, honey } from "./tints";

const bellBody = "M6 16v-4.5a6 6 0 0 1 12 0V16l1.5 2h-15Z";

/** A bell with a bow on top. The clapper sits 0.5 higher than the draft so the line keeps 1 px clear of the canvas edge. */
export const bell: IconSource = {
  name: "bell",
  aliases: [],
  tags: ["notification", "alert", "alarm", "ring", "reminder"],
  category: "status",
  style: "cozy",
  line: [bellBody, "M10 20a2 2 0 0 0 4 0", "M12 5.5C10.5 3.6 9 3.8 9.3 5S12 5.5 12 5.5Z", "M12 5.5c1.5-1.9 3-1.7 2.7-.5S12 5.5 12 5.5Z"],
  tint: [honey(bellBody)],
  provenance: DRAFTED_2026_12_14,
};
