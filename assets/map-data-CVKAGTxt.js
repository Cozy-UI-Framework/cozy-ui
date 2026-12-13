var e=`// Sample map data shared by the GameMap and MiniMap examples. Units are the
// map's own (1200 × 800), so markers can come straight from game state.
import type { MapKind, MapMarker, MapPath, MapRegion } from "@/components/ui/game-map";
import { Barn, Coin, Fish, Grain, Scene, Tree } from "@/docs/art";
import { CatFace, Lantern, RabbitFace } from "@/docs/art/game";

export const MAP_W = 1200;
export const MAP_H = 800;

export const KINDS: Record<string, MapKind> = {
  home: { label: "Homes", icon: <Barn />, color: "#F2C14E" },
  shop: { label: "Shops", icon: <Coin />, color: "#7FC4E0" },
  field: { label: "Fields", icon: <Grain />, color: "#9BCB5E" },
  friend: { label: "Friends", icon: <CatFace />, color: "#F2A6B8" },
  quest: { label: "Quests", icon: <Lantern />, color: "#F08A5D" },
};

export const MARKERS: MapMarker[] = [
  { id: "home", x: 470, y: 268, label: "Your house", kind: "home", priority: 2, image: <Scene />, subtitle: "Home · Level 3", description: "Bed, storage chest and the kitchen." },
  { id: "market", x: 746, y: 466, label: "Morning market", kind: "shop", priority: 1, subtitle: "Open 5–9 am", description: "Seeds, tools and snacks. Opens at dawn.", tracked: true },
  { id: "teahouse", x: 680, y: 300, label: "Tea house", kind: "shop", description: "Sit with neighbours and hear the news." },
  { id: "paddy-s", x: 390, y: 720, label: "South paddy", kind: "field", description: "Rice is ready to harvest.", alert: true, tracked: true },
  { id: "paddy-e", x: 950, y: 680, label: "East paddy", kind: "field", description: "Planted two days ago." },
  { id: "pond", x: 300, y: 170, label: "Lotus pond", kind: "field", description: "Good fishing after the rain.", icon: <Fish /> },
  { id: "lan", x: 400, y: 238, label: "Lan's house", kind: "friend", icon: <RabbitFace />, description: "Lan makes lanterns. Visit to trade." },
  { id: "bao", x: 1040, y: 400, label: "Bao's dock", kind: "friend", description: "Bao fishes here most mornings." },
  { id: "festival", x: 560, y: 360, label: "Lantern festival", kind: "quest", priority: 3, subtitle: "Quest · 2 of 5 lanterns", description: "Hang five lanterns on the old banyan tree.", alert: true, tracked: true },
  { id: "orchard", x: 860, y: 222, label: "Old orchard", kind: "field", icon: <Tree />, description: "Mangoes in summer." },
  { id: "temple", x: 1060, y: 120, label: "Hill temple", kind: "quest", description: "A bell rings here at sunset.", tracked: true },
  { id: "grove", x: 120, y: 220, label: "Bamboo grove", kind: "quest", description: "Something rustles between the stalks." },
];

export const REGIONS: MapRegion[] = [
  { id: "village", name: "Village", points: [[360, 190], [800, 190], [820, 520], [360, 440]], color: "#E9A23B", labelAt: [600, 205] },
  { id: "paddies", name: "Rice paddies", points: [[60, 610], [500, 610], [500, 780], [60, 780]], color: "#5E9E3E", labelAt: [190, 640] },
  { id: "river", name: "River bend", points: [[0, 470], [420, 555], [600, 545], [1000, 425], [1200, 375], [1200, 465], [1000, 515], [600, 632], [420, 645], [0, 560]], color: "#4F97C7", labelAt: [880, 500] },
  { id: "grove", name: "Bamboo grove", points: [[20, 140], [230, 140], [230, 280], [20, 280]], discovered: false },
  { id: "hill", name: "Temple hill", points: [[880, 0], [1200, 0], [1200, 280], [960, 240]], discovered: false },
];

export const ROUTE: MapPath[] = [
  { id: "to-festival", label: "Quest route", dashed: true, points: [[470, 290], [500, 320], [560, 340]] },
  { id: "to-paddy", label: "To the south paddy", dashed: true, color: "#6FB0D6", points: [[600, 430], [600, 650], [500, 720], [420, 720]] },
];

export const PLAYER_ICON = <CatFace />;
`;export{e as default};