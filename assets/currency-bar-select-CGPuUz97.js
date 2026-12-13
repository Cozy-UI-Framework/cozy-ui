var e=`import * as React from "react";
import { toast } from "sonner";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { CURRENCIES, START_WALLET } from "./economy-data";

export default function Select() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <CurrencyBar
        wallet={START_WALLET}
        currencies={CURRENCIES}
        caps={{ energy: 60 }}
        onCurrencySelect={setPicked}
        onAdd={(id) => toast(\`Get more \${CURRENCIES[id].label}\`)}
        addable={["gem"]}
      />
      <p className="text-sm" style={{ color: "var(--gz-text-muted)" }}>{picked ? \`You selected \${CURRENCIES[picked].label}\` : "Chips are buttons here. Only gems have a + button."}</p>
    </div>
  );
}
`;export{e as default};