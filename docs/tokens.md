# Tokens

One JSON file, `tokens.json`, is the source. A script writes the CSS variables; the same file can feed other platforms. Colour roles are listed on [Palettes](https://framework.solo.engineer/cozy-ui/docs/palettes/).

## Radius

| Variable | Value | Note |
|---|---|---|
| `--cz-radius-sm` | `8px` |  |
| `--cz-radius-md` | `12px` | buttons, inputs |
| `--cz-radius-lg` | `16px` | cards, toasts |
| `--cz-radius-xl` | `22px` | dialogs |
| `--cz-radius-full` | `999px` | switches, avatars, progress |

## Border

| Variable | Value | Note |
|---|---|---|
| `--cz-border-thin` | `2px` | badges, small chips, in-game HUD |
| `--cz-border-thick` | `3px` | buttons, inputs, cards |
| `--cz-border-frame` | `5px` | dialog frame |

## Depth

| Variable | Value | Note |
|---|---|---|
| `--cz-depth-lift` | `7px` | height of a raised block: its solid side wall |
| `--cz-depth-lift-hover` | `9px` |  |
| `--cz-depth-lift-sm` | `5px` |  |
| `--cz-depth-press` | `1px` | what is left of the wall while pressed |

## Shadow

| Variable | Value | Note |
|---|---|---|
| `--cz-shadow-rim` | `inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px rgb(255 255 255 / 0.24)` | sculpted rim light and soft top dome highlight |
| `--cz-shadow-bevel` | `inset 0 -4px 0 rgb(0 0 0 / 0.18), inset 0 -10px 12px -8px rgb(0 0 0 / 0.14)` | sculpted lower lip curvature |
| `--cz-shadow-well` | `inset 0 3px 0 rgb(0 0 0 / 0.16), inset 0 8px 14px -4px rgb(0 0 0 / 0.15), inset 0 -1px 0 rgb(255 255 255 / 0.28)` | carved sunken wells: inputs, tracks, slots |
| `--cz-shadow-plastic` | `linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%, rgb(255 255 255 / 0.02) 56%, rgb(0 0 0 / 0.11) 100%)` | satin soft-plastic dome overlay, layered over the face colour |
| `--cz-shadow-specular` | `linear-gradient(90deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.36) 72%, transparent 100%)` | soft tapered specular glint, top left |

## Space

| Variable | Value | Note |
|---|---|---|
| `--cz-space-1` | `4px` |  |
| `--cz-space-2` | `8px` |  |
| `--cz-space-3` | `12px` |  |
| `--cz-space-4` | `16px` |  |
| `--cz-space-5` | `20px` |  |
| `--cz-space-6` | `24px` |  |
| `--cz-space-8` | `32px` |  |
| `--cz-space-10` | `40px` |  |
| `--cz-space-12` | `48px` |  |

## Size

| Variable | Value | Note |
|---|---|---|
| `--cz-size-touch` | `44px` | minimum touch target |
| `--cz-size-control-sm` | `36px` |  |
| `--cz-size-control-md` | `48px` |  |
| `--cz-size-control-lg` | `56px` |  |

## Font

| Variable | Value | Note |
|---|---|---|
| `--cz-font-family` | `"Cozy Paper", ui-rounded, system-ui, sans-serif` | Cozy Paper (SIL OFL 1.1): rounded sans, Latin, Latin Extended-A and full Vietnamese |
| `--cz-font-weight-regular` | `400` |  |
| `--cz-font-weight-thin` | `200` | display only, 24px and up |
| `--cz-font-weight-strong` | `700` | numeric readouts and small labels that must stay legible when small |
| `--cz-font-weight-heavy` | `800` | economy numbers and game labels |
| `--cz-font-size-xs` | `12px` | absolute minimum |
| `--cz-font-size-sm` | `14px` | minimum for body copy |
| `--cz-font-size-md` | `16px` |  |
| `--cz-font-size-lg` | `20px` |  |
| `--cz-font-size-xl` | `24px` |  |
| `--cz-font-size-2xl` | `32px` |  |
| `--cz-font-size-3xl` | `44px` |  |
| `--cz-font-line-height` | `1.45` | roomy line height for stacked diacritics and multilingual labels |
| `--cz-font-line-height-heading` | `1.3` | card, dialog, accordion and table titles |
| `--cz-font-line-height-tight` | `1.2` | single-line control labels |

## Motion

| Variable | Value | Note |
|---|---|---|
| `--cz-motion-instant` | `80ms` |  |
| `--cz-motion-fast` | `140ms` | hover, press |
| `--cz-motion-base` | `220ms` | toggles, tabs, tooltips |
| `--cz-motion-slow` | `360ms` | dialogs, toasts, progress |
| `--cz-motion-ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |  |
| `--cz-motion-ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | toy-like overshoot; USS: ease-out-back |
| `--cz-motion-ease-spring` | `cubic-bezier(0.5, 1.8, 0.4, 0.8)` | stronger overshoot for pops |

## Feedback

| Variable | Value | Note |
|---|---|---|
| `--cz-feedback-hover-brightness` | `1.06` | filter brightness of a hovered block |
| `--cz-feedback-hover-saturate` | `1.08` | filter saturation of a hovered plastic block |
| `--cz-feedback-hover-rise` | `2px` | how far a hovered block lifts off its wall |
| `--cz-feedback-press-brightness` | `0.95` | filter brightness while pressed |
| `--cz-feedback-press-squash-x` | `1.02` | soft plastic squashes sideways while pressed |
| `--cz-feedback-press-squash-y` | `0.97` |  |
| `--cz-feedback-pending-saturate` | `0.92` |  |
| `--cz-feedback-pending-drop` | `2px` | how far a pending block sinks while working |

## Glass

| Variable | Value | Note |
|---|---|---|
| `--cz-glass-fill-alpha` | `0.2` | clear controls: white veil over the backdrop |
| `--cz-glass-fill-alpha-dark` | `0.28` | dark palettes dim with ink instead (Apple: dimming layer) |
| `--cz-glass-fill-hover-alpha` | `0.3` |  |
| `--cz-glass-fill-hover-alpha-dark` | `0.1` |  |
| `--cz-glass-tint` | `82%` | colour kept on prominent glass: primary, success, danger |
| `--cz-glass-tint-soft` | `62%` | colour kept on reward, secondary and badge glass |
| `--cz-glass-tint-info` | `92%` | the info hue needs more colour to keep AA |
| `--cz-glass-board` | `72%` | surface colour kept on regular glass: dialog, sheet, popover, menu, toast, card, alert, table, calendar |
| `--cz-glass-deepen` | `70%` | share of the face kept before the rest is mixed toward --cz-text, so light text stays AA |
| `--cz-glass-track` | `45%` | surface-sunken kept in segmented-control and tab trays |
| `--cz-glass-sheen-alpha` | `0.32` | top stop of the glass sheen |
| `--cz-glass-sheen-fade` | `55%` | where the sheen has faded out |
| `--cz-glass-hover-brightness` | `1.06` |  |
| `--cz-glass-hover-saturate` | `1.1` |  |
| `--cz-glass-press-scale` | `1.06` | glass swells like a drop instead of sinking |
| `--cz-glass-press-brightness` | `1.12` |  |
| `--cz-glass-press-saturate` | `1.2` |  |
| `--cz-glass-board-radius-extra` | `6px` | added to --cz-radius-lg on glass cards |

## Paper

| Variable | Value | Note |
|---|---|---|
| `--cz-paper-cta-contrast` | `6` | label on a pencilled CTA: WCAG ratio the painter solves for (AA is 4.5, specks lighten the face) |
| `--cz-paper-label-floor` | `5` | 3D: no texel under a label gets worse than this ratio |

Docs: https://framework.solo.engineer/cozy-ui/docs/tokens/
