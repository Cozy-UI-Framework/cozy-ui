import { build } from "vite";
import { chromium } from "playwright";
import { resolve, join } from "node:path";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";

const [out = "creative-output", mode = "check", input] = process.argv.slice(2);
const dir = resolve(out);
mkdirSync(dir, { recursive: true });
const bundle = await build({
  configFile: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  logLevel: "error",
  resolve: { alias: { "@": resolve("src") } },
  build: {
    write: false,
    lib: {
      entry: resolve("scripts/creative-fixture.tsx"),
      name: "Creative",
      formats: ["iife"],
    },
  },
});
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  const p = await browser.newPage({ offline: true });
  await p.setContent("<main></main>");
  p.on("pageerror", (e) => console.error(e.message));
  await p.addScriptTag({
    content: bundle[0].output.find((o) => o.type === "chunk").code,
  });
  const draw = async (options) =>
    Buffer.from(
      (await p.evaluate((o) => window.draw(o), options)).data,
      "base64",
    );
  if (mode === "check") console.log(await p.evaluate(() => window.check()));
  else if (mode === "preview" || mode === "repair") {
    let scene = JSON.parse(readFileSync(input, "utf8"));
    if (mode === "repair") {
      const report = JSON.parse(
        execFileSync(
          process.execPath,
          [
            "--import",
            "./tests/resolve-ts.mjs",
            "scripts/creative-scene.mjs",
            "repair",
            input,
          ],
          { encoding: "utf8" },
        ),
      );
      scene = report.document;
      writeFileSync(
        join(dir, "changes.json"),
        JSON.stringify(report.changes, null, 2),
      );
      writeFileSync(join(dir, "repaired.json"), JSON.stringify(scene, null, 2));
    }
    if (scene.surface !== "artwork" && scene.surface !== "video")
      throw Error("Preview supports artwork or video");
    writeFileSync(join(dir, "preview.png"), await draw({ scene }));
  } else if (mode === "film" || mode === "sound") {
    const fps = 30;
    const path = join(dir, "matcha.mp4");
    const ff = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-framerate",
        String(fps),
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "3",
        "-preset",
        "veryfast",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        path,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = once(ff, "exit");
    try {
      for (let frame = 0; frame < fps * 10; frame++) {
        const png = await draw({ frame, fps });
        if (frame === 60) writeFileSync(join(dir, "cover.png"), png);
        if (!ff.stdin.write(png)) await once(ff.stdin, "drain");
      }
    } finally {
      ff.stdin.end();
    }
    if ((await done)[0] !== 0) throw Error("Encoding failed");
    const info = JSON.parse(
      execFileSync(
        "ffprobe",
        ["-v", "error", "-show_streams", "-of", "json", path],
        { encoding: "utf8" },
      ),
    );
    const [stream] = info.streams;
    if (
      info.streams.length !== 1 ||
      +stream.nb_frames !== 300 ||
      +stream.duration !== 10
    )
      throw Error("Unexpected clip");
    if (mode === "sound") {
      const pcm = join(dir, "chimes.f32");
      execFileSync(process.execPath, [
        "--import",
        "./tests/resolve-ts.mjs",
        "scripts/creative-score.mjs",
        pcm,
      ]);
      execFileSync("ffmpeg", [
        "-loglevel",
        "error",
        "-y",
        "-i",
        path,
        "-f",
        "f32le",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-i",
        pcm,
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-movflags",
        "+faststart",
        join(dir, "matcha-morning.mp4"),
      ]);
    }
    console.log(stream.width, stream.height, stream.nb_frames, stream.duration);
  } else throw Error("Use check, film, sound, repair or preview <scene.json>");
} finally {
  await browser.close();
}
