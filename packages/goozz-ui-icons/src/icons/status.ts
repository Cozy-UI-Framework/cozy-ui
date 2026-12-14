// Status: alerts, notices, the bell and the loaders. No faces here: these carry meaning.
import { circle, detail } from "../shapes";
import type { IconSource } from "../types";
import { cozy, plain } from "./make";
import { DRAFTED_2026_12_14, honey, rose, sage, sky } from "./tints";

const p = plain("status");
const c = cozy("status");
const drafted = { provenance: DRAFTED_2026_12_14 };

const bellBody = "M6 16v-4.5a6 6 0 0 1 12 0V16l1.5 2h-15Z";
const bow = [detail("M12 5.5C10.5 3.6 9 3.8 9.3 5S12 5.5 12 5.5Z"), detail("M12 5.5c1.5-1.9 3-1.7 2.7-.5S12 5.5 12 5.5Z")];
/** A bell with a bow on top (the bow from 20 px up). The clapper sits 0.5 higher than the draft so the line keeps 1 px clear of the canvas edge. */
export const bell: IconSource = c("bell", "notification alert alarm ring reminder", [bellBody, "M10 20a2 2 0 0 0 4 0", ...bow], [honey(bellBody)], drafted);
export const bellOff = c("bell-off", "mute silent notifications off quiet", [bellBody, "M10 20a2 2 0 0 0 4 0", "M4 4l16 16"], [honey(bellBody)]);

const ring = circle(12, 12, 9);
export const info = c("info", "about help details information", [ring, "M12 11v5", "M12 8h.01"], [sky(ring)], drafted);
export const circleAlert = c("circle-alert", "warning error attention important", [ring, "M12 7.5v5", "M12 16h.01"], [honey(ring)]);
const triangle = "M10.3 5a2 2 0 0 1 3.4 0l7 12a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3Z";
export const triangleAlert = c("triangle-alert", "warning caution danger attention", [triangle, "M12 10v3.5", "M12 16.5h.01"], [honey(triangle)], drafted);
export const circleCheck = c("circle-check", "done success complete ok valid", [ring, "M8.5 12l2.5 2.5 4.5-5"], [sage(ring)], { aliases: ["check-circle-2"], provenance: DRAFTED_2026_12_14 });
export const circleX = c("circle-x", "error cancel close failed remove", [ring, "M9 9l6 6", "M15 9l-6 6"], [rose(ring)], { aliases: ["x-circle"] });
export const circleQuestionMark = c("circle-question-mark", "help question support unknown faq", [ring, "M9.5 9.5a2.5 2.5 0 0 1 4.9.6c0 1.7-2.4 2.2-2.4 3.4", "M12 16.5h.01"], [sky(ring)], { aliases: ["help-circle", "circle-help"] });

/** Three quarters of a ring: the spinner. Turn it with the class gz-icon-spin (it stops under prefers-reduced-motion). */
export const loaderCircle = p("loader-circle", "loading spinner wait busy progress", ["M12 3.5a8.5 8.5 0 1 0 8.5 8.5"], { aliases: ["loader-2"] });
export const loader = p("loader", "loading spinner wait busy", ["M12 3.5v3", "M12 17.5v3", "M3.5 12h3", "M17.5 12h3", "M6 6l2.1 2.1", "M15.9 15.9L18 18", "M6 18l2.1-2.1", "M15.9 8.1L18 6"]);

const shield = "M12 3.5l7 2.6v5.4c0 4.4-2.9 7.4-7 9-4.1-1.6-7-4.6-7-9V6.1Z";
export const shieldCheck = c("shield-check", "secure safe protected verified", [shield, "M8.8 12.3l2.3 2.2 4.1-4.6"], [sage(shield)]);

const rainCloud = "M6.5 14.5h11a3.5 3.5 0 0 0 .6-6.95A5 5 0 0 0 8.6 5.6 4.5 4.5 0 0 0 6.5 14.5Z";
/** A cloud with rain: the kit's calm warning (no face, it carries meaning). */
export const cloudRain = c("cloud-rain", "weather rain warning storm shower", [rainCloud, "M8.5 17.5v2", "M12 18v2.5", "M15.5 17.5v2"], [sky(rainCloud)]);
