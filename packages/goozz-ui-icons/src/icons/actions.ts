// Actions: plain where they must read at 16 px (x, check, plus, minus, menus), cozy where there is room for a story.
import { circle, detail, roundRect } from "../shapes";
import type { IconSource } from "../types";
import { cozy, plain } from "./make";
import { clay, DRAFTED_2026_12_14, honey, peach, rose, sage, sky } from "./tints";

const p = plain("actions");
const c = cozy("actions");
const drafted = { provenance: DRAFTED_2026_12_14 };

export const x: IconSource = p("x", "close cancel remove delete dismiss cross", ["M6 6l12 12", "M18 6L6 18"], drafted);
export const check: IconSource = p("check", "done tick confirm complete yes", ["M5 12.5l4.5 4.5L19 7"], drafted);
export const plus = p("plus", "add new create more zoom in", ["M12 5v14", "M5 12h14"], drafted);
export const minus = p("minus", "remove subtract less zoom out", ["M5 12h14"], drafted);

const lensHandle = "M16.4 15.2l3.6 3.6a1.4 1.4 0 0 1-2 2l-3.6-3.6Z";
/** A lens with a shine and a capsule handle. */
export const search: IconSource = c("search", "find magnifier lens look zoom", [circle(10.5, 10.5, 6), "M7.6 9a3.2 3.2 0 0 1 2.2-2", "M15 15l1.2 1.2", lensHandle], [sky(circle(10.5, 10.5, 6)), clay(lensHandle)], drafted);

const front = roundRect(8, 8, 12, 12, 2.5);
export const copy = c("copy", "duplicate clone paste clipboard", [front, "M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"], [peach(front)]);

const board = roundRect(5, 4.5, 14, 16.5, 2.5);
const clip = roundRect(9, 3, 6, 3.5, 1.2);
export const clipboard = c("clipboard", "paste notes board list", [board, clip, detail("M9 11h6"), detail("M9 14.5h4")], [peach(board), honey(clip)]);

const pencilBody = "M16.5 3.5a1.4 1.4 0 0 1 2 0l2 2a1.4 1.4 0 0 1 0 2L9 19l-4.8.8.8-4.8Z";
/** A pencil with a rosy eraser. */
export const pencil = c("pencil", "edit write draw rename change", [pencilBody, "M14.5 5.5l4 4", "M6 15l3 3"], [honey("M14.5 5.5l4 4L9 19l-4.8.8.8-4.8Z"), rose("M16.5 3.5a1.4 1.4 0 0 1 2 0l2 2a1.4 1.4 0 0 1 0 2l-2 2-4-4Z")], drafted);

const bin = "M6.2 7h11.6l-.9 11.6a2 2 0 0 1-2 1.9H9.1a2 2 0 0 1-2-1.9Z";
const binLine = "M6.2 7l.9 11.6a2 2 0 0 0 2 1.9h5.8a2 2 0 0 0 2-1.9L17.8 7";
const lid = ["M4.5 7h15", "M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7"];
export const trash2 = c("trash-2", "delete remove bin garbage", [...lid, binLine, "M10 10.5v6.5", "M14 10.5v6.5"], [sage(bin)], drafted);
export const trash = c("trash", "delete remove bin garbage", [...lid, binLine], [sage(bin)]);

const floppy = "M6.5 4h9.5l4 4v9.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11A2.5 2.5 0 0 1 6.5 4Z";
const label = "M8 20v-4.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1V20";
export const save = c("save", "floppy disk store keep", [floppy, label, "M8 4v3a1 1 0 0 0 1 1h5"], [sky(floppy), peach(`${label}Z`)]);

export const download = p("download", "save get arrow down import", ["M12 4v11", "M7.5 10.5L12 15l4.5-4.5", "M5 20h14"], drafted);
export const upload = p("upload", "send put arrow up export", ["M12 15V4", "M7.5 8.5L12 4l4.5 4.5", "M5 20h14"], drafted);
export const share = p("share", "send export out arrow box", ["M12 3.5v11", "M8 7l4-3.5L16 7", "M8 10.5H7a2 2 0 0 0-2 2V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-5.5a2 2 0 0 0-2-2h-1"]);

