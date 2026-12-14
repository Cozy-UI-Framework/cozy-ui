// Arrows and chevrons: plain and untinted, so they read at 16 px. The big arrow and the player's arrow are game
// markers and carry a tint.
import type { IconSource } from "../types";
import { cozy, plain } from "./make";
import { DRAFTED_2026_12_14, honey } from "./tints";

const p = plain("arrows");
const c = cozy("arrows");
const drafted = { provenance: DRAFTED_2026_12_14 };

export const chevronDown: IconSource = p("chevron-down", "expand open dropdown more caret", ["M6 9l6 6 6-6"], drafted);
export const chevronUp = p("chevron-up", "collapse close caret up", ["M6 15l6-6 6 6"], drafted);
export const chevronLeft = p("chevron-left", "back previous caret", ["M15 6l-6 6 6 6"], drafted);
export const chevronRight = p("chevron-right", "next forward caret more", ["M9 6l6 6-6 6"], drafted);
export const chevronsUpDown = p("chevrons-up-down", "sort select expand collapse", ["M7.5 9L12 4.5 16.5 9", "M7.5 15l4.5 4.5 4.5-4.5"]);
export const chevronsRight = p("chevrons-right", "fast forward skip last double", ["M5 8l4 4-4 4", "M12.5 8l4 4-4 4"]);

export const arrowRight = p("arrow-right", "next forward go direction", ["M4.5 12h14.5", "M13.5 6.5L19 12l-5.5 5.5"], drafted);
export const arrowLeft = p("arrow-left", "back previous direction", ["M19.5 12H5", "M10.5 6.5L5 12l5.5 5.5"]);
export const arrowUp = p("arrow-up", "up sort ascending direction", ["M12 19.5V5", "M6.5 10.5L12 5l5.5 5.5"]);
export const arrowDown = p("arrow-down", "down sort descending direction", ["M12 4.5V19", "M6.5 13.5L12 19l5.5-5.5"]);
export const arrowUpRight = p("arrow-up-right", "open diagonal external go", ["M7 17L17 7", "M8.5 7H17v8.5"]);
export const cornerDownRight = p("corner-down-right", "reply indent nested child", ["M5 4.5V11a4 4 0 0 0 4 4h10", "M15 11l4 4-4 4"]);
export const undo2 = p("undo-2", "undo back history revert", ["M9 14L4.5 9.5 9 5", "M4.5 9.5H14a5 5 0 0 1 0 10h-3"], { aliases: [] });
export const redo2 = p("redo-2", "redo forward history", ["M15 14l4.5-4.5L15 5", "M19.5 9.5H10a5 5 0 0 0 0 10h3"]);
export const rotateCcw = p("rotate-ccw", "reset undo restart turn back", ["M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9", "M4.5 4.5V9H9"]);
export const rotateCw = p("rotate-cw", "refresh reload redo turn", ["M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9", "M19.5 4.5V9H15"]);
export const refreshCw = p("refresh-cw", "refresh reload sync update", ["M4.5 11a7.5 7.5 0 0 1 13.2-4.3L19.5 8.5", "M19.5 4v4.5H15", "M19.5 13a7.5 7.5 0 0 1-13.2 4.3L4.5 15.5", "M4.5 20v-4.5H9"]);
export const externalLink = p("external-link", "open new window link out", ["M14 4h6v6", "M20 4l-9 9", "M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"], drafted);
export const move = p("move", "drag pan arrows position", ["M12 3.5v17", "M3.5 12h17", "M9.5 6L12 3.5 14.5 6", "M9.5 18l2.5 2.5 2.5-2.5", "M6 9.5L3.5 12 6 14.5", "M18 9.5l2.5 2.5-2.5 2.5"]);

const bigArrow = "M12 4l7.2 7.6a.6.6 0 0 1-.4 1H15v6.9a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-6.9H5.2a.6.6 0 0 1-.4-1Z";
/** A fat up arrow: level up. */
export const arrowBigUp = c("arrow-big-up", "level up upgrade rank game", [bigArrow], [honey(bigArrow)]);
const playerArrow = "M12 3.5l6.9 15.6a.8.8 0 0 1-1.1 1L12 17l-5.8 3.1a.8.8 0 0 1-1.1-1Z";
/** The player's arrow on a map. */
export const navigationVertical = c("navigation-vertical", "navigation player map position heading game", [playerArrow], [honey(playerArrow)], { aliases: ["navigation-2"] });
