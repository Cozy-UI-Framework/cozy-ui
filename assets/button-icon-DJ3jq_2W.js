var e=`import { Button } from "@/components/ui/button";
import { Check, Search } from "@goozz-ui/icons";

export default function ButtonWithIcon() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="success"><Check /> Ready</Button>
      <Button variant="outline"><Search /> Find a friend</Button>
    </div>
  );
}
`;export{e as default};