const plane = "M20.3 3.7L4.1 10.2a.6.6 0 0 0 0 1.1l6.4 2.2 2.2 6.4a.6.6 0 0 0 1.1 0Z";
/** A paper plane. */
export const send = c("send", "paper plane message submit post", [plane, "M10.5 13.5l9.8-9.8"], [sky(plane)]);

const funnelShape = "M5.5 4.5h13a1 1 0 0 1 .8 1.6L14 12.5v5.2a1 1 0 0 1-.6.9l-2 1a1 1 0 0 1-1.4-.9v-6.2L4.7 6.1a1 1 0 0 1 .8-1.6Z";
export const funnel = p("funnel", "filter sort narrow refine", [funnelShape], { aliases: ["filter"] });

const gear = (() => {
  const pts: string[] = [];
  const teeth = 8;
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i * Math.PI) / (teeth * 2) - Math.PI / (teeth * 4);
    const r = i % 4 < 2 ? 8.6 : 6.6;
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();
/** A cog with a round hub. */
export const settings = c("settings", "gear cog preferences options configure", [gear, circle(12, 12, 2.8)], [sage(gear)]);

export const slidersHorizontal = c("sliders-horizontal", "settings controls filters adjust options", ["M4 7h10", "M18 7h2", "M4 17h4", "M12 17h8", circle(16, 7, 2), circle(10, 17, 2)], [honey(circle(16, 7, 2)), rose(circle(10, 17, 2))], drafted);
export const ellipsis = p("ellipsis", "more menu options dots overflow", ["M6 12h.01", "M12 12h.01", "M18 12h.01"], { aliases: ["more-horizontal"], provenance: DRAFTED_2026_12_14 });
export const ellipsisVertical = p("ellipsis-vertical", "more menu options dots overflow kebab", ["M12 6h.01", "M12 12h.01", "M12 18h.01"], { aliases: ["more-vertical"] });
export const menu = p("menu", "hamburger navigation lines list", ["M4.5 6.5h15", "M4.5 12h15", "M4.5 17.5h15"]);

export const logIn = p("log-in", "sign in enter login door", ["M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14", "M3.5 12h11", "M10.5 8l4 4-4 4"]);
export const logOut = p("log-out", "sign out exit logout door", ["M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10", "M9.5 12h11", "M16.5 8l4 4-4 4"]);
export const link = p("link", "url chain hyperlink attach", ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"]);

const almond = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z";
export const eye = c("eye", "view show visible look watch", [almond, circle(12, 12, 3), detail("M11 11h.01")], [sky(almond), honey(circle(12, 12, 3))]);
export const eyeOff = c("eye-off", "hide hidden invisible private", [almond, circle(12, 12, 3), "M4 4l16 16"], [sky(almond)]);

const lockBody = roundRect(5, 10.5, 14, 10, 2.5);
const keyhole = [detail(circle(12, 14.5, 1.3)), detail("M12 15.8v1.7")];
/** A padlock with a keyhole. */
export const lock = c("lock", "secure private password locked closed", [lockBody, "M8 10.5V8a4 4 0 0 1 8 0v2.5", ...keyhole], [honey(lockBody)], drafted);
export const lockOpen = c("lock-open", "unlocked open unsecure", [lockBody, "M8 10.5V8a4 4 0 0 1 7.7-1.6", ...keyhole], [honey(lockBody)], { aliases: ["unlock"] });

export const scan = p("scan", "fit frame focus zoom to fit", ["M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9", "M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9", "M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15", "M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"]);
export const locateFixed = p("locate-fixed", "location gps crosshair here target", [circle(12, 12, 6.5), circle(12, 12, 2), "M12 2.5V5", "M12 19v2.5", "M2.5 12H5", "M19 12h2.5"]);

