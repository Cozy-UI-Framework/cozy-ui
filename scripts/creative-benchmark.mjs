import prompts from "../tests/fixtures/creative/prompts.json" with { type: "json" };
import { getRecipe, searchRecipes } from "../src/creative/recipes.ts";
import { validateScene } from "../src/creative/schema.ts";
const scores = {};
for (const lang of ["en", "vi"]) {
  const rows = prompts.map((p) => {
    const hits = searchRecipes(p[lang]);
    return { id: p.id, rank: hits.indexOf(p.target) + 1, hits };
  });
  scores[lang] = {
    top1: rows.filter((r) => r.rank === 1).length,
    top3: rows.filter((r) => r.rank > 0).length,
    misses: rows.filter((r) => !r.rank).map((r) => r.id),
  };
  if (scores[lang].top3 < 27) process.exitCode = 1;
}
const sizes = {};
for (const target of new Set(prompts.map((p) => p.target))) {
  const recipe = getRecipe(target);
  if (validateScene(recipe.scene).length) throw Error(target);
  sizes[target] = Buffer.byteLength(JSON.stringify(recipe));
}
console.log(
  JSON.stringify(
    {
      measurement:
        "Surface retrieval on fixed prompts, 30 per language. Sizes are UTF-8 bytes, not token usage.",
      scores,
      manifestBytes: sizes,
    },
    null,
    2,
  ),
);
