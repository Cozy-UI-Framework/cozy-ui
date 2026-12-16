var e=`import * as React from "react";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "./dialog";
import { Input } from "./input";

export type PaletteCommand = {
  id: string;
  label: string;
  keywords?: string[];
  icon?: React.ReactNode;
  onSelect: () => void;
};
export type CommandPaletteProps = {
  commands: readonly PaletteCommand[];
  trigger: React.ReactElement;
  title?: string;
  placeholder?: string;
  empty?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};
const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d");
export function CommandPalette({
  commands,
  trigger,
  title = "Commands",
  placeholder = "Search commands",
  empty = "No matches",
  open,
  onOpenChange,
}: CommandPaletteProps) {
  const [visible, setVisible] = React.useState(false);
  const [query, search] = React.useState("");
  const [index, move] = React.useState(0);
  const list = React.useId();
  const shown = open ?? visible;
  function toggle(next: boolean) {
    setVisible(next);
    onOpenChange?.(next);
  }
  const words = fold(query.trim()).split(/\\s+/);
  const matches = commands.filter((c) => {
    const haystack = fold([c.label, ...(c.keywords ?? [])].join(" "));
    return words.every((word) => haystack.includes(word));
  });
  const active = Math.min(index, matches.length - 1);
  React.useEffect(() => {
    if (!shown) {
      search("");
      move(0);
    }
  }, [shown]);
  React.useEffect(() => {
    if (shown && active >= 0)
      document
        .getElementById(list + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, shown, list, query]);
  function choose(c: PaletteCommand) {
    toggle(false);
    c.onSelect();
  }
  return (
    <Dialog open={shown} onOpenChange={toggle}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="gz-command-palette"
        aria-describedby={undefined}
        onOpenAutoFocus={(e) =>
          (e.currentTarget as HTMLElement).querySelector("input")?.focus()
        }
      >
        <DialogTitle>{title}</DialogTitle>
        <Input
          role="combobox"
          aria-label={placeholder}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-controls={list}
          aria-expanded={true}
          aria-activedescendant={active >= 0 ? list + "-" + active : undefined}
          value={query}
          onChange={(e) => {
            search(e.target.value);
            move(0);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !matches.length) return;
            if (e.key === "Enter") {
              e.preventDefault();
              if (!e.repeat) choose(matches[active]);
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              move(
                (active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
                  matches.length,
              );
            }
          }}
        />
        <div role="listbox" aria-label={title} id={list}>
          {matches.map((c, i) => (
            <div
              key={c.id}
              id={list + "-" + i}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(c)}
            >
              {c.icon}
              {c.label}
            </div>
          ))}
        </div>
        {!matches.length && <div role="status">{empty}</div>}
      </DialogContent>
    </Dialog>
  );
}
`;export{e as default};