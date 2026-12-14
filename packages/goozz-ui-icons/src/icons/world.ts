// World: the home, the sky, nature, places, making and play. Soft faces belong to sky things only (sun, cloud, star).
import { circle, detail, face, rays, roundRect, smallHeart } from "../shapes";
import type { IconSource } from "../types";
import { cozy, plain } from "./make";
import { clay, DRAFTED_2026_12_14, honey, peach, rose, sage, sky } from "./tints";

const p = plain("world");
const c = cozy("world");
const drafted = { provenance: DRAFTED_2026_12_14 };

const door = "M10 20v-3.5a2 2 0 0 1 4 0V20";
/** A house with a chimney and an arched door. */
export const house: IconSource = c("house", "home building living residence start", ["M3.5 11.5L12 4.5l8.5 7", "M5.8 9.8V19a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1V9.8", door, "M15.5 6.6V3.8h2.2v4.6"], [peach("M6 10.2L12 5.3l6 4.9V19.5H6Z"), honey(`${door}Z`)], { aliases: ["home"], provenance: DRAFTED_2026_12_14 });

/** A smiling sun with eight short rays (the face from 20 px up). */
export const sun: IconSource = c("sun", "day light weather bright brightness", [circle(12, 12, 4.6), ...rays(8, 7.2, 8.6), ...face(11.4).map((d) => detail(d))], [honey(circle(12, 12, 4.6))], drafted);
const crescent = "M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10Z";
export const moon = c("moon", "night dark mode sleep", [crescent, detail("M16.5 4.5v2"), detail("M15.5 5.5h2")], [honey(crescent)]);
const cloudShape = "M6.5 18.5h11a3.5 3.5 0 0 0 .6-6.95A5 5 0 0 0 8.6 9.6 4.5 4.5 0 0 0 6.5 18.5Z";
/** A smiling cloud (the face from 20 px up). */
export const cloud: IconSource = c("cloud", "weather sky storage upload", [cloudShape, ...face(13.6).map((d) => detail(d))], [sky(cloudShape)], drafted);
const drop = "M12 3.5c3 3.6 6 6.9 6 10.5a6 6 0 0 1-12 0c0-3.6 3-6.9 6-10.5Z";
export const droplet = c("droplet", "water drop liquid rain", [drop, detail("M9 14.5a3 3 0 0 0 2 2.6")], [sky(drop)]);
const dropA = "M8 7c2 2.4 4 4.5 4 6.8a4 4 0 0 1-8 0C4 11.5 6 9.4 8 7Z";
const dropB = "M16.5 3.5c1.6 1.9 3.2 3.7 3.2 5.5a3.2 3.2 0 0 1-6.4 0c0-1.8 1.6-3.6 3.2-5.5Z";
export const droplets = c("droplets", "water humidity rain drops", [dropA, dropB], [sky(dropA), sky(dropB)]);
const leafShape = "M5 19C5 10.5 10 5 19.5 4.5 19 14 13.5 19 5 19Z";
export const leaf = c("leaf", "nature plant eco green garden", [leafShape, "M5 19l8-8"], [sage(leafShape)]);
const leafL = "M12 13C12 9.5 9.5 7.5 5.5 7.5 5.5 11 8 13 12 13Z";
const leafR = "M12 11c0-3.6 2.6-6 6.5-6 0 3.6-2.6 6-6.5 6Z";
export const sprout = c("sprout", "seedling grow plant garden new", ["M12 20.5V11", leafL, leafR], [sage(leafL), sage(leafR)]);
const flameShape = "M12 21c-3.6 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.3 3.6-8.3.5 1.7 1.3 2.6 2.2 3.1C11.6 6.6 13 4.3 15 3c-.3 3 1.3 4.9 2.5 6.7 1 1.5 1 2.9 1 5.1 0 3.6-2.9 6.2-6.5 6.2Z";
export const flame = c("flame", "fire hot burn streak trending", [flameShape, detail("M10 17a2 2 0 0 0 4 0c0-1.3-1-2.1-2-3.5-1 1.4-2 2.2-2 3.5Z")], [honey(flameShape), rose("M10 17a2 2 0 0 0 4 0c0-1.3-1-2.1-2-3.5-1 1.4-2 2.2-2 3.5Z", 20)]);
const bolt = "M13.5 3L5 13.5h6L10.5 21 19 10.5h-6Z";
export const zap = c("zap", "lightning flash power energy fast", [bolt], [honey(bolt)]);

const mapShape = "M3.5 6.2l5-2 7 2.5 5-2v13.1l-5 2-7-2.5-5 2Z";
export const map = c("map", "atlas location travel route", [mapShape, "M8.5 4.2v13.1", "M15.5 6.7v13.1"], [peach(mapShape)]);
const pin = "M12 21s6.5-5.3 6.5-11a6.5 6.5 0 0 0-13 0c0 5.7 6.5 11 6.5 11Z";
/** A map pin with a small heart inside: the heart is line only (no tint) and drawn from 20 px up; the pin keeps a rose tint. */
export const mapPin = c("map-pin", "location place marker address destination", [pin, detail(smallHeart(12, 9.8, 0.95))], [rose(pin)]);
const earth = circle(12, 12, 8.5);
export const globe = c("globe", "world earth internet language international", [earth, "M3.5 12h17", "M12 3.5c2.4 2.4 3.4 5.4 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.4-3.4-8.5s1-6.1 3.4-8.5Z"], [sky(earth)]);
const needle = "M15.2 8.8l-2 4.4-4.4 2 2-4.4Z";
export const compass = c("compass", "direction navigate explore north", [earth, needle], [peach(earth), rose(needle)]);

