import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
const [, , id = "DemoVertical", out = `out/${id}.mp4`, still] = process.argv;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const chromiumOptions = { gl: "swangle", enableMultiProcessOnLinux: true };
const browserExecutable = process.env.CHROME || undefined;
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
if (still !== undefined) {
  await renderStill({ serveUrl, composition, output: out, frame: Number(still), browserExecutable, chromiumOptions });
} else {
  let last = -1;
  await renderMedia({ serveUrl, composition, codec: "h264", outputLocation: out, browserExecutable, chromiumOptions, concurrency: Number(process.env.CONC || 3), crf: 20, audioBitrate: "192k",
    timeoutInMilliseconds: 120000,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`${id} ${Math.round(progress * 100)}%`); } } });
}
console.log("done", out);
