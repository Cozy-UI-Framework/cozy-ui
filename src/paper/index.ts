// @0xtrou/goozz-ui/paper: the coloured-pencil painter (opt-in; nothing paints until you call it).
export { initPaperPencil, replayPaper } from "./painter";
export { usePaperPencil } from "./react";
export type { PaperOptions, PaperMotion, PaperFeatures } from "./types";

/** Only for pages that opt in to motion ({ motion: "draw" | "cartoon" }); not needed by default. Put in <head> (as an inline script): adds pp-motion
 *  before first paint so the pencil art can wait, and removes it after 2.5 s if no painter answered (so a page without the painter never stays blank). */
export const PAPER_BOOT = "try{document.documentElement.classList.add('pp-motion');setTimeout(function(){if(!window.__ppReady)document.documentElement.classList.remove('pp-motion')},2500)}catch(e){}";
