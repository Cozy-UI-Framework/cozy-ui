var e=`import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn("gz-input", className)} {...props} />;
}

export { Textarea };
`;export{e as default};