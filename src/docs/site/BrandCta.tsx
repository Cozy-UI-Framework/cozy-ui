import { Button } from "@/components/ui/button";

/** Where people ask for a custom brand version of the kit. */
export const BRAND_CTA_URL = "https://x.com/_solo_engineer";
export const BRAND_CTA_LABEL = "DM @_solo_engineer on X";

export function BrandCta({ compact = false }: { compact?: boolean }) {
  if (compact) return <a href={BRAND_CTA_URL} rel="noopener">Customize for your brand</a>;
  return (
    <aside className="gz-card brand-cta" aria-labelledby="brand-cta-title">
      <div className="brand-cta__text">
        <h2 id="brand-cta-title" className="m-0 text-xl font-normal">Customize it for your brand</h2>
        <p className="m-0 text-text-muted">Your colours, type, material and the components your product needs, tuned and contrast-checked.</p>
      </div>
      <Button asChild variant="reward"><a href={BRAND_CTA_URL} rel="noopener">{BRAND_CTA_LABEL}</a></Button>
    </aside>
  );
}
