// Generates the store's art (src/play/art/prompts.json) with an OpenAI image model, one image at a time, and writes the
// WebP files the store uses to public/play/art/ plus src/play/art/manifest.json (slug -> files). Not part of the build:
// run it by hand when you have a key.
//
//   OPENAI_API_KEY=... node scripts/play-art.mjs [slug ...]      generates the missing images (all, or just those slugs)
//   OPENAI_IMAGE_MODEL=gpt-image-1                                 the model (default gpt-image-1)
//
// It skips every file that already exists (delete a file to make it again), never retries by itself (a failed image is
// reported and skipped; run the script again), and prints only file names, never the key or a response body.
// Conversion needs ImageMagick (`magick` or `convert`) built with WebP support.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const promptsFile = join(root, "src/play/art/prompts.json");
const manifestFile = join(root, "src/play/art/manifest.json");
const outDir = join(root, "public/play/art");
const key = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";
const only = new Set(process.argv.slice(2));

if (!key) {
  console.error("Set OPENAI_API_KEY to generate the art (optional: OPENAI_IMAGE_MODEL, default gpt-image-1). Nothing was done.");
  process.exit(1);
}
const prompts = JSON.parse(readFileSync(promptsFile, "utf8"));
const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
mkdirSync(outDir, { recursive: true });

const magick = (() => {
  for (const bin of ["magick", "convert"]) { try { execFileSync(bin, ["-version"], { stdio: "ignore" }); return bin; } catch { /* next */ } }
  console.error("ImageMagick (magick or convert) is needed to write WebP files.");
  process.exit(1);
})();

const jobs = [
  ...Object.entries(prompts.items).map(([slug, j]) => ({ slug, ...j, group: "capsules", files: [[`${slug}.webp`, ...prompts.capsule.size], [`${slug}@2x.webp`, ...prompts.capsule.size2x]], frame: prompts.capsule.composition, api: "1536x1024" })),
  ...Object.entries(prompts.heroes).map(([slug, j]) => ({ slug, ...j, group: "heroes", files: [[`${slug}-hero.webp`, ...prompts.hero.size]], frame: prompts.hero.composition, api: "1536x1024" })),
].filter((j) => !j.fixed) // `fixed`: art that is not generated (the owner's own thumbnail), never made or overwritten here
  .filter((j) => only.size === 0 || only.has(j.slug) || only.has(`${j.slug}-hero`));

const save = () => writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);

for (const job of jobs) {
  const missing = job.files.filter(([name]) => !existsSync(join(outDir, name)));
  if (missing.length === 0) { console.log(`skip ${job.files[0][0]} (exists)`); record(job); continue; }
  const prompt = `${prompts.style} ${job.frame} Subject: ${job.subject}`;
  try {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, prompt, size: job.api, n: 1 }),
    });
    if (!res.ok) { console.error(`failed ${job.files[0][0]} (HTTP ${res.status}); not retried`); continue; }
    const data = await res.json();
    const b64 = data?.data?.[0]?.b64_json;
    if (!b64) { console.error(`failed ${job.files[0][0]} (no image in the response); not retried`); continue; }
    const tmp = mkdtempSync(join(tmpdir(), "play-art-"));
    const source = join(tmp, "source.png");
    writeFileSync(source, Buffer.from(b64, "base64"));
    for (const [name, w, h] of missing) {
      execFileSync(magick, [source, "-resize", `${w}x${h}^`, "-gravity", "center", "-extent", `${w}x${h}`, "-strip", "-quality", "82", join(outDir, name)]);
      console.log(`wrote ${name}`);
    }
    rmSync(tmp, { recursive: true, force: true });
    record(job);
  } catch (e) {
    console.error(`failed ${job.files[0][0]} (${e?.code ?? "error"}); not retried`);
  }
}

function record(job) {
  if (!job.files.every(([name]) => existsSync(join(outDir, name)))) return;
  manifest[job.group][job.slug] = { file: job.files[0][0], alt: job.alt, ...(job.group === "capsules" ? { file2x: job.files[1][0] } : {}) };
  save();
}
