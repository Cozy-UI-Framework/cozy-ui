import { readFileSync, statSync } from "node:fs";
import {
  auditScene,
  repairScene,
  migrateScene,
  validateScene,
} from "../src/creative/schema.ts";
import { getRecipe, searchRecipes } from "../src/creative/recipes.ts";
const [command, file, ...rest] = process.argv.slice(2);
if (command === "search")
  console.log(
    JSON.stringify(
      searchRecipes([file, ...rest].join(" ")).map(getRecipe),
      null,
      2,
    ),
  );
else if (file && ["validate", "audit", "repair"].includes(command)) {
  if (statSync(file).size > 131072) throw Error("Scene exceeds 128 KiB");
  const doc = JSON.parse(readFileSync(file, "utf8"));
  const result =
    command === "repair"
      ? repairScene(doc)
      : {
          issues:
            command === "validate"
              ? validateScene(doc)
              : auditScene(migrateScene(doc)),
        };
  console.log(JSON.stringify(result, null, 2));
  if (result.issues.some((x) => x.severity === "error")) process.exitCode = 1;
} else throw Error("Use validate|audit|repair <file.json> or search <intent>");
