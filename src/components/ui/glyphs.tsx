// The kit's glyphs, now drawn by Goozz Icons (@goozz-ui/icons). Each *Glyph name stays as a deprecated alias of its
// icon at the stroke the kit drew it with, so components and apps that import them keep working unchanged.
// Functional glyphs inside controls (close, check, chevrons, arrows, menus) are plain: tint={false}. The story glyphs
// of toasts and alerts (rain, rice, drop, info) keep the soft tint, in the palette's --gz-icon-* colours.
import type { SVGProps } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronRight,
  ChevronsRight,
  CloudRain,
  Columns3,
  Droplet,
  Ellipsis,
  Funnel,
  Info,
  LoaderCircle,
  Plus,
  Rice,
  RotateCw,
  Search,
  Trash,
  X,
  type GoozzIcon,
} from "@goozz-ui/icons";

type P = SVGProps<SVGSVGElement>;

/** An icon as a kit glyph: `strokeWidth` and `tint` are the glyph's defaults; any prop given wins. */
const glyph = (Icon: GoozzIcon, strokeWidth: number, tint: boolean, name: string) => {
  const Glyph = ({ ref: _ref, ...p }: P) => <Icon data-gz-glyph={p.strokeWidth == null ? "" : undefined} strokeWidth={strokeWidth} tint={tint} {...p} />;
  Glyph.displayName = name;
  return Glyph;
};

/** @deprecated Use `X` from `@goozz-ui/icons` (stroke 3.2, tint off). */
export const CloseGlyph = glyph(X, 3.2, false, "CloseGlyph");
/** @deprecated Use `Check` from `@goozz-ui/icons`. */
export const CheckGlyph = glyph(Check, 3.2, false, "CheckGlyph");
/** @deprecated Use `Plus` from `@goozz-ui/icons`. */
export const PlusGlyph = glyph(Plus, 3.2, false, "PlusGlyph");
/** @deprecated Use `ChevronRight` (or `ChevronDown`, `ChevronLeft`, `ChevronUp`) from `@goozz-ui/icons`. Points right; components turn it. */
export const ChevronGlyph = glyph(ChevronRight, 3.2, false, "ChevronGlyph");
/** @deprecated Use `Search` from `@goozz-ui/icons`. */
export const SearchGlyph = glyph(Search, 3.2, false, "SearchGlyph");
/** @deprecated Use `CloudRain` from `@goozz-ui/icons`. Cloud with rain: the kit's warning (calm blue-grey, never red). */
export const RainGlyph = glyph(CloudRain, 2.6, true, "RainGlyph");
/** @deprecated Use `Rice` from `@goozz-ui/icons`. A bowl of rice: success and rewards. */
export const RiceGlyph = glyph(Rice, 2.4, true, "RiceGlyph");
/** @deprecated Use `Info` from `@goozz-ui/icons`. */
export const InfoGlyph = glyph(Info, 2.6, true, "InfoGlyph");
const Spinner = glyph(LoaderCircle, 3.2, false, "SpinnerGlyph");
/** @deprecated Use `LoaderCircle` from `@goozz-ui/icons` with the class `gz-icon-spin`, which reduced motion stops. */
export const SpinnerGlyph = ({ className, ...p }: P) => <Spinner className={["gz-icon-spin", className].filter(Boolean).join(" ")} {...p} />;
/** @deprecated Use `ArrowUp` from `@goozz-ui/icons`. */
export const ArrowUpGlyph = glyph(ArrowUp, 3.2, false, "ArrowUpGlyph");
/** @deprecated Use `Ellipsis` from `@goozz-ui/icons`. */
export const DotsGlyph = glyph(Ellipsis, 4, false, "DotsGlyph");
/** @deprecated Use `ArrowUpRight` from `@goozz-ui/icons`. Open the item. */
export const OpenGlyph = glyph(ArrowUpRight, 3.2, false, "OpenGlyph");
/** @deprecated Use `RotateCw` from `@goozz-ui/icons`. */
export const RefreshGlyph = glyph(RotateCw, 2.8, false, "RefreshGlyph");
/** @deprecated Use `ChevronsRight` from `@goozz-ui/icons`. */
export const ChevronsGlyph = glyph(ChevronsRight, 3.2, false, "ChevronsGlyph");
/** @deprecated Use `Funnel` from `@goozz-ui/icons`. */
export const FilterGlyph = glyph(Funnel, 2.6, false, "FilterGlyph");
/** @deprecated Use `Columns3` from `@goozz-ui/icons`. */
export const ColumnsGlyph = glyph(Columns3, 2.6, false, "ColumnsGlyph");
/** @deprecated Use `Droplet` from `@goozz-ui/icons`. */
export const DropGlyph = glyph(Droplet, 2.6, true, "DropGlyph");
/** @deprecated Use `Trash` from `@goozz-ui/icons`. */
export const TrashGlyph = glyph(Trash, 2.6, false, "TrashGlyph");
