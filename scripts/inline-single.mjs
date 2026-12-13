// Folds dist-single/assets/*.js and *.css into one page: dist-single/goozz-ui.html.
// The output is page content only (title, meta, style, markup, script), for hosts that wrap pages.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = new URL("../dist-single/", import.meta.url).pathname;
const assets = readdirSync(join(dir, "assets"));
const js = assets.filter((f) => f.endsWith(".js")).map((f) => readFileSync(join(dir, "assets", f), "utf8")).join("\n");
const css = assets.filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(dir, "assets", f), "utf8")).join("\n");
const leftovers = assets.filter((f) => !/\.(js|css)$/.test(f));
if (leftovers.length) throw new Error(`not inlined: ${leftovers.join(", ")}`);

const page = `<title>Goozz UI</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>
<div id="root"></div>
<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>
`;
writeFileSync(join(dir, "goozz-ui.html"), page);
console.log(`dist-single/goozz-ui.html ${(page.length / 1024 / 1024).toFixed(2)} MB`);
