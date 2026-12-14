# Palettes

Five palettes share one set of colour roles, so every component works in all of them. Set one on the page, or on any element to theme just that part.

```html
<html data-palette="meadow">

<!-- or only a section -->
<section data-palette="lantern">…</section>
```

With no `data-palette`, the page uses Village, and switches to Lantern when the system is in dark mode (or `data-theme="dark"` is set).

## Village

Default. Terracotta tiles, warm lime-washed walls, rice gold and bamboo green.

## Meadow

Young rice and banana leaves after rain.

## Lotus

Lotus pond in early summer: petal pink, leaf green, warm cream.

## River

Morning river and sky: clear blues with sandy banks.

## Lantern · dark

Dark. An evening lit by an oil lamp: deep indigo, warm amber.

## Icon colours

Every palette also sets the four colour roles of [Goozz Icons](https://www.goozz.io/docs/icons/), the soft tint under each icon's line: `--gz-icon-primary` (the main body), `--gz-icon-secondary` (the second part), `--gz-icon-accent` (small highlights) and `--gz-icon-soft` (calm backgrounds). Set them on any element to recolour the icons inside it, or give one icon its own colours with the `colors` prop. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.

| Palette | Icons | primary | secondary | accent | soft |
|---|---|---|---|---|---|
| Village |  | #F3C6A6 | #F2D68E | #F2BDB8 | #BFE3EE |
| Meadow |  | #CFE3B4 | #E6EDB2 | #F2C7B6 | #CFE8D8 |
| Lotus |  | #F2C2CF | #F5D79A | #F3B7C3 | #CFE6D2 |
| River |  | #BCD7EA | #EEDCB0 | #F2C8C0 | #C6E6D9 |
| Lantern |  | #6F5634 | #64583A | #6E4540 | #3D5470 |

```text
/* recolour the icons of one section */
.shop { --gz-icon-primary: #f6c9a8; --gz-icon-soft: #cfe6f2; }

/* or one icon */
<Coin colors={{ secondary: "#f2c14e" }} />
```

## Make your own

Add a block to `tokens.json` under `palettes` and run `pnpm tokens`, or write the variables by hand. Every role must be set; walls are the face colour about one step darker. `pnpm contrast` checks every text pair against WCAG AA (4.5:1).

my-palette.css:

```css
[data-palette="tea"] {
  color-scheme: light;
  --gz-page: #F3E7C9;
  --gz-page-sky: #BFE3EE;
  --gz-surface: #FBF4E2;
  --gz-surface-top: #FFFAF0;
  --gz-surface-bottom: #F5EAD0;
  --gz-surface-wall: #C9A979;
  --gz-surface-sunken: #E8D7AE;
  --gz-text: #3B2618;
  --gz-text-muted: #6B4E36;
  --gz-text-inverse: #FFF8E7;
  --gz-outline: #5A3A28;
  --gz-outline-soft: #8A5B3C;
  --gz-primary: #B04A2C;
  --gz-primary-wall: #8C3920;
  --gz-primary-text: #FFF8E7;
  --gz-secondary: #E9C77E;
  --gz-secondary-wall: #C9A35A;
  --gz-secondary-text: #3B2618;
  --gz-success: #4F7330;
  --gz-success-wall: #3A5622;
  --gz-success-text: #FFF8E7;
  --gz-success-bright: #8DB84A;
  --gz-reward: #E2A93A;
  --gz-reward-wall: #B9832A;
  --gz-reward-text: #3B2618;
  --gz-danger: #9E3A2C;
  --gz-danger-wall: #76281E;
  --gz-danger-text: #FFF8E7;
  --gz-info: #5D7486;
  --gz-info-text: #FFF8E7;
  --gz-accent: #BFE3EE;
  --gz-accent-text: #3B2618;
  --gz-tint-success: #EEF5DD;
  --gz-tint-info: #E3EBF0;
  --gz-tint-danger: #F7E1D8;
  --gz-ring: #B04A2C;
  --gz-overlay: rgb(59 38 24 / 0.55);
  --gz-contact: rgb(59 38 24 / 0.38);
  --gz-tooltip: #5A3A28;
  --gz-tooltip-text: #F3E7C9;
  --gz-icon-primary: #F3C6A6;
  --gz-icon-secondary: #F2D68E;
  --gz-icon-accent: #F2BDB8;
  --gz-icon-soft: #BFE3EE;
}
```

## Customize it for your brand

Your colours, type, material and the components your product needs, tuned and contrast-checked.

[DM @_solo_engineer on X](https://x.com/_solo_engineer)

## Colour roles

### Village (`village`, light)

Default. Terracotta tiles, warm lime-washed walls, rice gold and bamboo green.

- `--gz-page`: #F3E7C9
- `--gz-page-sky`: #BFE3EE
- `--gz-surface`: #FBF4E2
- `--gz-surface-top`: #FFFAF0
- `--gz-surface-bottom`: #F5EAD0
- `--gz-surface-wall`: #C9A979
- `--gz-surface-sunken`: #E8D7AE
- `--gz-text`: #3B2618
- `--gz-text-muted`: #6B4E36
- `--gz-text-inverse`: #FFF8E7
- `--gz-outline`: #5A3A28
- `--gz-outline-soft`: #8A5B3C
- `--gz-primary`: #B04A2C
- `--gz-primary-wall`: #8C3920
- `--gz-primary-text`: #FFF8E7
- `--gz-secondary`: #E9C77E
- `--gz-secondary-wall`: #C9A35A
- `--gz-secondary-text`: #3B2618
- `--gz-success`: #4F7330
- `--gz-success-wall`: #3A5622
- `--gz-success-text`: #FFF8E7
- `--gz-success-bright`: #8DB84A
- `--gz-reward`: #E2A93A
- `--gz-reward-wall`: #B9832A
- `--gz-reward-text`: #3B2618
- `--gz-danger`: #9E3A2C
- `--gz-danger-wall`: #76281E
- `--gz-danger-text`: #FFF8E7
- `--gz-info`: #5D7486
- `--gz-info-text`: #FFF8E7
- `--gz-accent`: #BFE3EE
- `--gz-accent-text`: #3B2618
- `--gz-tint-success`: #EEF5DD
- `--gz-tint-info`: #E3EBF0
- `--gz-tint-danger`: #F7E1D8
- `--gz-ring`: #B04A2C
- `--gz-overlay`: rgb(59 38 24 / 0.55)
- `--gz-contact`: rgb(59 38 24 / 0.38)
- `--gz-tooltip`: #5A3A28
- `--gz-tooltip-text`: #F3E7C9
- `--gz-icon-primary`: #F3C6A6
- `--gz-icon-secondary`: #F2D68E
- `--gz-icon-accent`: #F2BDB8
- `--gz-icon-soft`: #BFE3EE

### Meadow (`meadow`, light)

Young rice and banana leaves after rain.

- `--gz-page`: #E9F0D2
- `--gz-page-sky`: #CFE8D8
- `--gz-surface`: #F8FBEC
- `--gz-surface-top`: #FDFFF5
- `--gz-surface-bottom`: #EDF3D8
- `--gz-surface-wall`: #A9B97A
- `--gz-surface-sunken`: #D9E4B8
- `--gz-text`: #26301A
- `--gz-text-muted`: #4D5A36
- `--gz-text-inverse`: #FBFFF0
- `--gz-outline`: #3B4724
- `--gz-outline-soft`: #6B7A45
- `--gz-primary`: #3F6E2A
- `--gz-primary-wall`: #2D521D
- `--gz-primary-text`: #FBFFF0
- `--gz-secondary`: #D6E59A
- `--gz-secondary-wall`: #AFC26A
- `--gz-secondary-text`: #26301A
- `--gz-success`: #2F6B4F
- `--gz-success-wall`: #1F4D38
- `--gz-success-text`: #F2FFF7
- `--gz-success-bright`: #6FBF8E
- `--gz-reward`: #E8C547
- `--gz-reward-wall`: #BC9B2C
- `--gz-reward-text`: #26301A
- `--gz-danger`: #A0412E
- `--gz-danger-wall`: #782D20
- `--gz-danger-text`: #FFF6EE
- `--gz-info`: #4F6E7E
- `--gz-info-text`: #F4FBFF
- `--gz-accent`: #CFE8D8
- `--gz-accent-text`: #26301A
- `--gz-tint-success`: #E2F2E6
- `--gz-tint-info`: #E1EBEF
- `--gz-tint-danger`: #F6E1D9
- `--gz-ring`: #3F6E2A
- `--gz-overlay`: rgb(38 48 26 / 0.55)
- `--gz-contact`: rgb(38 48 26 / 0.36)
- `--gz-tooltip`: #3B4724
- `--gz-tooltip-text`: #E9F0D2
- `--gz-icon-primary`: #CFE3B4
- `--gz-icon-secondary`: #E6EDB2
- `--gz-icon-accent`: #F2C7B6
- `--gz-icon-soft`: #CFE8D8

### Lotus (`lotus`, light)

Lotus pond in early summer: petal pink, leaf green, warm cream.

- `--gz-page`: #F8E4E4
- `--gz-page-sky`: #F3D3DA
- `--gz-surface`: #FFF6F3
- `--gz-surface-top`: #FFFBF9
- `--gz-surface-bottom`: #F9E8E3
- `--gz-surface-wall`: #D9A6A9
- `--gz-surface-sunken`: #F0D2CF
- `--gz-text`: #3D1F28
- `--gz-text-muted`: #6E4352
- `--gz-text-inverse`: #FFF5F7
- `--gz-outline`: #5B2E3C
- `--gz-outline-soft`: #8E5A68
- `--gz-primary`: #B2456A
- `--gz-primary-wall`: #8A3150
- `--gz-primary-text`: #FFF5F7
- `--gz-secondary`: #F4C3CF
- `--gz-secondary-wall`: #D69AAA
- `--gz-secondary-text`: #3D1F28
- `--gz-success`: #4E7A43
- `--gz-success-wall`: #385A30
- `--gz-success-text`: #F7FFF2
- `--gz-success-bright`: #8CC27A
- `--gz-reward`: #EFB94B
- `--gz-reward-wall`: #C28E2E
- `--gz-reward-text`: #3D1F28
- `--gz-danger`: #9A2F2F
- `--gz-danger-wall`: #722020
- `--gz-danger-text`: #FFF5F2
- `--gz-info`: #5E6C8A
- `--gz-info-text`: #F6F8FF
- `--gz-accent`: #CFE6D2
- `--gz-accent-text`: #3D1F28
- `--gz-tint-success`: #EAF4E4
- `--gz-tint-info`: #E7EAF3
- `--gz-tint-danger`: #F8DEDB
- `--gz-ring`: #B2456A
- `--gz-overlay`: rgb(61 31 40 / 0.55)
- `--gz-contact`: rgb(61 31 40 / 0.36)
- `--gz-tooltip`: #5B2E3C
- `--gz-tooltip-text`: #F8E4E4
- `--gz-icon-primary`: #F2C2CF
- `--gz-icon-secondary`: #F5D79A
- `--gz-icon-accent`: #F3B7C3
- `--gz-icon-soft`: #CFE6D2

### River (`river`, light)

Morning river and sky: clear blues with sandy banks.

- `--gz-page`: #E2EEF2
- `--gz-page-sky`: #BFE0EE
- `--gz-surface`: #F7FBFC
- `--gz-surface-top`: #FFFFFF
- `--gz-surface-bottom`: #E9F2F5
- `--gz-surface-wall`: #9CB8C4
- `--gz-surface-sunken`: #D3E3EA
- `--gz-text`: #1C2C36
- `--gz-text-muted`: #435866
- `--gz-text-inverse`: #F5FBFF
- `--gz-outline`: #2B4150
- `--gz-outline-soft`: #5A7586
- `--gz-primary`: #2D6A92
- `--gz-primary-wall`: #1F4E6D
- `--gz-primary-text`: #F5FBFF
- `--gz-secondary`: #EAD9AE
- `--gz-secondary-wall`: #C6B07C
- `--gz-secondary-text`: #1C2C36
- `--gz-success`: #2F6B55
- `--gz-success-wall`: #204D3D
- `--gz-success-text`: #F2FFFA
- `--gz-success-bright`: #6CC2A0
- `--gz-reward`: #E9B54A
- `--gz-reward-wall`: #BD8B2E
- `--gz-reward-text`: #1C2C36
- `--gz-danger`: #A33D33
- `--gz-danger-wall`: #7A2A23
- `--gz-danger-text`: #FFF6F4
- `--gz-info`: #5A6F86
- `--gz-info-text`: #F5F9FF
- `--gz-accent`: #C6E6D9
- `--gz-accent-text`: #1C2C36
- `--gz-tint-success`: #E1F2EA
- `--gz-tint-info`: #E2EAF2
- `--gz-tint-danger`: #F6E0DC
- `--gz-ring`: #2D6A92
- `--gz-overlay`: rgb(28 44 54 / 0.55)
- `--gz-contact`: rgb(28 44 54 / 0.34)
- `--gz-tooltip`: #2B4150
- `--gz-tooltip-text`: #E2EEF2
- `--gz-icon-primary`: #BCD7EA
- `--gz-icon-secondary`: #EEDCB0
- `--gz-icon-accent`: #F2C8C0
- `--gz-icon-soft`: #C6E6D9

### Lantern (`lantern`, dark)

Dark. An evening lit by an oil lamp: deep indigo, warm amber.

- `--gz-page`: #1B1828
- `--gz-page-sky`: #272247
- `--gz-surface`: #2C2740
- `--gz-surface-top`: #363050
- `--gz-surface-bottom`: #262236
- `--gz-surface-wall`: #151222
- `--gz-surface-sunken`: #1F1B2E
- `--gz-text`: #F3E7C9
- `--gz-text-muted`: #C5B79A
- `--gz-text-inverse`: #1B1828
- `--gz-outline`: #0C0A14
- `--gz-outline-soft`: #4A4266
- `--gz-primary`: #E9A23B
- `--gz-primary-wall`: #A86C1E
- `--gz-primary-text`: #24160A
- `--gz-secondary`: #4A4266
- `--gz-secondary-wall`: #2F2946
- `--gz-secondary-text`: #F3E7C9
- `--gz-success`: #79B85A
- `--gz-success-wall`: #4D7E36
- `--gz-success-text`: #14200C
- `--gz-success-bright`: #9BD27A
- `--gz-reward`: #F2C25A
- `--gz-reward-wall`: #B48A2E
- `--gz-reward-text`: #24160A
- `--gz-danger`: #E07A62
- `--gz-danger-wall`: #A14A36
- `--gz-danger-text`: #24100A
- `--gz-info`: #8FA6C9
- `--gz-info-text`: #141A26
- `--gz-accent`: #3D5470
- `--gz-accent-text`: #F3E7C9
- `--gz-tint-success`: #2F3B2E
- `--gz-tint-info`: #2B3142
- `--gz-tint-danger`: #3E2A2E
- `--gz-ring`: #F2C25A
- `--gz-overlay`: rgb(8 6 14 / 0.7)
- `--gz-contact`: rgb(0 0 0 / 0.5)
- `--gz-tooltip`: #F3E7C9
- `--gz-tooltip-text`: #1B1828
- `--gz-icon-primary`: #6F5634
- `--gz-icon-secondary`: #64583A
- `--gz-icon-accent`: #6E4540
- `--gz-icon-soft`: #3D5470

Docs: https://www.goozz.io/docs/palettes/
