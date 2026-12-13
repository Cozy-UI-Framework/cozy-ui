var e=`import * as React from "react";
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
`;export{e as default};