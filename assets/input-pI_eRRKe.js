var e=`import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn("gz-input", className)} {...props} />;
}

export { Input };
`;export{e as default};