import { Badge } from "@/components/ui/badge";

/** Tags of an item, as the kit's Badge in a list. */
export function Tags({ tags, label, max }: { tags: readonly string[]; label: string; max?: number }) {
  return <ul className="pl-tags" aria-label={label}>{tags.slice(0, max ?? tags.length).map((t) => <li key={t}><Badge variant="secondary">{t}</Badge></li>)}</ul>;
}
