import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { TeaPrint } from "../src/docs/creative/tea";
import {
  ExportFrame,
  ScenePreview,
  getRecipe,
  formats,
  palettes,
  surfaces,
  parseScene,
} from "../src/creative";

const root = createRoot(document.querySelector("main")!);
async function draw({
  frame = 0,
  fps = 30,
  format = "wide",
  palette = "village",
  material = "paper",
  transparent = false,
  type = "png",
  scene = null,
}) {
  const props = {
    frame,
    fps,
    format,
    palette,
    material,
    transparent,
    label: "Matcha Morning",
  };
  flushSync(() =>
    root.render(
      scene ? (
        <ScenePreview
          document={parseScene(scene)}
          frame={frame}
          label="Preview"
        />
      ) : (
        <TeaPrint {...props} />
      ),
    ),
  );
  const svg = document.querySelector("main svg");
  if (!svg) throw Error("Expected artwork or video");
  const blob = await ExportFrame(svg, type);
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const data = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.readAsDataURL(blob);
    });
    return {
      w: image.naturalWidth,
      h: image.naturalHeight,
      alpha: ctx.getImageData(0, 0, 1, 1).data[3],
      data: data.split(",")[1],
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function check() {
  const asset = await draw({ format: "capsule" });
  for (const surface of ["app", "game", "video", "artwork"]) {
    const { scene } = getRecipe(surface);
    let called = false;
    flushSync(() =>
      root.render(
        <ScenePreview
          label="Sample"
          document={scene}
          assets={{ cover: "data:image/png;base64," + asset.data }}
          actions={{
            pause: () => (called = true),
            "check-in": () => (called = true),
          }}
        />,
      ),
    );
    if (surface === "app" || surface === "game") {
      document.querySelector("main button")?.click();
      if (!called) throw Error("Action did not run: " + surface);
    } else await ExportFrame(document.querySelector("main svg"));
  }
  for (const [format, [w, h]] of Object.entries(formats)) {
    for (const type of ["png", "webp"]) {
      const image = await draw({ format, type, transparent: true });
      if (image.w !== w || image.h !== h || image.alpha !== 0)
        throw Error(
          "Unexpected output " +
            format +
            " " +
            type +
            " " +
            JSON.stringify([image.w, image.h, image.alpha]),
        );
    }
  }
  for (const palette of Object.keys(palettes))
    for (const material of Object.keys(surfaces))
      await draw({ format: "capsule", palette, material });
  for (const fps of [24, 30, 60]) {
    const a = await draw({ fps, frame: fps * 2 });
    await draw({ fps, frame: fps * 9 });
    const b = await draw({ fps, frame: fps * 2 });
    if (a.data !== b.data) throw Error("Reverse seek changed pixels at " + fps);
  }
  await draw({ type: "svg" });
  return "12 raster sizes and alpha, SVG, 15 finishes, 4 recipes, reverse seeking at 24/30/60 fps passed";
}
Object.assign(window, { draw, check });
