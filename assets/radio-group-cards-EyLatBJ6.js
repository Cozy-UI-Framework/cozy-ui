var e=`import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const plans = [
  { id: "rice", title: "Rice", detail: "20 min · +120 coins" },
  { id: "potato", title: "Sweet potato", detail: "45 min · +260 coins" },
  { id: "luffa", title: "Luffa gourd", detail: "2 h · +640 coins" },
];

export default function RadioGroupCards() {
  return (
    <RadioGroup defaultValue="potato" className="w-full max-w-md" aria-label="Crop">
      {plans.map((p) => (
        <label key={p.id} className="gz-radio-card">
          <RadioGroupItem value={p.id} />
          <span className="grid">
            <span>{p.title}</span>
            <span className="text-sm text-text-muted">{p.detail}</span>
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}
`;export{e as default};