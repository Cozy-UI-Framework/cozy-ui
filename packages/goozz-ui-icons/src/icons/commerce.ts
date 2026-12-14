// Commerce and data: the shop, the wallet and the charts.
import { circle, detail, roundRect } from "../shapes";
import { cozy, plain } from "./make";
import { clay, honey, peach, rose, sage, sky } from "./tints";

const p = plain("commerce");
const c = cozy("commerce");

const basketCart = "M6.2 6.5h14l-1.6 7a2 2 0 0 1-2 1.5H9a2 2 0 0 1-2-1.6Z";
/** A shop cart on two round wheels. */
export const shoppingCart = c("shopping-cart", "cart shop buy checkout store", ["M2.5 3.5h2l2.6 11.4", basketCart, "M8 18.5h9", circle(9, 20, 1.2), circle(17, 20, 1.2)], [peach(basketCart)]);
const basket = "M4 10.5h16l-1.7 8a2 2 0 0 1-2 1.5H7.7a2 2 0 0 1-2-1.5Z";
export const shoppingBasket = c("shopping-basket", "basket shop groceries market buy", [basket, "M7.5 10.5L10 5", "M16.5 10.5L14 5", "M3 10.5h18", "M9.5 14v2.5", "M14.5 14v2.5"], [honey(basket)]);
const card = roundRect(3, 5.5, 18, 13, 2.5);
export const creditCard = c("credit-card", "card pay payment bank checkout", [card, "M3 10h18", "M6.5 15h3"], [sky(card)]);
const wallet_ = "M4 7.5A2.5 2.5 0 0 1 6.5 5H17a1.5 1.5 0 0 1 1.5 1.5V8.5H6.5A2.5 2.5 0 0 1 4 6.5V17a2.5 2.5 0 0 0 2.5 2.5h12A1.5 1.5 0 0 0 20 18V10a1.5 1.5 0 0 0-1.5-1.5";
export const wallet = c("wallet", "money purse balance coins pay", [wallet_, "M16 14h.01"], [clay("M4 8.5h14.5A1.5 1.5 0 0 1 20 10v8a1.5 1.5 0 0 1-1.5 1.5h-12A2.5 2.5 0 0 1 4 17Z")]);
const tagShape = "M3.5 5v6.2a2 2 0 0 0 .6 1.4l7.8 7.8a2 2 0 0 0 2.8 0l5.7-5.7a2 2 0 0 0 0-2.8L12.6 4.1a2 2 0 0 0-1.4-.6H5A1.5 1.5 0 0 0 3.5 5Z";
export const tag = c("tag", "label price sale category", [tagShape, circle(8, 8, 1.2)], [rose(tagShape)]);
const slip = "M5.5 3.5h13v17l-2.2-1.4-2.1 1.4-2.2-1.4-2.2 1.4-2.1-1.4-2.2 1.4Z";
export const receipt = c("receipt", "bill invoice order payment", [slip, "M9 8.5h6", "M9 12h6", "M9 15.5h3"], [peach(slip)]);

const bars = [roundRect(6.5, 12, 3, 6.5, 1), roundRect(11, 8, 3, 10.5, 1), roundRect(15.5, 5, 3, 13.5, 1)];
export const chartColumn = c("chart-column", "bar chart graph stats statistics analytics", ["M3.5 3.5v15a2 2 0 0 0 2 2h15", ...bars], [peach(bars[0]), honey(bars[1]), sage(bars[2])], { aliases: ["bar-chart-3"] });
export const chartLine = p("chart-line", "line chart graph stats trend analytics", ["M3.5 3.5v15a2 2 0 0 0 2 2h15", "M7.5 15l3.5-4.5 3 2.5 5-6.5"], { aliases: ["line-chart"] });
const slice = "M12 3.5A8.5 8.5 0 0 1 20.5 12H12Z";
export const chartPie = c("chart-pie", "pie chart share proportion stats", ["M20.5 12A8.5 8.5 0 1 1 12 3.5", slice], [honey(slice), sky("M12 12h8.5A8.5 8.5 0 1 1 12 3.5Z")], { aliases: ["pie-chart"] });
export const trendingUp = p("trending-up", "growth increase rise stats up", ["M3.5 17l5.5-5.5 3.5 3.5 7.5-7.5", "M15 7.5h5v5"]);
export const activity = p("activity", "pulse heartbeat health monitor", ["M3 12h3.5l2.5-6 4 12 2.5-6h5.5"]);

const top = "M4.5 6c0-1.4 3.4-2.5 7.5-2.5s7.5 1.1 7.5 2.5-3.4 2.5-7.5 2.5S4.5 7.4 4.5 6Z";
export const database = c("database", "storage data db sql records", [top, "M4.5 6v12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V6", "M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5"], [sky("M4.5 6v12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V6Z")]);
const rack = [roundRect(3.5, 4, 17, 7, 2), roundRect(3.5, 13, 17, 7, 2)];
export const server = c("server", "hosting rack backend machine", [...rack, "M7.5 7.5h.01", "M7.5 16.5h.01", detail("M11 7.5h5"), detail("M11 16.5h5")], [sky(rack[0]), sky(rack[1])]);
const gemShape = "M7 4.5h10l3.5 4.5L12 20 3.5 9Z";
export const gem = c("gem", "diamond jewel premium crystal treasure", [gemShape, "M3.5 9h17", "M9.5 4.5L8 9l4 11 4-11-1.5-4.5"], [sky(gemShape)]);
