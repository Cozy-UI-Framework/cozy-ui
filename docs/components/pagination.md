# Pagination

Page links as small blocks; the current page is the raised primary one.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/pagination/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/pagination`

### Usage

```tsx
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@/components/ui/pagination"
```

### Example

```tsx
import { useState } from "react";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination";

export default function PaginationDemo() {
  const [page, setPage] = useState(2);
  const go = (p: number) => (e: React.MouseEvent) => { e.preventDefault(); setPage(Math.min(10, Math.max(1, p))); };
  const shown = [page - 1, page, page + 1].filter((p) => p >= 1 && p <= 10);
  // An ellipsis stands where more than one page is hidden: where the first or the last page is the only one
  // outside the window, it shows itself.
  if (shown[0] === 2) shown.unshift(1);
  if (shown[shown.length - 1] === 9) shown.push(10);
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href="#" onClick={go(page - 1)} aria-disabled={page === 1} /></PaginationItem>
        {shown[0] > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        {shown.map((p) => (
          <PaginationItem key={p}><PaginationLink href="#" isActive={p === page} onClick={go(p)}>{p}</PaginationLink></PaginationItem>
        ))}
        {shown[shown.length - 1] < 10 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        <PaginationItem><PaginationNext href="#" onClick={go(page + 1)} aria-disabled={page === 10} /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
```

### Source (components/ui/pagination.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";
import { ChevronGlyph, DotsGlyph } from "./glyphs";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav role="navigation" aria-label="Pagination" data-slot="pagination" className={cn("gz-pagination", className)} {...props} />;
}
function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("gz-pagination__list", className)} {...props} />;
}
function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = { isActive?: boolean } & React.ComponentProps<"a">;

function PaginationLink({ className, isActive, ...props }: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(buttonVariants({ variant: isActive ? "default" : "outline", size: "icon-sm" }), "no-underline", className)}
      {...props}
    />
  );
}
function PaginationPrevious({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Previous page" className={cn("w-auto gap-1 px-3", className)} {...props}>
      <ChevronGlyph style={{ rotate: "180deg" }} />
      <span className="hidden sm:inline">Previous</span>
    </PaginationLink>
  );
}
function PaginationNext({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Next page" className={cn("w-auto gap-1 px-3", className)} {...props}>
      <span className="hidden sm:inline">Next</span>
      <ChevronGlyph />
    </PaginationLink>
  );
}
function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span aria-hidden data-slot="pagination-ellipsis" className={cn("gz-pagination__ellipsis", className)} {...props}>
      <DotsGlyph />
    </span>
  );
}

export { Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext, PaginationEllipsis };
```

npm: `import { Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
