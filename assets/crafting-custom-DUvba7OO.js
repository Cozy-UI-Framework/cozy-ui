var e=`import * as React from "react";
import { Crafting, type Recipe } from "@/components/ui/crafting";
import { RECIPES, START_HAVE } from "./crafting-data";

// Controlled selection, no search, a quantity cap and localized labels (French).
export default function Demo() {
  const [id, setId] = React.useState<string | null>("lantern");
  const [last, setLast] = React.useState("");
  return (
    <div className="grid w-full gap-3">
      <Crafting
        recipes={RECIPES}
        have={START_HAVE}
        search={false}
        selectedId={id}
        onSelectedChange={(r) => setId(r.id)}
        onCraft={(r: Recipe, qty) => setLast(\`Fabriqué \${qty}× \${r.name}\`)}
        maxQty={5}
        labels={{
          recipes: "Recettes", all: "Tout", pick: "Choisir une recette", ingredients: "Ingrédients", makes: "Produit", time: "Durée", craft: "Fabriquer",
          craftQty: "Fabriquer ×{qty}", quantity: "Quantité", decrease: "Moins", increase: "Plus", ready: "Prêt", missing: "Ingrédients manquants", haveOf: "{have} sur {need}",
        }}
      />
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{last || "Quantity is capped at 5 and at what the player can make."}</p>
    </div>
  );
}
`;export{e as default};