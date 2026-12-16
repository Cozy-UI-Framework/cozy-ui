import { resolveModules } from "./graph";
import type { SceneDocument, Surface } from "./schema";
const panel = [
  { type: "Metric", label: "Daily streak", value: "7 days" },
  { type: "Action", label: "Check in", action: "check-in" },
] as const;
export const recipes: Record<Surface, SceneDocument> = {
  app: { version: 1, surface: "app", children: [...panel] },
  game: {
    version: 1,
    surface: "game",
    children: [
      { type: "Metric", label: "Harvest", value: "24" },
      { type: "Action", label: "Pause", action: "pause" },
    ],
  },
  artwork: {
    version: 1,
    surface: "artwork",
    format: "story",
    material: "paper",
    children: [
      { type: "Pattern" },
      { type: "Frame" },
      { type: "Ribbon", text: "FIELD NOTES" },
      { type: "Image", asset: "cover" },
      { type: "Title", text: "The tea garden" },
      { type: "Seal", text: "01" },
    ],
  },
  video: {
    version: 1,
    surface: "video",
    format: "wide",
    fps: 30,
    frames: 300,
    children: [
      { type: "Pattern" },
      { type: "Frame" },
      {
        type: "Cut",
        from: 0,
        until: 240,
        children: [
          { type: "Image", asset: "cover" },
          { type: "Title", text: "The tea garden" },
        ],
      },
      {
        type: "Cut",
        from: 240,
        until: 300,
        children: [{ type: "Title", text: "Come in for tea" }],
      },
      { type: "Caption", text: "Picked at sunrise", from: 30, until: 120 },
    ],
  },
  spatial: {
    version: 1,
    surface: "spatial",
    children: [{ type: "World", preset: "toy-workshop" }],
  },
  ar: {
    version: 1,
    surface: "ar",
    children: [{ type: "World", preset: "forest-cottage" }],
  },
  vr: {
    version: 1,
    surface: "vr",
    children: [{ type: "World", preset: "tea-room" }],
  },
};
const intents: Record<Surface, string[]> = {
  app: [
    "workspace",
    "inspector",
    "journal",
    "nhật ký",
    "nhắc nhở",
    "reminders",
    "order table",
    "command palette",
    "bảng lệnh",
    "bảng thuộc tính",
    "biểu đồ",
    "habit",
    "dashboard",
    "chart",
    "app",
    "thói quen",
    "bảng dữ liệu",
    "ứng dụng",
    "thống kê",
  ],
  game: [
    "duel",
    "đấu tay đôi",
    "simulation",
    "telemetry",
    "mô phỏng",
    "landscape",
    "hud",
    "game",
    "inventory",
    "trò chơi",
    "túi đồ",
    "màn hình ngang",
    "bản đồ",
  ],
  artwork: [
    "capsule",
    "screenshot",
    "poster",
    "artwork",
    "cover",
    "sticker",
    "image",
    "paper",
    "bìa",
    "giấy",
    "nhãn",
    "tranh",
    "ảnh",
  ],
  video: [
    "hoạt hình",
    "lặp lại",
    "animate",
    "clip",
    "trailer",
    "timeline",
    "fps",
    "video",
    "caption",
    "animation",
    "phim",
    "chuyển động",
    "phụ đề",
  ],
  spatial: [
    "spatial",
    "không gian",
    "trình xem",
    "xr",
    "weather",
    "product viewer",
    "orbit",
    "3d",
    "village",
    "diorama",
    "mô hình",
    "xoay",
    "ngôi làng",
  ],
  ar: [
    "tabletop",
    "ar",
    "augmented",
    "place",
    "mặt bàn",
    "đặt",
    "thực tế tăng cường",
  ],
  vr: [
    "vr",
    "headset",
    "immersive",
    "virtual reality",
    "kính",
    "thực tế ảo",
    "điều khiển tay",
  ],
};
function words(s: string) {
  return (
    " " +
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, " ")
      .trim() +
    " "
  );
}
export function searchRecipes(query: string) {
  const q = words(query);
  return (Object.keys(intents) as Surface[])
    .map((surface) => ({
      surface,
      score: intents[surface].reduce(
        (sum, h) =>
          sum + (q.includes(words(h)) ? words(h).trim().split(" ").length : 0),
        0,
      ),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.surface);
}
export function getRecipe(surface: Surface) {
  const scene = structuredClone(recipes[surface]);
  const world = scene.children[0].type === "World";
  return {
    scene,
    modules: resolveModules(
      world
        ? ["SpatialStage", "SpatialDiorama"]
        : surface === "video"
          ? ["Composition", "Sequence", "CaptionTrack"]
          : surface === "artwork"
            ? ["Artboard", "Pattern", "Seal", "Ribbon"]
            : surface === "app"
              ? ["Dashboard", "MetricCard", "Button"]
              : [
                  "GameShell",
                  "GameShellStage",
                  "GameShellHud",
                  "MetricCard",
                  "Button",
                ],
    ),
    entry: world ? "@goozz-ui/ui/creative/spatial" : "@goozz-ui/ui/creative",
    component: world ? "SpatialDocument" : "ScenePreview",
    peers: world
      ? ["react", "react-dom", "three", "@react-three/fiber", "@react-three/xr"]
      : ["react", "react-dom"],
    stylesheet: "@goozz-ui/ui/styles.css",
    assets: ["artwork", "video"].includes(surface) ? ["cover"] : [],
    actions: scene.children.flatMap((n) =>
      n.type === "Action" ? [n.action] : [],
    ),
    fallback: world ? "Desktop orbit" : "Static frame or accessible text",
    accessibility: world
      ? "Keep a keyboard alternative outside Canvas"
      : "Label the preview and bind all actions",
  };
}
