var e=`import * as React from "react";
import { PerkPicker } from "@/components/ui/perk-picker";
import { PERK_POOL } from "./perks-data";

export default function Demo() {
  const [value, setValue] = React.useState<string | null>("tea");
  const perks = [
    PERK_POOL[0],
    { ...PERK_POOL[3], level: 0 },
    { ...PERK_POOL[4], locked: "Reach level 20" },
  ];
  return (
    <div className="grid w-full gap-3">
      <PerkPicker
        title="Controlled choice"
        perks={perks}
        value={value}
        onValueChange={(id) => setValue(id)}
        onConfirm={() => setValue(null)}
      />
      <p className="text-center text-sm text-[var(--gz-text-muted)]">Chosen id: <b>{value ?? "none"}</b></p>
    </div>
  );
}
`;export{e as default};