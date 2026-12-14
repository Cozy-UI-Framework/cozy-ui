# Icons

Goozz Icons (`@goozz-ui/icons`) are 160 original line icons drawn on Lucide's grid: 24 × 24, stroke 2, round caps and joins, `currentColor`, and the names and props of lucide-react, so they swap in for it. Under the line sits a soft tint layer in your palette's colours. Functional icons (close, check, chevrons, arrows) are plain lines; the others tell a small story.

Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.

## Gallery

Search 160 icons by name, alias or tag

Size

Stroke

Material

Tint colours

Tint

Click an icon to copy its import and see its code.

### Actions

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### Arrows

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### Status

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### Files and layout

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### People and comms

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### Commerce and data

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### Media and devices

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### World

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

### Goozz extras (games)

- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 
- 

## Usage

Install `@goozz-ui/icons` and import icons by their Lucide names. `XIcon`, `CheckIcon` and Lucide's aliases (`Home` for `House`) work too, so a shadcn/ui component changes only its import line.

Terminal:

```bash
npm install @goozz-ui/icons
```

app.tsx:

```tsx
import { House, Search, XIcon } from "@goozz-ui/icons";

<House />                                        // tint on, in the palette's colours
<House colors={{ primary: "#F0B48C" }} />        // one icon
<House tint={false} />                           // line only, like Lucide
<Search size={16} strokeWidth={2.5} title="Search" />
```

styles.css:

```css
/* every icon inside */
.my-app { --gz-icon-primary: #F0B48C; --gz-icon-soft: #BFE3EE; }
/* plain line icons in one region */
.toolbar { --gz-icon-tint: 0; }
```

Small sizes stay clean: fine details (the coin's star, the sun's face, the mail's seal) carry a `minSize` of 20 and are left out when `size` is a number below 20. An icon sized in CSS (`size="1em"`) keeps its details.

## Colour roles

Every tint path belongs to one of four roles. A role's colour comes from the `colors` prop first, then the role's CSS variable on any ancestor, then the icon's own natural colour. Each of the five palettes sets the four variables: warm and light in Village, Meadow, Lotus and River, muted in Lantern so the light line still reads.

| Role | CSS variable | Used for |
|---|---|---|
| `primary` | `--gz-icon-primary` | The main body: the house wall, the envelope, a handle. |
| `secondary` | `--gz-icon-secondary` | The second part: the door, the bell, the sun, the coin. |
| `accent` | `--gz-icon-accent` | Small highlights: hearts and seals. |
| `soft` | `--gz-icon-soft` | Calm backgrounds: the lens, the cloud, water and leaves. |

## Materials and accessibility

An icon has one shape and no variant prop: the material of the section around it styles it. Plastic and Liquid Glass draw the line clean, and Paper's filter wobbles the icon with its component. An icon is `aria-hidden` by default; give it a `title` (or an `aria-label`) and it becomes `role="img"` with a `<title>`. It is never focusable.

Docs: https://www.goozz.io/docs/icons/
