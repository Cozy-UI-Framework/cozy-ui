var e=`import * as React from "react";
import { toast } from "sonner";
import { Shop } from "@/components/ui/shop";
import { STORE_CATEGORIES, storeItems } from "./shop-data";

const items = storeItems(Date.now());

/** Controlled tab, sorted by price, localized labels (French), and a custom card body. */
export default function Demo() {
  const [category, setCategory] = React.useState("seeds");
  const cost = (i: (typeof items)[number]) => { const p = Array.isArray(i.price) ? i.price[0] : i.price; return typeof p === "object" && "amount" in p ? p.amount : 0; };

  return (
    <Shop
      title="Boutique du village"
      items={items}
      wallet={{ coin: 100, gem: 3 }}
      categories={STORE_CATEGORIES}
      category={category}
      onCategoryChange={setCategory}
      sort={(a, b) => cost(a) - cost(b)}
      columns={3}
      onBuy={(item) => toast.success(\`Acheté : \${item.label ?? String(item.name)}\`)}
      onSelect={(item) => toast(\`Détails : \${item.label ?? String(item.name)}\`)}
      labels={{ buy: "Acheter", soldOut: "Épuisé", owned: "Possédé", all: "Tout", left: (n) => \`\${n} restants\`, endsIn: (t) => \`Fin dans \${t}\`, notEnough: "solde insuffisant" }}
      renderItem={(item, state) => (
        <>
          <span className="gz-shop__art">{item.icon}</span>
          <span className="gz-shop__name">{item.name}</span>
          {item.data?.growMin != null && <span className="gz-shop__limit">Prêt en {item.data.growMin} min</span>}
          {state.lowStock && <span className="gz-shop__stock">{item.stock} restants</span>}
        </>
      )}
    />
  );
}
`;export{e as default};