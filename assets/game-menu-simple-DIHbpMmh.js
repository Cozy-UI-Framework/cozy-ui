var e=`import * as React from "react";
import { GameMenu } from "@/components/ui/game-menu";
import { Button } from "@/components/ui/button";

/* Only actions, no settings: a small "end of day" menu with a confirm on the destructive one. */
export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [log, setLog] = React.useState("");
  return (
    <div className="grid w-full gap-3">
      <div><Button variant="secondary" onClick={() => setOpen(true)}>End of day</Button></div>
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Arrow keys move between the buttons."}</p>
      <GameMenu
        open={open}
        onOpenChange={setOpen}
        title="Day 12 is over"
        items={[
          { id: "sleep", label: "Sleep until morning", primary: true },
          { id: "market", label: "Go to the night market", hint: "Closes at midnight" },
          { id: "reset", label: "Restart the day", destructive: true, confirm: "Restart day 12? Today's progress is lost." },
        ]}
        onAction={(id) => { setLog(\`Action: \${id}\`); setOpen(false); }}
      />
    </div>
  );
}
`;export{e as default};