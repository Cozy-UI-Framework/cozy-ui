var e=`import * as React from "react";
import { DialogueBox, type DialogueLine } from "@/components/ui/dialogue-box";
import { Button } from "@/components/ui/button";
import { RabbitFace } from "../art/game";

/* The game owns the script. Here it is a tiny state machine: each node is a line,
   and each choice says which node comes next and what it costs. */
type Choice = { id: string; label: string; next: string | null; cost?: number; hint?: string };
type Node = { text: string; choices?: Choice[]; next?: string | null };

const MEI = { name: "Mei the shopkeeper", portrait: <RabbitFace width="100%" height="100%" />, tone: "success" } as const;

const SCRIPT: Record<string, Node> = {
  hello: {
    text: "Welcome to the village store! Fresh rice seeds, tea leaves and a little gossip, all today only.",
    choices: [
      { id: "wares", label: "What do you sell?", next: "wares" },
      { id: "news", label: "Any news from the village?", next: "news" },
      { id: "buy", label: "Buy a bag of rice seeds", next: "bought", cost: 5, hint: "5 coins" },
      { id: "bye", label: "Just looking, thanks.", next: null },
    ],
  },
  wares: { text: "Rice seeds for the paddy, tea for the tired, and lanterns for festival night. The corn is not ready yet.", next: "hello" },
  news: { text: "The lantern festival is on Saturday! Old Wen has been practising his drum for a week. We can all hear it.", next: "hello" },
  bought: { text: "Here you go, a full bag. Plant them in a flooded field and be patient. Anything else?", next: "hello" },
  poor: { text: "Oh dear, your pockets are a little light. Come back after the harvest!", next: "hello" },
};

export default function Demo() {
  const [coins, setCoins] = React.useState(12);
  const [node, setNode] = React.useState<string | null>("hello");

  const line: DialogueLine | null = node
    ? {
        id: node,
        speaker: MEI,
        text: SCRIPT[node].text,
        choices: SCRIPT[node].choices?.map((c) => ({ id: c.id, label: c.label, hint: c.hint, disabled: c.cost != null && coins < c.cost })),
      }
    : null;

  return (
    <div className="grid w-full gap-6">
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">Coins: <strong>{coins}</strong></p>
      {line ? (
        <div className="pt-4">
          <DialogueBox
            line={line}
            speed={45}
            onAdvance={() => setNode(SCRIPT[node!].next ?? null)}
            onChoose={(c) => {
              const choice = SCRIPT[node!].choices!.find((x) => x.id === c.id)!;
              if (choice.cost) setCoins((n) => n - choice.cost!);
              setNode(choice.next);
            }}
            onSkip={() => setNode(null)}
          />
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <span className="text-sm text-[var(--gz-text-muted)]">The conversation ended.</span>
          <Button size="sm" onClick={() => setNode("hello")}>Talk again</Button>
        </div>
      )}
    </div>
  );
}
`;export{e as default};