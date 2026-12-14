var e=`import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CloudRain, Info, Rice, X } from "@goozz-ui/icons";

export default function AlertDemo() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert><Info /><AlertTitle>Market day tomorrow</AlertTitle><AlertDescription>Prices for bananas go up by 10%.</AlertDescription></Alert>
      <Alert variant="success"><Rice /><AlertTitle>Good harvest</AlertTitle><AlertDescription>Your paddies produced 20% more grain this season.</AlertDescription></Alert>
      <Alert variant="info"><CloudRain /><AlertTitle>Rain this afternoon</AlertTitle><AlertDescription>Bring the drying rice inside before 3 pm.</AlertDescription></Alert>
      <Alert variant="destructive"><X /><AlertTitle>Couldn’t save</AlertTitle><AlertDescription>You’re offline. We’ll try again when you’re back.</AlertDescription></Alert>
    </div>
  );
}
`;export{e as default};