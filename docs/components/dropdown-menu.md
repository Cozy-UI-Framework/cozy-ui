# Dropdown Menu

Actions and options on a floating board: items, labels, separators, shortcuts, checkbox and radio items, and an optional full-text search.

Docs: https://www.goozz.io/docs/components/dropdown-menu/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/dropdown-menu`

### Usage

```tsx
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| DropdownMenuSearch placeholder | `string` | `"Search…"` | Also used as the input's accessible name. |
| DropdownMenuSearch emptyText | `ReactNode` | `"Nothing found"` | Shown when no item matches. |
| Item keywords | `string[]` | – | Extra words an item matches, on DropdownMenuItem, CheckboxItem and RadioItem. |

### Example

```tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSearch, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DropdownMenuDemo() {
  const [music, setMusic] = useState(true);
  const [speed, setSpeed] = useState("normal");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline">Open menu</Button></DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="start">
        <DropdownMenuSearch placeholder="Search actions…" />
        <DropdownMenuLabel>My village</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem keywords={["neighbour", "travel"]}>Visit a friend <DropdownMenuShortcut>V</DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuItem keywords={["house", "furniture"]}>Decorate <DropdownMenuShortcut>D</DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuItem disabled>Market (opens at dawn)</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={music} onCheckedChange={setMusic}>Music</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Game speed</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
          <DropdownMenuRadioItem value="slow">Slow</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="normal">Normal</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="fast">Fast</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### Source (components/ui/dropdown-menu.tsx)

```tsx
import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { CheckGlyph, SearchGlyph } from "./glyphs";

/* ---------- Full-text search ----------
   Put <DropdownMenuSearch /> first in the content. Items whose text (plus their
   `keywords`) does not contain every typed word are left out; matching ignores
   case and accents (for example "Café" matches "cafe"). Labels and
   separators hide while a query is typed. */

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();

function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (React.isValidElement(node)) {
    if (node.type === DropdownMenuShortcut) return "";
    return textOf((node.props as { children?: React.ReactNode }).children);
  }
  return "";
}

type SearchCtx = { query: string; setQuery: (q: string) => void; inputRef: React.RefObject<HTMLInputElement | null> };
const MenuSearchContext = React.createContext<SearchCtx | null>(null);

/** True when the item should show for the current query. */
function useMenuMatch(children: React.ReactNode, textValue?: string, keywords?: string[]) {
  const ctx = React.useContext(MenuSearchContext);
  const q = ctx?.query.trim();
  if (!q) return true;
  const hay = fold([textValue ?? textOf(children), ...(keywords ?? [])].join(" "));
  return fold(q).split(/\s+/).every((w) => hay.includes(w));
}
const useSearching = () => !!React.useContext(MenuSearchContext)?.query.trim();

function DropdownMenuSearch({ className, placeholder = "Search…", emptyText = "Nothing found", ...props }: Omit<React.ComponentProps<"input">, "value" | "onChange"> & { emptyText?: React.ReactNode }) {
  const ctx = React.useContext(MenuSearchContext);
  const wrap = React.useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = React.useState(false);
  React.useLayoutEffect(() => {
    const menu = wrap.current?.closest(".gz-menu");
    setEmpty(!!ctx?.query.trim() && !menu?.querySelector('[role^="menuitem"]'));
  });
  // Radix focuses the menu when it opens; take focus right after so people can type at once.
  React.useEffect(() => {
    const id = requestAnimationFrame(() => ctx?.inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ctx) return null;
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "Enter") {
      const first = wrap.current?.closest(".gz-menu")?.querySelector<HTMLElement>('[role^="menuitem"]:not([data-disabled])');
      if (first) {
        e.preventDefault();
        if (e.key === "Enter") first.click();
        else first.focus();
      }
      return;
    }
    if (e.key === "Escape") return; // let the menu close
    e.stopPropagation(); // keep letters out of the menu's typeahead
  };
  return (
    <div ref={wrap} className="gz-menu__search-wrap">
      <label className="gz-menu__search">
        <SearchGlyph aria-hidden />
        <input
          ref={ctx.inputRef}
          type="search"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          aria-label={props["aria-label"] ?? placeholder}
          className={cn("gz-menu__search-input", className)}
          value={ctx.query}
          onChange={(e) => ctx.setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          {...props}
        />
      </label>
      {empty && <div className="gz-menu__empty" role="status">{emptyText}</div>}
    </div>
  );
}

function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}
function DropdownMenuTrigger(props: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}
function DropdownMenuGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}
function DropdownMenuRadioGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}
function DropdownMenuContent({ className, sideOffset = 6, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const ctx = React.useMemo(() => ({ query, setQuery, inputRef }), [query]);
  return (
    <PortalTheme>{(theme) => (
      <DropdownMenuPrimitive.Portal>
        <MenuSearchContext.Provider value={ctx}>
          <DropdownMenuPrimitive.Content {...theme}
            data-slot="dropdown-menu-content"
            sideOffset={sideOffset}
            className={cn("gz-menu", className)}
            {...props}
          />
        </MenuSearchContext.Provider>
      </DropdownMenuPrimitive.Portal>
    )}</PortalTheme>
  );
}
type Searchable = { /** Extra words the search matches, e.g. synonyms. */ keywords?: string[] };

function DropdownMenuItem({
  className,
  variant = "default",
  keywords,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & Searchable & { variant?: "default" | "destructive" }) {
  if (!useMenuMatch(props.children, props.textValue, keywords)) return null;
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn("gz-menu__item", variant === "destructive" && "gz-menu__item--danger", className)}
      {...props}
    />
  );
}
function DropdownMenuCheckboxItem({ className, children, keywords, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & Searchable) {
  if (!useMenuMatch(children, props.textValue, keywords)) return null;
  return (
    <DropdownMenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn("gz-menu__item", className)} {...props}>
      <span className="gz-menu__indicator">
        <DropdownMenuPrimitive.ItemIndicator><CheckGlyph /></DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
}
function DropdownMenuRadioItem({ className, children, keywords, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & Searchable) {
  if (!useMenuMatch(children, props.textValue, keywords)) return null;
  return (
    <DropdownMenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn("gz-menu__item", className)} {...props}>
      <span className="gz-menu__indicator">
        <DropdownMenuPrimitive.ItemIndicator>
          <span className="block size-3 rounded-full border-2 border-[var(--gz-outline)] bg-[var(--gz-success-bright)]" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}
function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  if (useSearching()) return null;
  return <DropdownMenuPrimitive.Label data-slot="dropdown-menu-label" className={cn("gz-menu__label", className)} {...props} />;
}
function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  if (useSearching()) return null;
  return <DropdownMenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn("gz-menu__separator", className)} {...props} />;
}
function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="dropdown-menu-shortcut" className={cn("gz-menu__shortcut", className)} {...props} />;
}

export {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuItem,
  DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut,
  DropdownMenuSearch,
};
```

npm: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSearch } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
