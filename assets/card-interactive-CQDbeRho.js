var e=`import { useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const crops = [
  { name: "Rice", time: "20 min", yield: "+120 coins" },
  { name: "Sweet potato", time: "45 min", yield: "+260 coins" },
  { name: "Luffa gourd", time: "2 h", yield: "+640 coins" },
];

export default function CardInteractive() {
  const [picked, setPicked] = useState("Rice");
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Crop">
      {crops.map((c) => (
        <Card
          key={c.name}
          role="radio"
          aria-checked={picked === c.name}
          tabIndex={0}
          onClick={() => setPicked(c.name)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPicked(c.name)}
          className={cn("gz-card--interactive gap-1 p-4", picked === c.name && "outline-3 outline-offset-4 outline-ring")}
        >
          <CardTitle>{c.name}</CardTitle>
          <CardDescription>{c.time} · {c.yield}</CardDescription>
        </Card>
      ))}
    </div>
  );
}
`;export{e as default};