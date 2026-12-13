var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { PurchaseDialog, type PurchaseStatus } from "@/components/ui/purchase-dialog";
import { CURRENCIES, SHOP_ITEMS } from "./economy-data";

// The game drives the dialog: it sets \`status\` and \`error\` itself (e.g. while the server answers).
export default function Controlled() {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState<PurchaseStatus>("idle");
  const [fail, setFail] = React.useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Button onClick={() => { setStatus("idle"); setOpen(true); }}>Buy a lantern</Button>
      <p className="text-sm" style={{ color: "var(--gz-text-muted)" }}>The first try fails, the retry works. Status: {status}</p>
      <PurchaseDialog
        open={open}
        onOpenChange={(o) => { setOpen(o); if (!o) setFail(true); }}
        item={SHOP_ITEMS[0]}
        wallet={{ coin: 300 }}
        currencies={CURRENCIES}
        status={status}
        error="The market is closed for lunch. Try again in a moment."
        onConfirm={() => {
          setStatus("pending");
          setTimeout(() => { setStatus(fail ? "error" : "success"); setFail(false); }, 900);
        }}
        onDone={() => setStatus("idle")}
      />
    </div>
  );
}
`;export{e as default};