var e=`import { Button } from "@/components/ui/button";
import { ChevronRight, Plus } from "@goozz-ui/icons";

export default function ButtonSizes() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-3">
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" variant="outline" aria-label="Add"><Plus /></Button>
      <Button size="icon-sm" variant="secondary" aria-label="Next"><ChevronRight /></Button>
    </div>
  );
}
`;export{e as default};