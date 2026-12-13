var e=`import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function InputStates() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="grid content-start gap-2">
        <Label htmlFor="in-focus">Focus</Label>
        <Input id="in-focus" data-force="focus" defaultValue="Bamboo grove" />
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="in-error">Invalid</Label>
        <Input id="in-error" aria-invalid="true" defaultValue="Hay ### 1" aria-describedby="in-error-hint" />
        <span id="in-error-hint" className="gz-hint gz-hint--error">Names can’t contain #.</span>
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="in-off">Disabled</Label>
        <Input id="in-off" disabled defaultValue="Plot still locked" />
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor="in-num">Number</Label>
        <Input id="in-num" type="number" inputMode="numeric" defaultValue={12} />
      </div>
    </div>
  );
}
`;export{e as default};