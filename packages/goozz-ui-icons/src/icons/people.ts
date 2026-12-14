// People and comms.
import { circle, detail, face, roundRect, smallHeart, star as starShape } from "../shapes";
import type { IconSource } from "../types";
import { cozy } from "./make";
import { clay, DRAFTED_2026_12_14, honey, peach, rose, sage, sky } from "./tints";

const c = cozy("people");
const drafted = { provenance: DRAFTED_2026_12_14 };

const heartShape = "M12 19.5s-7.5-4.4-7.5-9.8A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 9.8-7.5 9.8Z";
/** A plump heart with a shine (the shine from 20 px up). */
export const heart: IconSource = c("heart", "like love favourite favorite health", [heartShape, detail("M7.3 10.2a2 2 0 0 1 1.6-1.9")], [rose(heartShape)], drafted);

const envelope = roundRect(3, 5.5, 18, 13, 2.5);
const seal = smallHeart(12, 13.8, 1.3);
/** An envelope sealed with a heart (the seal from 20 px up). */
export const mail: IconSource = c("mail", "email letter message envelope inbox", [envelope, "M3.8 7.2L12 12.4l8.2-5.2", detail(seal)], [peach(envelope), rose(seal, 20)], drafted);

const head = circle(12, 8, 3.6);
const body = "M5 20.5v-.8a5.2 5.2 0 0 1 5.2-5.2h3.6a5.2 5.2 0 0 1 5.2 5.2v.8";
/** A person with a round head and soft shoulders. */
export const user = c("user", "person account profile avatar member", [head, body], [peach(head), sky(`${body}Z`)]);
const head2 = circle(9, 8.5, 3.2);
const body2 = "M3 20v-.5A4.5 4.5 0 0 1 7.5 15h3a4.5 4.5 0 0 1 4.5 4.5v.5";
export const users = c("users", "people group team friends members", [head2, body2, "M15 5.6a3 3 0 0 1 0 5.8", "M17.5 15.2a4.5 4.5 0 0 1 3.5 4.3v.5"], [peach(head2), sky(`${body2}Z`)], { aliases: [] });
export const userPlus = c("user-plus", "add person invite new member", [head2, body2, "M18.5 8v6", "M15.5 11h6"], [peach(head2), sage(`${body2}Z`)]);

const bubble = "M12 4c4.7 0 8.5 3.2 8.5 7.3S16.7 18.5 12 18.5c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.6a7 7 0 0 1-2.2-5.1C3.5 7.2 7.3 4 12 4Z";
/** A speech bubble with three dots (the dots from 20 px up). */
export const messageCircle = c("message-circle", "chat comment talk speech conversation", [bubble, detail("M8.5 11.3h.01"), detail("M12 11.3h.01"), detail("M15.5 11.3h.01")], [sky(bubble)]);
const handset = "M8.2 3.8l1.6 3.4a1.3 1.3 0 0 1-.3 1.5L8 10.2a10 10 0 0 0 5.8 5.8l1.5-1.5a1.3 1.3 0 0 1 1.5-.3l3.4 1.6a1.3 1.3 0 0 1 .7 1.4l-.4 2a2 2 0 0 1-2 1.6C10.4 20.6 3.4 13.6 3.2 5.5a2 2 0 0 1 1.6-2l2-.4a1.3 1.3 0 0 1 1.4.7Z";
export const phone = c("phone", "call telephone contact ring", [handset], [sage(handset)]);
export const atSign = c("at-sign", "email address mention handle", [circle(12, 12, 3.5), "M15.5 8.5v4.8a2.4 2.4 0 0 0 4.8 0V12a8.5 8.5 0 1 0-3.4 6.8"], [honey(circle(12, 12, 3.5))]);

const thumb = "M8 10.5l3.4-6.2a1.7 1.7 0 0 1 3.1 1.2L13.8 9.5h4.4a2 2 0 0 1 2 2.4l-1.3 6.4a2.2 2.2 0 0 1-2.2 1.7H8Z";
export const thumbsUp = c("thumbs-up", "like approve agree good yes", [thumb, roundRect(3.5, 10.5, 4.5, 9.5, 1.5)], [peach(thumb), clay(roundRect(3.5, 10.5, 4.5, 9.5, 1.5))]);

const bigStar = starShape(12, 12.6, 9, 4.4);
/** A plump star with a sleepy smile (the face from 20 px up). One of the three sky things that get a face. */
export const star = c("star", "favourite favorite rating rate bookmark sky", [bigStar, ...face(12.6).map((d) => detail(d))], [honey(bigStar)]);

const ribbon = "M6.5 5.5A2 2 0 0 1 8.5 3.5h7a2 2 0 0 1 2 2V20.5L12 16.5l-5.5 4Z";
export const bookmark = c("bookmark", "save read later favourite ribbon", [ribbon], [rose(ribbon)]);
const banner = "M5 4.5c3-1.8 5.5 1.8 8.5 0s4.5-.5 5.5 0v9c-1-.5-2.5-1.8-5.5 0s-5.5-1.8-8.5 0";
export const flag = c("flag", "report mark milestone goal", [banner, "M5 4.5V21"], [rose(`${banner}Z`)]);
