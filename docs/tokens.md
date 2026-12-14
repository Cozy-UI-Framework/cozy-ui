# Tokens

One JSON file, `tokens.json`, is the source. A script writes the CSS variables; the same file can feed other platforms. Colour roles are listed on [Palettes](https://www.goozz.io/docs/palettes/).

## Radius

| Variable | Value | Note |
|---|---|---|
| `--gz-radius-sm` | `8px` |  |
| `--gz-radius-md` | `12px` | buttons, inputs |
| `--gz-radius-lg` | `16px` | cards, toasts |
| `--gz-radius-xl` | `22px` | dialogs |
| `--gz-radius-full` | `999px` | switches, avatars, progress |

## Border

| Variable | Value | Note |
|---|---|---|
| `--gz-border-thin` | `2px` | badges, small chips, in-game HUD |
| `--gz-border-thick` | `3px` | buttons, inputs, cards |
| `--gz-border-frame` | `5px` | dialog frame |

## Depth

| Variable | Value | Note |
|---|---|---|
| `--gz-depth-lift` | `7px` | height of a raised block: its solid side wall |
| `--gz-depth-lift-hover` | `9px` |  |
| `--gz-depth-lift-sm` | `5px` |  |
| `--gz-depth-press` | `1px` | what is left of the wall while pressed |

## Shadow

| Variable | Value | Note |
|---|---|---|
| `--gz-shadow-rim` | `inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px rgb(255 255 255 / 0.24)` | sculpted rim light and soft top dome highlight |
| `--gz-shadow-bevel` | `inset 0 -4px 0 rgb(0 0 0 / 0.18), inset 0 -10px 12px -8px rgb(0 0 0 / 0.14)` | sculpted lower lip curvature |
| `--gz-shadow-well` | `inset 0 3px 0 rgb(0 0 0 / 0.16), inset 0 8px 14px -4px rgb(0 0 0 / 0.15), inset 0 -1px 0 rgb(255 255 255 / 0.28)` | carved sunken wells: inputs, tracks, slots |
| `--gz-shadow-plastic` | `linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%, rgb(255 255 255 / 0.02) 56%, rgb(0 0 0 / 0.11) 100%)` | satin soft-plastic dome overlay, layered over the face colour |
| `--gz-shadow-specular` | `linear-gradient(90deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.36) 72%, transparent 100%)` | soft tapered specular glint, top left |

## Space

| Variable | Value | Note |
|---|---|---|
| `--gz-space-1` | `4px` |  |
| `--gz-space-2` | `8px` |  |
| `--gz-space-3` | `12px` |  |
| `--gz-space-4` | `16px` |  |
| `--gz-space-5` | `20px` |  |
| `--gz-space-6` | `24px` |  |
| `--gz-space-8` | `32px` |  |
| `--gz-space-10` | `40px` |  |
| `--gz-space-12` | `48px` |  |

## Size

| Variable | Value | Note |
|---|---|---|
| `--gz-size-touch` | `44px` | minimum touch target |
| `--gz-size-control-sm` | `36px` |  |
| `--gz-size-control-md` | `48px` |  |
| `--gz-size-control-lg` | `56px` |  |

## Font

| Variable | Value | Note |
|---|---|---|
| `--gz-font-family` | `"Goozz Sans Text", ui-sans-serif, system-ui, sans-serif` | Goozz Sans Text (SIL OFL 1.1): the default face (Plastic, Liquid Glass); Latin, Latin Extended-A and full Vietnamese. Goozz Paper under data-material=paper or data-font=paper |
| `--gz-font-family-display` | `"Goozz Sans Display", "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif` | large headings, 24px and up: Goozz Sans Display (Goozz Paper under the Paper material) |
| `--gz-font-family-paper` | `"Goozz Paper", ui-rounded, system-ui, sans-serif` | Goozz Paper (SIL OFL 1.1): the hand-drawn rounded face of the Paper material |
| `--gz-font-weight-regular` | `400` |  |
| `--gz-font-weight-thin` | `200` | display only, 24px and up |
| `--gz-font-weight-strong` | `700` | numeric readouts and small labels that must stay legible when small |
| `--gz-font-weight-heavy` | `800` | economy numbers and game labels |
| `--gz-font-size-xs` | `12px` | absolute minimum |
| `--gz-font-size-sm` | `14px` | minimum for body copy |
| `--gz-font-size-md` | `16px` |  |
| `--gz-font-size-lg` | `20px` |  |
| `--gz-font-size-xl` | `24px` |  |
| `--gz-font-size-2xl` | `32px` |  |
| `--gz-font-size-3xl` | `44px` |  |
| `--gz-font-line-height` | `1.45` | roomy line height for stacked diacritics and multilingual labels |
| `--gz-font-line-height-heading` | `1.3` | card, dialog, accordion and table titles |
| `--gz-font-line-height-tight` | `1.2` | single-line control labels |

## Motion

| Variable | Value | Note |
|---|---|---|
| `--gz-motion-instant` | `80ms` |  |
| `--gz-motion-fast` | `140ms` | hover, press |
| `--gz-motion-base` | `220ms` | toggles, tabs, tooltips |
| `--gz-motion-slow` | `360ms` | dialogs, toasts, progress |
| `--gz-motion-ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |  |
| `--gz-motion-ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | toy-like overshoot; USS: ease-out-back |
| `--gz-motion-ease-spring` | `cubic-bezier(0.5, 1.8, 0.4, 0.8)` | stronger overshoot for pops |

## Feedback

| Variable | Value | Note |
|---|---|---|
| `--gz-feedback-hover-brightness` | `1.06` | filter brightness of a hovered block |
| `--gz-feedback-hover-saturate` | `1.08` | filter saturation of a hovered plastic block |
| `--gz-feedback-hover-rise` | `2px` | how far a hovered block lifts off its wall |
| `--gz-feedback-press-brightness` | `0.95` | filter brightness while pressed |
| `--gz-feedback-press-squash-x` | `1.02` | soft plastic squashes sideways while pressed |
| `--gz-feedback-press-squash-y` | `0.97` |  |
| `--gz-feedback-pending-saturate` | `0.92` |  |
| `--gz-feedback-pending-drop` | `2px` | how far a pending block sinks while working |

## Glass

| Variable | Value | Note |
|---|---|---|
| `--gz-glass-fill-alpha` | `0.2` | clear controls: white veil over the backdrop |
| `--gz-glass-fill-alpha-dark` | `0.28` | dark palettes dim with ink instead (Apple: dimming layer) |
| `--gz-glass-fill-hover-alpha` | `0.3` |  |
| `--gz-glass-fill-hover-alpha-dark` | `0.1` |  |
| `--gz-glass-tint` | `82%` | colour kept on prominent glass: primary, success, danger |
| `--gz-glass-tint-soft` | `62%` | colour kept on reward, secondary and badge glass |
| `--gz-glass-tint-info` | `92%` | the info hue needs more colour to keep AA |
| `--gz-glass-board` | `72%` | surface colour kept on regular glass: dialog, sheet, popover, menu, toast, card, alert, table, calendar |
| `--gz-glass-deepen` | `70%` | share of the face kept before the rest is mixed toward --gz-text, so light text stays AA |
| `--gz-glass-track` | `45%` | surface-sunken kept in segmented-control and tab trays |
| `--gz-glass-sheen-alpha` | `0.32` | top stop of the glass sheen |
| `--gz-glass-sheen-fade` | `55%` | where the sheen has faded out |
| `--gz-glass-hover-brightness` | `1.06` |  |
| `--gz-glass-hover-saturate` | `1.1` |  |
| `--gz-glass-press-scale` | `1.06` | glass swells like a drop instead of sinking |
| `--gz-glass-press-brightness` | `1.12` |  |
| `--gz-glass-press-saturate` | `1.2` |  |
| `--gz-glass-board-radius-extra` | `6px` | added to --gz-radius-lg on glass cards |

## Paper

| Variable | Value | Note |
|---|---|---|
| `--gz-paper-cta-contrast` | `6` | label on a pencilled CTA: WCAG ratio the painter solves for (AA is 4.5, specks lighten the face) |
| `--gz-paper-label-floor` | `5` | 3D: no texel under a label gets worse than this ratio |

Docs: https://www.goozz.io/docs/tokens/