export const code = p("code", "developer programming source brackets", ["M8.5 7l-5 5 5 5", "M15.5 7l5 5-5 5"]);
const term = roundRect(3, 4.5, 18, 15, 2.5);
export const terminal = c("terminal", "console command shell prompt cli", [term, "M7 10l2.5 2L7 14", "M12 15h5"], [sky(term)]);
export const gitBranch = p("git-branch", "version control branch source", [circle(6.5, 6, 2), circle(6.5, 18, 2), circle(17.5, 7.5, 2), "M6.5 8v8", "M17.5 9.5a5 5 0 0 1-5 5h-2a4 4 0 0 0-4 1.5"]);
const bigSparkle = "M11 3.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6Z";
export const sparkles = c("sparkles", "magic ai new shine stars", [bigSparkle, "M18 14.5c.3 1.6 1 2.3 2.5 2.5-1.5.2-2.2 1-2.5 2.5-.3-1.5-1-2.3-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5Z", detail("M18.5 4v2.5"), detail("M17.3 5.2h2.5")], [honey(bigSparkle)]);
const oneSparkle = "M12 3c.8 4.8 3.2 7.2 8 8-4.8.8-7.2 3.2-8 8-.8-4.8-3.2-7.2-8-8 4.8-.8 7.2-3.2 8-8Z";
export const sparkle = c("sparkle", "star shine magic twinkle", [oneSparkle], [honey(oneSparkle)]);
const board = "M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.9-.9 1.9-1.8 0-1.4-1.1-1.6-1.1-2.8 0-1 .8-1.8 1.8-1.8h1.9a4 4 0 0 0 4-4c0-3.7-3.8-6.6-8.5-6.6Z";
export const palette = c("palette", "colors colours paint theme art design", [board, detail(circle(8, 11, 1)), detail(circle(10.5, 7.5, 1)), detail(circle(14.5, 7.8, 1))], [peach(board)]);

const box = roundRect(4.5, 11, 15, 9.5, 1.5);
const lidG = roundRect(3.5, 7.5, 17, 3.5, 1.2);
export const gift = c("gift", "present reward surprise birthday", [box, lidG, "M12 7.5v13", "M12 7.5C10.5 4 7.2 4.4 7.8 6.2c.3 1 2.4 1.3 4.2 1.3", "M12 7.5c1.5-3.5 4.8-3.1 4.2-1.3-.3 1-2.4 1.3-4.2 1.3"], [peach(box), rose(lidG)]);
const cup = "M7 4h10v5a5 5 0 0 1-10 0Z";
export const trophy = c("trophy", "winner award prize champion achievement", [cup, "M7 6H5.5a2 2 0 0 0 0 4H7.2", "M17 6h1.5a2 2 0 0 1 0 4h-1.7", "M12 14v3.5", "M8.5 20.5h7l-.8-3h-5.4Z"], [honey(cup)]);
const pad = "M7 7.5h10a4 4 0 0 1 4 4.2l-.3 4a2.6 2.6 0 0 1-4.6 1.4L14.6 15H9.4L7.9 17.1a2.6 2.6 0 0 1-4.6-1.4l-.3-4A4 4 0 0 1 7 7.5Z";
export const gamepad2 = c("gamepad-2", "game controller play console joystick", [pad, "M7 10.5v3", "M5.5 12h3", "M15 11.5h.01", "M17.5 12.5h.01"], [sky(pad)], { aliases: ["gamepad"] });
const blade = "M20 4h-4l-8 8 4 4 8-8Z";
export const sword = c("sword", "battle attack weapon fight quest", ["M20 4h-4l-8 8", "M20 4v4l-8 8", "M6.5 13.5l4 4", "M8.5 15.5L4.5 19.5", "M4 19l1 1"], [sky(blade)]);
const bow = circle(7.5, 15.5, 4);
export const key = c("key", "password login access unlock secret", [bow, "M10.4 12.6L19.5 3.5", "M15.5 7.5l2.5 2.5", "M17.5 5.5l2 2"], [honey(bow)]);
export const wrench = c("wrench", "tool settings fix repair build", ["M14.5 4.2a5 5 0 0 0-5.7 6.6l-5 5a2 2 0 0 0 2.8 2.8l5-5a5 5 0 0 0 6.6-5.7l-3 3-2.4-.4-.4-2.4Z"], [clay("M14.5 4.2a5 5 0 0 0-5.7 6.6l-5 5a2 2 0 0 0 2.8 2.8l5-5a5 5 0 0 0 6.6-5.7l-3 3-2.4-.4-.4-2.4Z")]);
