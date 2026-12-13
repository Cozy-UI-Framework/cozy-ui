var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { ComboCounter } from "@/components/ui/combo-counter";

export default function ComboCounterDemo() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div className="flex h-16 items-center justify-center">
        <ComboCounter count={count} live />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => setCount((c) => c + 1)}>Hit</Button>
        <Button variant="secondary" onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>
      <p className="text-center text-sm text-[var(--gz-text-muted)]">Press Hit: the badge pops on each increase.</p>
    </div>
  );
}
`;export{e as default};