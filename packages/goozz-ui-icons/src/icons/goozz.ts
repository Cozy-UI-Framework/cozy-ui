// Goozz extras: game and cozy-kit icons that Lucide does not have.
import { circle, detail, roundRect, smallHeart, star } from "../shapes";
import type { IconSource } from "../types";
import { cozy } from "./make";
import { clay, DRAFTED_2026_12_14, honey, peach, rose, sage, sky } from "./tints";

const c = cozy("goozz");
const drafted = { provenance: DRAFTED_2026_12_14 };

/** A gold coin with a star and a shine (the inner ring and the star from 20 px up; the shine stays, so a 16 px coin still reads as a coin). */
export const coin: IconSource = c("coin", "money gold currency reward game", [circle(12, 12, 8.5), detail(circle(12, 12, 5.5)), detail(star(12, 12.3, 3.4, 1.6)), "M6.8 9.5a5.8 5.8 0 0 1 2.4-2.8"], [honey(circle(12, 12, 8.5))], drafted);

const lid = "M3.5 10.5V9.5a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v1";
/** A treasure chest with a domed lid and a lock plate (the plate from 20 px up). */
export const chest: IconSource = c("chest", "treasure loot reward box game", [roundRect(3.5, 10.5, 17, 9.5, 2), lid, "M3.5 13.5h17", detail(roundRect(10.5, 12, 3, 3.5, 0.8))], [honey(roundRect(3.5, 10.5, 17, 9.5, 2)), clay(`${lid}Z`)], drafted);

const stalk = "M6 21c4-4 6.4-9.2 6.6-16";
const grains = [
  "M12.6 7c.3-2.2 1.6-3.6 3.6-4 0 2.1-1.3 3.6-3.6 4Z",
  "M12 11c.9-2 2.5-3 4.6-2.8-.7 2-2.4 3-4.6 2.8Z",
  "M10.6 15c1.2-1.8 3-2.5 5-2-.9 1.9-2.8 2.6-5 2Z",
  "M12.2 9.2C10.3 8.2 9.5 6.6 9.8 4.5c1.8.9 2.7 2.6 2.4 4.7Z",
  "M11.2 13.2c-2-.7-3.1-2.2-3.1-4.3 2 .6 3.1 2.2 3.1 4.3Z",
];
/** A ripe rice ear bending on its stalk: harvest, success and rewards (the kit's RiceGlyph). */
export const rice = c("rice", "harvest success grain crop paddy reward farm", [stalk, ...grains], grains.map((g) => honey(g)));

const bowl = "M3.5 12.5h17a8.5 8.5 0 0 1-17 0Z";
/** A bowl of rice with a soft mound. */
export const riceBowl = c("rice-bowl", "bowl food meal eat energy", [bowl, "M6 12.5a6 6 0 0 1 12 0", detail("M10 9.5h.01"), detail("M13.5 8.8h.01")], [peach(bowl), honey("M6 12.5a6 6 0 0 1 12 0Z")]);
const seedShape = "M12 20c-3.3 0-5.5-2.8-5.5-6.3S9 7 12 5c3 2 5.5 5.2 5.5 8.7S15.3 20 12 20Z";
export const seed = c("seed", "plant grow start sprout garden", [seedShape, "M12 9.5V16", "M12 5c0-1 .7-1.8 1.8-2"], [clay(seedShape)]);
const heartLeft = "M12 19.5s-7.5-4.4-7.5-9.8A4.2 4.2 0 0 1 12 7.2Z";
/** Half a heart: a health point half spent. The right half is an empty outline, drawn from 20 px up. */
export const heartHalf = c("heart-half", "health hp life half game", [heartLeft, detail("M12 7.2a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 9.8-7.5 9.8")], [rose(heartLeft)]);
const node = circle(12, 12, 5);
/** A skill-tree node: a ring with three ties to the tree. */
export const skillNode = c("skill-node", "skill tree talent unlock upgrade game", [node, "M12 7V3.5", "M7.7 14.5l-3.2 2", "M16.3 14.5l3.2 2", detail(star(12, 12.1, 2.4, 1.1))], [sage(node)]);
const bag = "M6 9h12l1 9.5a2 2 0 0 1-2 2.2H7a2 2 0 0 1-2-2.2Z";
export const inventoryBag = c("inventory-bag", "bag inventory items backpack loot game", [bag, "M9 9V7a3 3 0 0 1 6 0v2", "M5.5 13.5h13", detail(roundRect(10.5, 12, 3, 3, 0.8))], [peach(bag)]);
const scroll = "M7 4h10.5a2 2 0 0 1 2 2v1H17v11a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2v-1H7Z";
/** A quest scroll, rolled at both ends. */
export const questScroll = c("quest-scroll", "quest mission task scroll story game", ["M17 7V18a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2v-1H13v1a2 2 0 0 0 2 2", "M7 17V6a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2v1H17", detail("M10 9h4"), detail("M10 12.5h4")], [peach(scroll)]);
const cap = "M3.5 12.5a8.5 8 0 0 1 17 0Z";
export const mushroom = c("mushroom", "forest nature food grow game", [cap, "M9.5 12.5v5.5a2.5 2.5 0 0 0 5 0v-5.5", detail(circle(9, 9, 1)), detail(circle(14.5, 8.5, 1.2))], [rose(cap), peach("M9.5 12.5h5V18a2.5 2.5 0 0 1-5 0Z")]);
const cupBody = "M4.5 10h12v4a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z";
/** A teacup with a small heart of steam. */
export const teacup = c("teacup", "tea cup drink rest break cozy", [cupBody, "M16.5 11.5h1a2.5 2.5 0 0 1 0 5h-1.4", "M4 21h13", detail(smallHeart(10.5, 5.6, 0.8))], [sky(cupBody), rose(smallHeart(10.5, 5.6, 0.8), 20)]);
const flaskBody = "M9.5 3.5v5.7a6.5 6.5 0 1 0 5 0V3.5";
export const flaskRound = c("flask-round", "potion chemistry lab experiment brew", [flaskBody, "M8.5 3.5h7", "M5.6 14.5h12.8", detail("M11 17.5h.01")], [sage("M5.55 14.5h12.9A6.5 6.5 0 1 1 5.55 14.5Z")]);

const fatStar = star(12, 12.4, 9.6, 5);
/** A reward star with a shine (the shine from 20 px up): level-up badges and reward bursts. No face: it carries a number. */
export const rewardStar = c("reward-star", "reward prize level badge rating game", [fatStar, detail("M10.4 8.6l.9-1.9")], [honey(fatStar)]);
const nextMark = "M6.6 8.5h10.8a1.3 1.3 0 0 1 1 2.1l-5.4 6.9a1.3 1.3 0 0 1-2 0L5.6 10.6a1.3 1.3 0 0 1 1-2.1Z";
/** The "more to read" mark of a dialogue box: a soft triangle pointing down. */
export const dialogueNext = c("dialogue-next", "dialogue next continue more talk story game", [nextMark], [honey(nextMark)]);
