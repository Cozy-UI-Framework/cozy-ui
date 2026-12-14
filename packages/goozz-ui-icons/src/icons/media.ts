// Media and devices.
import { circle, detail, roundRect } from "../shapes";
import { cozy, plain } from "./make";
import { honey, peach, rose, sage, sky } from "./tints";

const p = plain("media");
const c = cozy("media");

export const play = p("play", "start video music resume", ["M7 5.2a1.2 1.2 0 0 1 1.8-1l10.4 6.8a1.2 1.2 0 0 1 0 2L8.8 19.8a1.2 1.2 0 0 1-1.8-1Z"]);
export const pause = p("pause", "stop hold wait music", [roundRect(6, 4.5, 4, 15, 1.2), roundRect(14, 4.5, 4, 15, 1.2)]);
export const square = p("square", "stop shape box", [roundRect(4.5, 4.5, 15, 15, 2.5)]);
export const skipBack = p("skip-back", "previous back rewind track", ["M18.5 5.6a1 1 0 0 0-1.6-.8L9 11.2a1 1 0 0 0 0 1.6l7.9 6.4a1 1 0 0 0 1.6-.8Z", "M5.5 5v14"]);
export const skipForward = p("skip-forward", "next forward track", ["M5.5 5.6a1 1 0 0 1 1.6-.8L15 11.2a1 1 0 0 1 0 1.6l-7.9 6.4a1 1 0 0 1-1.6-.8Z", "M18.5 5v14"]);

const speaker = "M3.5 9.5v5a1 1 0 0 0 1 1H7l4.3 3.6a.8.8 0 0 0 1.2-.6V5.5a.8.8 0 0 0-1.2-.6L7 8.5H4.5a1 1 0 0 0-1 1Z";
export const volume2 = c("volume-2", "sound audio speaker loud", [speaker, "M15.8 9a4 4 0 0 1 0 6", "M18.5 6.5a7.5 7.5 0 0 1 0 11"], [honey(speaker)]);
export const volumeX = c("volume-x", "mute sound off silent", [speaker, "M16 9.5l5 5", "M21 9.5l-5 5"], [honey(speaker)]);
const capsule = roundRect(9, 3, 6, 11, 3);
export const mic = c("mic", "microphone record voice audio", [capsule, "M5.5 11a6.5 6.5 0 0 0 13 0", "M12 17.5V21"], [rose(capsule)]);
const camBody = "M3.5 9A2 2 0 0 1 5.5 7h2l1.6-2.2a1 1 0 0 1 .8-.3h4.2a1 1 0 0 1 .8.3L16.5 7h2a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z";
export const camera = c("camera", "photo picture snapshot lens", [camBody, circle(12, 13, 3.3)], [peach(camBody), sky(circle(12, 13, 3.3))]);
const screen = roundRect(3, 3.5, 18, 13, 2.5);
export const monitor = c("monitor", "screen desktop computer display", [screen, "M12 16.5v3.5", "M8.5 20.5h7"], [sky(screen)]);
const phoneBody = roundRect(6.5, 3, 11, 18, 2.5);
export const smartphone = c("smartphone", "phone mobile device cell", [phoneBody, "M11 17.5h2"], [sky(phoneBody)]);
export const wifi = p("wifi", "wireless internet connection signal network", ["M3 9.5a13 13 0 0 1 18 0", "M6.2 12.8a8.5 8.5 0 0 1 11.6 0", "M9.3 16a4 4 0 0 1 5.4 0", "M12 19.3h.01"]);
const cell = roundRect(2.5, 7, 16, 10, 2.5);
export const battery = c("battery", "power charge energy level", [cell, "M21.5 10.5v3", detail("M6 10.5v3"), detail("M9.5 10.5v3")], [sage(cell)]);
export const power = p("power", "on off switch shutdown", ["M12 3v8.5", "M17.3 6.3a7.5 7.5 0 1 1-10.6 0"]);
