// Files and layout.
import { circle, detail, roundRect } from "../shapes";
import { cozy, plain } from "./make";
import { clay, DRAFTED_2026_12_14, honey, peach, rose, sage, sky } from "./tints";
import { smallHeart } from "../shapes";

const p = plain("files");
const c = cozy("files");

const sheet = "M14 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5V9Z";
const fold = "M14 3.5V7.5A1.5 1.5 0 0 0 15.5 9h4";
export const file = c("file", "document page paper blank", [sheet, fold], [peach(sheet)]);
export const fileText = c("file-text", "document page text notes", [sheet, fold, "M8.5 13h7", "M8.5 16.5h5"], [peach(sheet)]);

const folderShape = "M4 7a2.5 2.5 0 0 1 2.5-2.5h3.2l2 2.5h5.8A2.5 2.5 0 0 1 20 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5Z";
export const folder = c("folder", "directory files collection", [folderShape, "M4 10h16"], [honey(folderShape)]);
const flap = "M4 17.5l2.4-5.6a1.5 1.5 0 0 1 1.4-.9h12a1 1 0 0 1 .9 1.4l-2.3 5.3a2 2 0 0 1-1.8 1.3H5.5A1.5 1.5 0 0 1 4 17.5Z";
export const folderOpen = c("folder-open", "directory open browse files", ["M4 17.5V7a2.5 2.5 0 0 1 2.5-2.5h3.2l2 2.5h5.3A2.5 2.5 0 0 1 19.5 9.5V11", flap], [honey(flap)]);

const frame = roundRect(3.5, 4.5, 17, 15, 2.5);
export const image = c("image", "picture photo gallery media", [frame, circle(9, 9.5, 1.6), "M4 17l4.5-4.5 3 3 3.5-4 5.5 5.5"], [sky(frame), honey(circle(9, 9.5, 1.6))]);

const page = roundRect(4, 5.5, 16, 14.5, 2.5);
const seal = smallHeart(12, 15.4, 0.95);
/** A calendar with a small heart on the day. */
export const calendar = c("calendar", "date schedule event day month", [page, "M4 10h16", "M8.5 3.5v4", "M15.5 3.5v4", detail(seal)], [clay("M4 10V8a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 8v2Z"), rose(seal, 20)], { provenance: DRAFTED_2026_12_14 });

const face = circle(12, 12, 8.5);
export const clock = c("clock", "time hour wait schedule", [face, "M12 7.5V12l3 2"], [honey(face)]);
const dial = circle(12, 13, 7);
/** An alarm clock with two bells and little feet. */
export const alarmClock = c("alarm-clock", "alarm wake timer reminder morning", [dial, "M12 9.8V13l2.2 1.5", "M4.2 7.2a2.6 2.6 0 0 1 3.6-3.6", "M16.2 3.6a2.6 2.6 0 0 1 3.6 3.6", "M7.2 19l-1.2 1.6", "M16.8 19l1.2 1.6"], [honey(dial), clay("M4.2 7.2a2.6 2.6 0 0 1 3.6-3.6Z"), clay("M16.2 3.6a2.6 2.6 0 0 1 3.6 3.6Z")], { provenance: DRAFTED_2026_12_14 });

const tiles = [roundRect(4, 4, 7, 9, 2), roundRect(13, 4, 7, 5, 2), roundRect(13, 11, 7, 9, 2), roundRect(4, 15, 7, 5, 2)];
export const layoutDashboard = c("layout-dashboard", "dashboard home overview panels widgets", tiles, [peach(tiles[0]), sky(tiles[1]), honey(tiles[2]), sage(tiles[3])]);

const panel = roundRect(3.5, 4, 17, 16, 2.5);
export const panelLeft = c("panel-left", "sidebar layout toggle drawer", [panel, "M9.5 4v16"], [sky("M6 4h3.5v16H6a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 6 4Z")], { aliases: ["sidebar"] });
export const columns3 = p("columns-3", "columns layout table view", [panel, "M9.2 4v16", "M14.8 4v16"], { aliases: ["panels-left-right"] });
export const table = c("table", "grid spreadsheet data rows", [panel, "M3.5 9.5h17", "M3.5 14.8h17", "M10 9.5V20"], [honey("M3.5 9.5v-3A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v3Z")]);
export const list = p("list", "items rows bullets lines", ["M9 6.5h11", "M9 12h11", "M9 17.5h11", "M4.5 6.5h.01", "M4.5 12h.01", "M4.5 17.5h.01"]);
const grid = roundRect(4, 4, 16, 16, 3);
export const grid3x3 = p("grid-3x3", "grid tiles layout gallery", [grid, "M4 9.33h16", "M4 14.67h16", "M9.33 4v16", "M14.67 4v16"], { aliases: ["grid", "grid-3-x-3"] });

const tray = "M3.5 13.5l2.6-7.2A2 2 0 0 1 8 5h8a2 2 0 0 1 1.9 1.3l2.6 7.2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z";
export const inbox = c("inbox", "mail tray messages incoming", [tray, "M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"], [sky(tray)]);
const lid = roundRect(3.5, 4, 17, 5, 1.5);
const box = "M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9";
export const archive = c("archive", "box store keep old storage", [lid, box, "M10 13h4"], [honey(lid), peach(`${box}Z`)]);
export const paperclip = p("paperclip", "attach attachment clip file", ["M15.5 7.5l-6.6 6.6a1.6 1.6 0 0 0 2.3 2.3l6.9-6.9a3.4 3.4 0 0 0-4.8-4.8l-7 7a5.2 5.2 0 0 0 7.4 7.4l6.3-6.3"]);
