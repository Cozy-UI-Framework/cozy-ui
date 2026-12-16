var e=`import { useState } from "react";
import { Button, CommandPalette } from "@/index";
export default function Commands() {
  const [action, setAction] = useState("Choose a destination");
  return (
    <div className="grid justify-items-center gap-4">
      <CommandPalette
        trigger={<Button>Open commands</Button>}
        commands={["Open garden", "Check orders", "Review sales"].map(
          (label, i) => ({
            id: label,
            label,
            keywords: [["vườn cây", "đơn hàng", "doanh thu"][i]],
            onSelect: () => setAction(label),
          }),
        )}
      />
      <span role="status">{action}</span>
    </div>
  );
}
`;export{e as default};