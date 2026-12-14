// Launch-shots harness: mounts one scene from ./scenes at a fixed size, with the palette and material from the URL.
//   /shots.html?scene=hud&palette=village&material=paper&w=1180&h=760
// Sets <body data-ready="1"> once fonts are loaded and the Paper painter has had time to draw. Dev only: shots.html is not
// an entry of the docs build (vite build takes index.html only), so it is never prerendered, in the sitemap or in llms.txt.
import { createRoot } from "react-dom/client";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "@/styles/index.css";
import { SCENES } from "./scenes";
import { xrEmulatorDevice } from "@/docs/xr-emulation";

// The launch-shots script poses the emulated headset and controllers through this (actions { xr: ... }).
(window as unknown as { __goozzXrDevice: typeof xrEmulatorDevice }).__goozzXrDevice = xrEmulatorDevice;

const params = new URLSearchParams(location.search);
const name = params.get("scene") ?? "";
const scene = SCENES[name];
const w = Number(params.get("w") ?? 1180), h = Number(params.get("h") ?? 760);
const root = document.getElementById("root")!;
document.body.style.margin = "0";

if (!scene) {
  root.textContent = `Unknown scene "${name}". Scenes: ${Object.keys(SCENES).join(", ")}`;
} else {
  const stage = scene.kind === "stage";
  if (!stage) document.documentElement.style.background = document.body.style.background = "transparent";
  const material = document.documentElement.getAttribute("data-material");
  createRoot(root).render(
    <TooltipProvider>
      <div
        id="shot"
        className={stage ? `shot-stage overflow-hidden ${material === "glass" ? "gz-glass-backdrop" : ""}` : "shot-cutout inline-block p-6"}
        style={stage ? { width: w, height: h, background: material === "glass" ? undefined : "linear-gradient(180deg, var(--gz-page-sky), var(--gz-page) 75%)", display: "grid" } : undefined}
      >
        {scene.render({ params })}
      </div>
      <Toaster />
    </TooltipProvider>,
  );
  const paper = material === "paper" || name === "materials";
  const settle = Number(params.get("settle") ?? (paper ? 3500 : 1200));
  void (async () => {
    if (paper) {
      const { initPaperPencil } = await import("@/paper");
      initPaperPencil(document, { motion: "none" });
    }
    await document.fonts.ready;
    setTimeout(() => {
      document.body.dataset.ready = "1";
      if (scene.target) document.body.dataset.target = scene.target;
    }, settle);
  })();
}
