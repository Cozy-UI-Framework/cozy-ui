var e=`import { SpeedLines } from "@/components/ui/speed-lines";

export default function SpeedLinesDemo() {
  return (
    <div className="grid w-full max-w-xl grid-cols-2 gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)] bg-[var(--gz-page-sky,var(--gz-surface-sunken))]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 48%, var(--gz-reward), var(--gz-primary))" }} />
        <SpeedLines kind="radial" />
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)] bg-[var(--gz-page-sky,var(--gz-surface-sunken))]">
        <div className="absolute inset-0 bg-[var(--gz-primary)]" />
        <SpeedLines kind="streak" />
      </div>
    </div>
  );
}
`;export{e as default};