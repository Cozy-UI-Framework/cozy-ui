var e=`/* Goozz UI tokens. GENERATED from src/tokens/tokens.json by scripts/build-tokens.mjs. Do not edit. */

:root {
  --gz-radius-sm: 8px;
  --gz-radius-md: 12px; /* buttons, inputs */
  --gz-radius-lg: 16px; /* cards, toasts */
  --gz-radius-xl: 22px; /* dialogs */
  --gz-radius-full: 999px; /* switches, avatars, progress */
  --gz-border-thin: 2px; /* badges, small chips, in-game HUD */
  --gz-border-thick: 3px; /* buttons, inputs, cards */
  --gz-border-frame: 5px; /* dialog frame */
  --gz-depth-lift: 7px; /* height of a raised block: its solid side wall */
  --gz-depth-lift-hover: 9px;
  --gz-depth-lift-sm: 5px;
  --gz-depth-press: 1px; /* what is left of the wall while pressed */
  --gz-shadow-rim: inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px rgb(255 255 255 / 0.24); /* sculpted rim light and soft top dome highlight */
  --gz-shadow-bevel: inset 0 -4px 0 rgb(0 0 0 / 0.18), inset 0 -10px 12px -8px rgb(0 0 0 / 0.14); /* sculpted lower lip curvature */
  --gz-shadow-well: inset 0 3px 0 rgb(0 0 0 / 0.16), inset 0 8px 14px -4px rgb(0 0 0 / 0.15), inset 0 -1px 0 rgb(255 255 255 / 0.28); /* carved sunken wells: inputs, tracks, slots */
  --gz-shadow-plastic: linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%, rgb(255 255 255 / 0.02) 56%, rgb(0 0 0 / 0.11) 100%); /* satin soft-plastic dome overlay, layered over the face colour */
  --gz-shadow-specular: linear-gradient(90deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.36) 72%, transparent 100%); /* soft tapered specular glint, top left */
  --gz-space-1: 4px;
  --gz-space-2: 8px;
  --gz-space-3: 12px;
  --gz-space-4: 16px;
  --gz-space-5: 20px;
  --gz-space-6: 24px;
  --gz-space-8: 32px;
  --gz-space-10: 40px;
  --gz-space-12: 48px;
  --gz-size-touch: 44px; /* minimum touch target */
  --gz-size-control-sm: 36px;
  --gz-size-control-md: 48px;
  --gz-size-control-lg: 56px;
  --gz-font-family: "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif; /* Goozz Sans Text (SIL OFL 1.1): the default face (Plastic, Liquid Glass); Latin, Latin Extended-A and full Vietnamese. Goozz Paper under data-material=paper or data-font=paper */
  --gz-font-family-display: "Goozz Sans Display", "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif; /* large headings, 24px and up: Goozz Sans Display (Goozz Paper under the Paper material) */
  --gz-font-family-paper: "Goozz Paper", ui-rounded, system-ui, sans-serif; /* Goozz Paper (SIL OFL 1.1): the hand-drawn rounded face of the Paper material */
  --gz-font-weight-regular: 400;
  --gz-font-weight-thin: 200; /* display only, 24px and up */
  --gz-font-weight-strong: 700; /* numeric readouts and small labels that must stay legible when small */
  --gz-font-weight-heavy: 800; /* economy numbers and game labels */
  --gz-font-size-xs: 12px; /* absolute minimum */
  --gz-font-size-sm: 14px; /* minimum for body copy */
  --gz-font-size-md: 16px;
  --gz-font-size-lg: 20px;
  --gz-font-size-xl: 24px;
  --gz-font-size-2xl: 32px;
  --gz-font-size-3xl: 44px;
  --gz-font-line-height: 1.45; /* roomy line height for stacked diacritics and multilingual labels */
  --gz-font-line-height-heading: 1.3; /* card, dialog, accordion and table titles */
  --gz-font-line-height-tight: 1.2; /* single-line control labels */
  --gz-motion-instant: 80ms;
  --gz-motion-fast: 140ms; /* hover, press */
  --gz-motion-base: 220ms; /* toggles, tabs, tooltips */
  --gz-motion-slow: 360ms; /* dialogs, toasts, progress */
  --gz-motion-ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --gz-motion-ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1); /* toy-like overshoot; USS: ease-out-back */
  --gz-motion-ease-spring: cubic-bezier(0.5, 1.8, 0.4, 0.8); /* stronger overshoot for pops */
  --gz-feedback-hover-brightness: 1.06; /* filter brightness of a hovered block */
  --gz-feedback-hover-saturate: 1.08; /* filter saturation of a hovered plastic block */
  --gz-feedback-hover-rise: 2px; /* how far a hovered block lifts off its wall */
  --gz-feedback-press-brightness: 0.95; /* filter brightness while pressed */
  --gz-feedback-press-squash-x: 1.02; /* soft plastic squashes sideways while pressed */
  --gz-feedback-press-squash-y: 0.97;
  --gz-feedback-pending-saturate: 0.92;
  --gz-feedback-pending-drop: 2px; /* how far a pending block sinks while working */
  --gz-glass-fill-alpha: 0.2; /* clear controls: white veil over the backdrop */
  --gz-glass-fill-alpha-dark: 0.28; /* dark palettes dim with ink instead (Apple: dimming layer) */
  --gz-glass-fill-hover-alpha: 0.3;
  --gz-glass-fill-hover-alpha-dark: 0.1;
  --gz-glass-tint: 82%; /* colour kept on prominent glass: primary, success, danger */
  --gz-glass-tint-soft: 62%; /* colour kept on reward, secondary and badge glass */
  --gz-glass-tint-info: 92%; /* the info hue needs more colour to keep AA */
  --gz-glass-board: 72%; /* surface colour kept on regular glass: dialog, sheet, popover, menu, toast, card, alert, table, calendar */
  --gz-glass-deepen: 70%; /* share of the face kept before the rest is mixed toward --gz-text, so light text stays AA */
  --gz-glass-track: 45%; /* surface-sunken kept in segmented-control and tab trays */
  --gz-glass-sheen-alpha: 0.32; /* top stop of the glass sheen */
  --gz-glass-sheen-fade: 55%; /* where the sheen has faded out */
  --gz-glass-hover-brightness: 1.06;
  --gz-glass-hover-saturate: 1.1;
  --gz-glass-press-scale: 1.06; /* glass swells like a drop instead of sinking */
  --gz-glass-press-brightness: 1.12;
  --gz-glass-press-saturate: 1.2;
  --gz-glass-board-radius-extra: 6px; /* added to --gz-radius-lg on glass cards */
  --gz-paper-cta-contrast: 6; /* label on a pencilled CTA: WCAG ratio the painter solves for (AA is 4.5, specks lighten the face) */
  --gz-paper-label-floor: 5; /* 3D: no texel under a label gets worse than this ratio */
  --radius: var(--gz-radius-md);
}

/* default palette: village */
:root {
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

/* follow the system dark setting unless a palette or a named/light theme pack is set */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]):not([data-palette]),
  :root[data-theme="goozz"]:not([data-palette]) {
    color-scheme: dark;
    --gz-page: #1B1828;
    --gz-page-sky: #272247;
    --gz-surface: #2C2740;
    --gz-surface-top: #363050;
    --gz-surface-bottom: #262236;
    --gz-surface-wall: #151222;
    --gz-surface-sunken: #1F1B2E;
    --gz-text: #F3E7C9;
    --gz-text-muted: #C5B79A;
    --gz-text-inverse: #1B1828;
    --gz-outline: #0C0A14;
    --gz-outline-soft: #4A4266;
    --gz-primary: #E9A23B;
    --gz-primary-wall: #A86C1E;
    --gz-primary-text: #24160A;
    --gz-secondary: #4A4266;
    --gz-secondary-wall: #2F2946;
    --gz-secondary-text: #F3E7C9;
    --gz-success: #79B85A;
    --gz-success-wall: #4D7E36;
    --gz-success-text: #14200C;
    --gz-success-bright: #9BD27A;
    --gz-reward: #F2C25A;
    --gz-reward-wall: #B48A2E;
    --gz-reward-text: #24160A;
    --gz-danger: #E07A62;
    --gz-danger-wall: #A14A36;
    --gz-danger-text: #24100A;
    --gz-info: #8FA6C9;
    --gz-info-text: #141A26;
    --gz-accent: #3D5470;
    --gz-accent-text: #F3E7C9;
    --gz-tint-success: #2F3B2E;
    --gz-tint-info: #2B3142;
    --gz-tint-danger: #3E2A2E;
    --gz-ring: #F2C25A;
    --gz-overlay: rgb(8 6 14 / 0.7);
    --gz-contact: rgb(0 0 0 / 0.5);
    --gz-tooltip: #F3E7C9;
    --gz-tooltip-text: #1B1828;
    --gz-icon-primary: #6F5634;
    --gz-icon-secondary: #64583A;
    --gz-icon-accent: #6E4540;
    --gz-icon-soft: #3D5470;
  }
}
:root[data-theme="dark"]:not([data-palette]) {
  color-scheme: dark;
  --gz-page: #1B1828;
  --gz-page-sky: #272247;
  --gz-surface: #2C2740;
  --gz-surface-top: #363050;
  --gz-surface-bottom: #262236;
  --gz-surface-wall: #151222;
  --gz-surface-sunken: #1F1B2E;
  --gz-text: #F3E7C9;
  --gz-text-muted: #C5B79A;
  --gz-text-inverse: #1B1828;
  --gz-outline: #0C0A14;
  --gz-outline-soft: #4A4266;
  --gz-primary: #E9A23B;
  --gz-primary-wall: #A86C1E;
  --gz-primary-text: #24160A;
  --gz-secondary: #4A4266;
  --gz-secondary-wall: #2F2946;
  --gz-secondary-text: #F3E7C9;
  --gz-success: #79B85A;
  --gz-success-wall: #4D7E36;
  --gz-success-text: #14200C;
  --gz-success-bright: #9BD27A;
  --gz-reward: #F2C25A;
  --gz-reward-wall: #B48A2E;
  --gz-reward-text: #24160A;
  --gz-danger: #E07A62;
  --gz-danger-wall: #A14A36;
  --gz-danger-text: #24100A;
  --gz-info: #8FA6C9;
  --gz-info-text: #141A26;
  --gz-accent: #3D5470;
  --gz-accent-text: #F3E7C9;
  --gz-tint-success: #2F3B2E;
  --gz-tint-info: #2B3142;
  --gz-tint-danger: #3E2A2E;
  --gz-ring: #F2C25A;
  --gz-overlay: rgb(8 6 14 / 0.7);
  --gz-contact: rgb(0 0 0 / 0.5);
  --gz-tooltip: #F3E7C9;
  --gz-tooltip-text: #1B1828;
  --gz-icon-primary: #6F5634;
  --gz-icon-secondary: #64583A;
  --gz-icon-accent: #6E4540;
  --gz-icon-soft: #3D5470;
}

[data-palette="village"] {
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

[data-palette="meadow"] {
  color-scheme: light;
  --gz-page: #E9F0D2;
  --gz-page-sky: #CFE8D8;
  --gz-surface: #F8FBEC;
  --gz-surface-top: #FDFFF5;
  --gz-surface-bottom: #EDF3D8;
  --gz-surface-wall: #A9B97A;
  --gz-surface-sunken: #D9E4B8;
  --gz-text: #26301A;
  --gz-text-muted: #4D5A36;
  --gz-text-inverse: #FBFFF0;
  --gz-outline: #3B4724;
  --gz-outline-soft: #6B7A45;
  --gz-primary: #3F6E2A;
  --gz-primary-wall: #2D521D;
  --gz-primary-text: #FBFFF0;
  --gz-secondary: #D6E59A;
  --gz-secondary-wall: #AFC26A;
  --gz-secondary-text: #26301A;
  --gz-success: #2F6B4F;
  --gz-success-wall: #1F4D38;
  --gz-success-text: #F2FFF7;
  --gz-success-bright: #6FBF8E;
  --gz-reward: #E8C547;
  --gz-reward-wall: #BC9B2C;
  --gz-reward-text: #26301A;
  --gz-danger: #A0412E;
  --gz-danger-wall: #782D20;
  --gz-danger-text: #FFF6EE;
  --gz-info: #4F6E7E;
  --gz-info-text: #F4FBFF;
  --gz-accent: #CFE8D8;
  --gz-accent-text: #26301A;
  --gz-tint-success: #E2F2E6;
  --gz-tint-info: #E1EBEF;
  --gz-tint-danger: #F6E1D9;
  --gz-ring: #3F6E2A;
  --gz-overlay: rgb(38 48 26 / 0.55);
  --gz-contact: rgb(38 48 26 / 0.36);
  --gz-tooltip: #3B4724;
  --gz-tooltip-text: #E9F0D2;
  --gz-icon-primary: #CFE3B4;
  --gz-icon-secondary: #E6EDB2;
  --gz-icon-accent: #F2C7B6;
  --gz-icon-soft: #CFE8D8;
}

[data-palette="lotus"] {
  color-scheme: light;
  --gz-page: #F8E4E4;
  --gz-page-sky: #F3D3DA;
  --gz-surface: #FFF6F3;
  --gz-surface-top: #FFFBF9;
  --gz-surface-bottom: #F9E8E3;
  --gz-surface-wall: #D9A6A9;
  --gz-surface-sunken: #F0D2CF;
  --gz-text: #3D1F28;
  --gz-text-muted: #6E4352;
  --gz-text-inverse: #FFF5F7;
  --gz-outline: #5B2E3C;
  --gz-outline-soft: #8E5A68;
  --gz-primary: #B2456A;
  --gz-primary-wall: #8A3150;
  --gz-primary-text: #FFF5F7;
  --gz-secondary: #F4C3CF;
  --gz-secondary-wall: #D69AAA;
  --gz-secondary-text: #3D1F28;
  --gz-success: #4E7A43;
  --gz-success-wall: #385A30;
  --gz-success-text: #F7FFF2;
  --gz-success-bright: #8CC27A;
  --gz-reward: #EFB94B;
  --gz-reward-wall: #C28E2E;
  --gz-reward-text: #3D1F28;
  --gz-danger: #9A2F2F;
  --gz-danger-wall: #722020;
  --gz-danger-text: #FFF5F2;
  --gz-info: #5E6C8A;
  --gz-info-text: #F6F8FF;
  --gz-accent: #CFE6D2;
  --gz-accent-text: #3D1F28;
  --gz-tint-success: #EAF4E4;
  --gz-tint-info: #E7EAF3;
  --gz-tint-danger: #F8DEDB;
  --gz-ring: #B2456A;
  --gz-overlay: rgb(61 31 40 / 0.55);
  --gz-contact: rgb(61 31 40 / 0.36);
  --gz-tooltip: #5B2E3C;
  --gz-tooltip-text: #F8E4E4;
  --gz-icon-primary: #F2C2CF;
  --gz-icon-secondary: #F5D79A;
  --gz-icon-accent: #F3B7C3;
  --gz-icon-soft: #CFE6D2;
}

[data-palette="river"] {
  color-scheme: light;
  --gz-page: #E2EEF2;
  --gz-page-sky: #BFE0EE;
  --gz-surface: #F7FBFC;
  --gz-surface-top: #FFFFFF;
  --gz-surface-bottom: #E9F2F5;
  --gz-surface-wall: #9CB8C4;
  --gz-surface-sunken: #D3E3EA;
  --gz-text: #1C2C36;
  --gz-text-muted: #435866;
  --gz-text-inverse: #F5FBFF;
  --gz-outline: #2B4150;
  --gz-outline-soft: #5A7586;
  --gz-primary: #2D6A92;
  --gz-primary-wall: #1F4E6D;
  --gz-primary-text: #F5FBFF;
  --gz-secondary: #EAD9AE;
  --gz-secondary-wall: #C6B07C;
  --gz-secondary-text: #1C2C36;
  --gz-success: #2F6B55;
  --gz-success-wall: #204D3D;
  --gz-success-text: #F2FFFA;
  --gz-success-bright: #6CC2A0;
  --gz-reward: #E9B54A;
  --gz-reward-wall: #BD8B2E;
  --gz-reward-text: #1C2C36;
  --gz-danger: #A33D33;
  --gz-danger-wall: #7A2A23;
  --gz-danger-text: #FFF6F4;
  --gz-info: #5A6F86;
  --gz-info-text: #F5F9FF;
  --gz-accent: #C6E6D9;
  --gz-accent-text: #1C2C36;
  --gz-tint-success: #E1F2EA;
  --gz-tint-info: #E2EAF2;
  --gz-tint-danger: #F6E0DC;
  --gz-ring: #2D6A92;
  --gz-overlay: rgb(28 44 54 / 0.55);
  --gz-contact: rgb(28 44 54 / 0.34);
  --gz-tooltip: #2B4150;
  --gz-tooltip-text: #E2EEF2;
  --gz-icon-primary: #BCD7EA;
  --gz-icon-secondary: #EEDCB0;
  --gz-icon-accent: #F2C8C0;
  --gz-icon-soft: #C6E6D9;
}

[data-palette="lantern"] {
  color-scheme: dark;
  --gz-page: #1B1828;
  --gz-page-sky: #272247;
  --gz-surface: #2C2740;
  --gz-surface-top: #363050;
  --gz-surface-bottom: #262236;
  --gz-surface-wall: #151222;
  --gz-surface-sunken: #1F1B2E;
  --gz-text: #F3E7C9;
  --gz-text-muted: #C5B79A;
  --gz-text-inverse: #1B1828;
  --gz-outline: #0C0A14;
  --gz-outline-soft: #4A4266;
  --gz-primary: #E9A23B;
  --gz-primary-wall: #A86C1E;
  --gz-primary-text: #24160A;
  --gz-secondary: #4A4266;
  --gz-secondary-wall: #2F2946;
  --gz-secondary-text: #F3E7C9;
  --gz-success: #79B85A;
  --gz-success-wall: #4D7E36;
  --gz-success-text: #14200C;
  --gz-success-bright: #9BD27A;
  --gz-reward: #F2C25A;
  --gz-reward-wall: #B48A2E;
  --gz-reward-text: #24160A;
  --gz-danger: #E07A62;
  --gz-danger-wall: #A14A36;
  --gz-danger-text: #24100A;
  --gz-info: #8FA6C9;
  --gz-info-text: #141A26;
  --gz-accent: #3D5470;
  --gz-accent-text: #F3E7C9;
  --gz-tint-success: #2F3B2E;
  --gz-tint-info: #2B3142;
  --gz-tint-danger: #3E2A2E;
  --gz-ring: #F2C25A;
  --gz-overlay: rgb(8 6 14 / 0.7);
  --gz-contact: rgb(0 0 0 / 0.5);
  --gz-tooltip: #F3E7C9;
  --gz-tooltip-text: #1B1828;
  --gz-icon-primary: #6F5634;
  --gz-icon-secondary: #64583A;
  --gz-icon-accent: #6E4540;
  --gz-icon-soft: #3D5470;
}

[data-material="plastic"]:not([data-theme]), [data-material="plastic"][data-theme="goozz"] {
  --gz-shadow-plastic: linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%, rgb(255 255 255 / 0.02) 56%, rgb(0 0 0 / 0.11) 100%);
  --gz-shadow-rim: inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px rgb(255 255 255 / 0.24);
  --gz-shadow-bevel: inset 0 -4px 0 rgb(0 0 0 / 0.18), inset 0 -10px 12px -8px rgb(0 0 0 / 0.14);
  --gz-shadow-specular: linear-gradient(90deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.36) 72%, transparent 100%);
}

/* typeface per material (after :root, so it wins there; a data-font choice comes later and wins over it) */
[data-material="paper"] {
  --gz-font-family: var(--gz-font-family-paper);
  --gz-font-family-display: var(--gz-font-family-paper);
}
:where([data-material="paper"] :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) {
  --gz-font-family: "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif;
  --gz-font-family-display: "Goozz Sans Display", "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif;
}
/* data-font: a typeface chosen over the material's */
[data-font="sans"], [data-font="sans"] [data-material]:not([data-font]) {
  --gz-font-family: "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif;
  --gz-font-family-display: "Goozz Sans Display", "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif;
}
[data-font="paper"], [data-font="paper"] [data-material]:not([data-font]) {
  --gz-font-family: var(--gz-font-family-paper);
  --gz-font-family-display: var(--gz-font-family-paper);
}
[data-font="sans"] [data-font="paper"], [data-font="sans"] [data-font="paper"] [data-material]:not([data-font]) {
  --gz-font-family: var(--gz-font-family-paper);
  --gz-font-family-display: var(--gz-font-family-paper);
}
[data-font="paper"] [data-font="sans"], [data-font="paper"] [data-font="sans"] [data-material]:not([data-font]) {
  --gz-font-family: "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif;
  --gz-font-family-display: "Goozz Sans Display", "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif;
}
@layer base {
  :where([data-material], [data-font]) { font-family: var(--gz-font-family); }
}

:root, [data-palette], [data-theme] {
  --background: var(--gz-page);
  --foreground: var(--gz-text);
  --card: var(--gz-surface);
  --card-foreground: var(--gz-text);
  --popover: var(--gz-surface);
  --popover-foreground: var(--gz-text);
  --primary: var(--gz-primary);
  --primary-foreground: var(--gz-primary-text);
  --secondary: var(--gz-secondary);
  --secondary-foreground: var(--gz-secondary-text);
  --muted: var(--gz-surface-sunken);
  --muted-foreground: var(--gz-text-muted);
  --accent: var(--gz-accent);
  --accent-foreground: var(--gz-accent-text);
  --destructive: var(--gz-danger);
  --border: var(--gz-outline);
  --input: var(--gz-outline);
  --ring: var(--gz-ring);
}

/* ==========================================================================
   Goozz UI — component skins and motion.
   Plain class names (gz-button, gz-button--primary, …) on purpose: each block
   maps one-to-one to a Unity USS class, and the file works with or without
   Tailwind. Every colour is a palette role (--gz-primary, --gz-surface, …).

   The Goozz 3D block = plastic face (gradient over the face colour) + rim light
   + darker lower lip + solid side wall (hard shadow, wall colour) wrapped by
   the outline + soft contact shadow. Pressing sinks the block into its wall.
   [data-force="hover|active|focus"] pins a state for documentation.
   ========================================================================== */

@layer components {
  /* Scrollbars: thin and out of the way, as on macOS. Chrome, Edge and Firefox use the standard properties;
     Safari, which lacks scrollbar-color, gets the WebKit pseudo-elements. The thumb shows while the pointer is over
     the scroller or focus is inside it. :where() keeps this at zero specificity, so any app rule wins. */
  @supports (scrollbar-color: auto) {
    :where(*) { scrollbar-width: thin; scrollbar-color: transparent transparent; }
    :where(*:hover, *:focus-within) { scrollbar-color: color-mix(in srgb, var(--gz-text) 32%, transparent) transparent; }
  }
  @supports not (scrollbar-color: auto) {
    :where(*)::-webkit-scrollbar { width: 8px; height: 8px; background: transparent; }
    :where(*)::-webkit-scrollbar-thumb { border: 2px solid transparent; border-radius: 8px; background: transparent; background-clip: padding-box; }
    :where(*:hover, *:focus-within)::-webkit-scrollbar-thumb { background-color: color-mix(in srgb, var(--gz-text) 32%, transparent); }
    :where(*)::-webkit-scrollbar-corner { background: transparent; }
  }

  /* ---------- Baseline: lets the kit work without Tailwind's preflight.
     Zero-specificity :where() so any app style wins. ---------- */
  :where([class*="gz-"]), :where([class*="gz-"])::before, :where([class*="gz-"])::after { box-sizing: border-box; }
  :where(.gz-card__title, .gz-dialog__title, .gz-accordion__trigger, .gz-alert__title, .gz-table__head) { font-weight: var(--gz-font-weight-regular); }
  :where(.gz-card, .gz-dialog, .gz-sheet, .gz-popover, .gz-menu, .gz-toast, .gz-tooltip, .gz-dt) { font-family: var(--gz-font-family); line-height: var(--gz-font-line-height); }
  :where(.gz-badge) { align-self: center; }

  /* ---------- Button ---------- */
  .gz-button {
    --face: var(--gz-surface);
    --wall: var(--gz-surface-wall);
    --fg: var(--gz-text);
    --glow: transparent;
    --lift: var(--gz-depth-lift);
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--gz-space-2);
    min-height: var(--gz-size-control-md);
    min-width: var(--gz-size-touch);
    margin-bottom: calc(var(--gz-depth-lift) + 4px); /* keeps the wall and contact shadow inside the layout */
    padding: 0 var(--gz-space-5);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), var(--face);
    color: var(--fg);
    font: inherit;
    font-size: var(--gz-font-size-md);
    line-height: var(--gz-font-line-height-tight);
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    box-shadow:
      var(--gz-shadow-rim), var(--gz-shadow-bevel),
      0 var(--lift) 0 var(--wall),
      0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--lift) + 9px) 18px -6px var(--gz-contact),
      0 calc(var(--lift) + 4px) 10px -4px color-mix(in srgb, var(--glow) 28%, transparent);
    translate: 0 0;
    scale: 1;
    transition:
      translate var(--gz-motion-fast) var(--gz-motion-ease-bounce),
      scale var(--gz-motion-fast) var(--gz-motion-ease-bounce),
      box-shadow var(--gz-motion-fast) var(--gz-motion-ease-out),
      filter var(--gz-motion-fast) ease-out;
  }
  .gz-button::before { /* specular glint: sculpted satin plastic, tapered smoothly */
    content: "";
    position: absolute;
    z-index: -1;
    top: 4px;
    left: 10px;
    width: min(38%, 38px);
    height: 4px;
    border-radius: 99px;
    background: var(--gz-shadow-specular);
    pointer-events: none;
  }
  .gz-button svg { width: 1.15em; height: 1.15em; flex-shrink: 0; }
  .gz-button:hover:not(:disabled),
  .gz-button[data-force="hover"] {
    --lift: var(--gz-depth-lift-hover);
    translate: 0 calc(var(--gz-feedback-hover-rise) * -1);
    filter: brightness(var(--gz-feedback-hover-brightness)) saturate(var(--gz-feedback-hover-saturate));
    box-shadow:
      var(--gz-shadow-rim), var(--gz-shadow-bevel),
      0 var(--lift) 0 var(--wall),
      0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--lift) + 12px) 22px -6px var(--gz-contact),
      0 calc(var(--lift) + 10px) 24px -8px color-mix(in srgb, var(--glow) 52%, transparent);
  }
  .gz-button:active:not(:disabled),
  .gz-button[data-force="active"] {
    --lift: var(--gz-depth-press);
    translate: 0 calc(var(--gz-depth-lift) - var(--gz-depth-press));
    scale: var(--gz-feedback-press-squash-x) var(--gz-feedback-press-squash-y); /* a little squash, like pressing soft plastic */
    filter: brightness(var(--gz-feedback-press-brightness));
    transition-duration: var(--gz-motion-instant);
    box-shadow:
      var(--gz-shadow-well),
      0 1px 0 var(--wall),
      0 0 0 var(--gz-border-thick) var(--gz-outline),
      0 3px 4px -2px var(--gz-contact);
  }
  .gz-button[data-force="focus"] { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  /* disabled: the same shape, switched off. It sinks toward the surface it sits on: the face is mostly the sunken surface with a
     trace of its variant, the text is muted, the glow and the wall's contrast are gone. Quieter than any enabled neighbour on a
     light or a dark palette (dimming the variant face alone left a bright reward face on Lantern louder than an enabled outline). */
  .gz-button:disabled:not([data-loading="true"]):not([data-pending="true"]),
  .gz-button[aria-disabled="true"]:not([data-loading="true"]):not([data-pending="true"]) {
    --glow: transparent;
    --lift: var(--gz-depth-lift-sm);
    border-color: color-mix(in srgb, var(--gz-outline) 40%, var(--gz-surface-sunken));
    background: color-mix(in srgb, var(--face) 16%, var(--gz-surface-sunken));
    color: var(--gz-text-muted);
    filter: saturate(0.5);
    text-shadow: none;
    cursor: not-allowed;
    box-shadow: 0 var(--lift) 0 color-mix(in srgb, var(--gz-outline) 30%, var(--gz-surface-sunken));
  }
  .gz-button:disabled:not([data-loading="true"]):not([data-pending="true"])::before { display: none; }
  .gz-button[data-loading="true"],
  .gz-button[data-pending="true"] {
    --lift: calc(var(--gz-depth-lift) - var(--gz-feedback-pending-drop));
    translate: 0 var(--gz-feedback-pending-drop);
    cursor: progress;
    filter: saturate(var(--gz-feedback-pending-saturate));
  }
  .gz-button[data-error="true"] {
    border-color: var(--gz-danger);
    box-shadow:
      var(--gz-shadow-rim), var(--gz-shadow-bevel),
      0 var(--lift) 0 var(--gz-danger-wall),
      0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-danger),
      0 0 0 3px color-mix(in srgb, var(--gz-danger) 28%, transparent);
    animation: gz-shake 360ms var(--gz-motion-ease-out) 1;
  }

  .gz-button--primary { --face: var(--gz-primary); --wall: var(--gz-primary-wall); --fg: var(--gz-primary-text); --glow: var(--gz-primary); text-shadow: 0 1px 0 var(--gz-primary-wall); }
  .gz-button--secondary { --face: var(--gz-secondary); --wall: var(--gz-secondary-wall); --fg: var(--gz-secondary-text); }
  .gz-button--success { --face: var(--gz-success); --wall: var(--gz-success-wall); --fg: var(--gz-success-text); --glow: var(--gz-success-bright); text-shadow: 0 1px 0 var(--gz-success-wall); }
  .gz-button--reward { --face: var(--gz-reward); --wall: var(--gz-reward-wall); --fg: var(--gz-reward-text); --glow: var(--gz-reward); }
  .gz-button--destructive { --face: var(--gz-danger); --wall: var(--gz-danger-wall); --fg: var(--gz-danger-text); --glow: var(--gz-danger); text-shadow: 0 1px 0 var(--gz-danger-wall); }
  .gz-button--outline { --face: var(--gz-surface); --wall: var(--gz-surface-wall); }
  .gz-button--ghost { /* a painted label until touched */
    --face: transparent;
    border-color: transparent;
    background: transparent;
    box-shadow: none;
    margin-bottom: 0;
  }
  .gz-button--ghost::before { display: none; }
  .gz-button--ghost:hover:not(:disabled),
  .gz-button--ghost[data-force="hover"] { background: color-mix(in srgb, var(--gz-secondary) 45%, transparent); translate: 0 0; box-shadow: none; }
  .gz-button--ghost:active:not(:disabled),
  .gz-button--ghost[data-force="active"] { background: color-mix(in srgb, var(--gz-secondary) 75%, transparent); translate: 0 1px; scale: 1; box-shadow: var(--gz-shadow-well); }
  .gz-button--ghost:disabled,
  .gz-button.gz-button--ghost[aria-disabled="true"],
  .gz-button.gz-button--ghost:disabled:not([data-loading="true"]):not([data-pending="true"]) { background: transparent; border-color: transparent; box-shadow: none; filter: none; }

  .gz-button--sm { --lift: var(--gz-depth-lift-sm); min-height: var(--gz-size-control-sm); margin-bottom: calc(var(--gz-depth-lift-sm) + 3px); padding: 0 var(--gz-space-3); font-size: var(--gz-font-size-sm); border-radius: var(--gz-radius-sm); }
  .gz-button--sm:hover:not(:disabled) { --lift: calc(var(--gz-depth-lift-sm) + 2px); }
  .gz-button--sm::before { top: 3px; left: 6px; height: 3px; }
  .gz-button--lg { min-height: var(--gz-size-control-lg); padding: 0 var(--gz-space-6); font-size: var(--gz-font-size-lg); border-radius: var(--gz-radius-lg); }
  .gz-button--icon { width: var(--gz-size-control-md); padding: 0; }
  .gz-button--icon::before { width: 30%; left: 7px; }
  .gz-button--icon.gz-button--sm { width: var(--gz-size-touch); min-height: var(--gz-size-touch); }

  /* ---------- Spinner ---------- */
  .gz-spinner { display: inline-block; flex-shrink: 0; width: 1.1em; height: 1.1em; border: 3px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: gz-spin 0.8s linear infinite; }

  /* ---------- Input / Textarea ---------- */
  .gz-input {
    display: block;
    width: 100%;
    min-height: var(--gz-size-control-md);
    padding: var(--gz-space-2) var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-md);
    background: linear-gradient(180deg, var(--gz-surface-sunken) 0, var(--gz-surface) 14px);
    color: var(--gz-text);
    font: inherit;
    font-size: var(--gz-font-size-md);
    line-height: var(--gz-font-line-height);
    box-shadow: var(--gz-shadow-well), 0 2px 0 color-mix(in srgb, var(--gz-surface-top) 70%, transparent);
    transition: box-shadow var(--gz-motion-fast) var(--gz-motion-ease-out), background var(--gz-motion-fast) ease-out;
  }
  .gz-input::placeholder { color: color-mix(in srgb, var(--gz-text-muted) 82%, var(--gz-surface)); }
  .gz-input:hover:not(:disabled) { background: linear-gradient(180deg, var(--gz-surface-sunken) 0, var(--gz-surface-top) 14px); }
  /* focus: no outer ring; the well brightens and its rim takes the text colour */
  .gz-input:focus,
  .gz-input:focus-visible,
  .gz-input[data-force="focus"] {
    outline: none;
    border-color: var(--gz-text);
    background: var(--gz-surface-top);
    box-shadow: var(--gz-shadow-well);
    caret-color: var(--gz-text);
  }
  .gz-input::selection { background: color-mix(in srgb, var(--gz-reward) 45%, transparent); }
  .gz-input[aria-invalid="true"] {
    border-color: var(--gz-danger);
    box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 25%, transparent);
    animation: gz-shake 360ms var(--gz-motion-ease-out) 1;
  }
  .gz-input:disabled {
    background: var(--gz-surface-sunken);
    color: var(--gz-text-muted);
    border-style: dashed;
    border-color: color-mix(in srgb, var(--gz-outline) 50%, var(--gz-surface-sunken));
    cursor: not-allowed;
  }
  textarea.gz-input { min-height: 96px; resize: vertical; }
  /* a search field's clear button: the browser's own is a blue cross; this one takes the kit's muted ink */
  .gz-input[type="search"]::-webkit-search-cancel-button {
    -webkit-appearance: none; appearance: none; width: 16px; height: 16px; margin-left: var(--gz-space-2); cursor: pointer;
    background: var(--gz-text-muted);
    -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round'%3E%3Cpath d='M3.5 3.5l9 9M12.5 3.5l-9 9'/%3E%3C/svg%3E") center / contain no-repeat;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round'%3E%3Cpath d='M3.5 3.5l9 9M12.5 3.5l-9 9'/%3E%3C/svg%3E") center / contain no-repeat;
  }
  .gz-input[type="search"]::-webkit-search-cancel-button:hover { background: var(--gz-text); }

  .gz-label { display: inline-flex; align-items: center; gap: var(--gz-space-2); color: var(--gz-text); font-size: var(--gz-font-size-sm); }
  .gz-hint { color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-hint--error { color: var(--gz-danger-ink); }

  /* ---------- Checkbox ---------- */
  .gz-checkbox {
    display: inline-grid;
    place-items: center;
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-sm);
    background: var(--gz-surface);
    color: var(--gz-success-text);
    box-shadow: var(--gz-shadow-well);
    cursor: pointer;
    transition: background var(--gz-motion-fast) ease-out, scale var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-checkbox:active:not(:disabled) { scale: 0.9; }
  .gz-checkbox[data-state="checked"] {
    background: var(--gz-shadow-plastic), var(--gz-success);
    box-shadow: var(--gz-shadow-rim), inset 0 -3px 0 rgb(0 0 0 / 0.2), 0 3px 0 var(--gz-success-wall), 0 3px 0 2px var(--gz-outline);
    animation: gz-jelly var(--gz-motion-slow) var(--gz-motion-ease-out);
  }
  .gz-checkbox svg { width: 18px; height: 18px; animation: gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce); }
  .gz-checkbox:disabled { opacity: 0.55; cursor: not-allowed; }

  /* ---------- Card ---------- */
  .gz-card {
    display: flex;
    flex-direction: column;
    gap: var(--gz-space-4);
    padding: var(--gz-space-5);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 38%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 88%, #fff),
      inset 0 8px 14px -8px rgb(255 255 255 / 0.24),
      inset 0 -6px 0 rgb(0 0 0 / 0.06),
      0 var(--gz-depth-lift) 0 var(--gz-surface-wall),
      0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--gz-depth-lift) + 12px) 24px -8px var(--gz-contact),
      0 4px 10px -4px color-mix(in srgb, var(--gz-contact) 55%, transparent);
    transition: translate var(--gz-motion-base) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-card--interactive { cursor: pointer; }
  .gz-card--interactive:hover {
    translate: 0 -4px;
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 92%, #fff),
      inset 0 8px 14px -8px rgb(255 255 255 / 0.28),
      inset 0 -6px 0 rgb(0 0 0 / 0.06),
      0 calc(var(--gz-depth-lift) + 2px) 0 var(--gz-surface-wall),
      0 calc(var(--gz-depth-lift) + 2px) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--gz-depth-lift) + 18px) 30px -8px var(--gz-contact),
      0 6px 14px -4px color-mix(in srgb, var(--gz-contact) 60%, transparent);
  }
  .gz-card--interactive:active { translate: 0 3px; transition-duration: var(--gz-motion-instant); }
  .gz-card__title { margin: 0; font-size: var(--gz-font-size-lg); line-height: var(--gz-font-line-height-heading); }
  .gz-card__description { margin: 0; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }

  /* ---------- Badge ---------- */
  .gz-badge {
    --face: var(--gz-reward);
    --fg: var(--gz-reward-text);
    display: inline-flex;
    align-items: center;
    gap: var(--gz-space-1);
    padding: 2px var(--gz-space-3);
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-sm);
    background: var(--gz-shadow-plastic), var(--face);
    color: var(--fg);
    font-size: var(--gz-font-size-sm);
    line-height: 1.4;
    white-space: nowrap;
    box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.4), inset 0 -2px 0 rgb(0 0 0 / 0.14), 0 3px 0 var(--gz-outline), 0 7px 8px -4px var(--gz-contact);
  }
  .gz-badge img, .gz-badge svg { width: 1.1em; height: 1.1em; }
  .gz-badge--reward { --face: var(--gz-reward); --fg: var(--gz-reward-text); }
  .gz-badge--primary { --face: var(--gz-primary); --fg: var(--gz-primary-text); }
  .gz-badge--secondary { --face: var(--gz-secondary); --fg: var(--gz-secondary-text); }
  .gz-badge--success { --face: var(--gz-success); --fg: var(--gz-success-text); }
  .gz-badge--info { --face: var(--gz-info); --fg: var(--gz-info-text); }
  .gz-badge--accent { --face: var(--gz-accent); --fg: var(--gz-accent-text); }
  .gz-badge--destructive { --face: var(--gz-danger); --fg: var(--gz-danger-text); }
  .gz-badge--outline { --face: var(--gz-surface); --fg: var(--gz-text); background: var(--face); box-shadow: none; }
  .gz-badge--bounce { animation: gz-bob 1.6s ease-in-out infinite; }

  /* ---------- Display text ---------- */
  .gz-display {
    /* A light face on every palette: the surface on a light one, the text colour (cream) on a dark one. */
    --face: light-dark(var(--gz-surface), var(--gz-text));
    --edge: var(--gz-outline);
    display: inline-block;
    font-family: var(--gz-font-family);
    font-weight: 900;
    line-height: 0.95;
    letter-spacing: 0.01em;
    color: var(--face);
    /* Longhands, so the outline is in em and grows with any font size. */
    -webkit-text-stroke-width: max(3px, 0.075em);
    -webkit-text-stroke-color: var(--edge);
    paint-order: stroke fill;
    text-shadow: 0 0.07em 0 var(--edge);
    white-space: nowrap;
  }
  .gz-display--md { font-size: 2.25rem; }
  .gz-display--lg { font-size: 3.5rem; }
  .gz-display--xl { font-size: 5rem; }
  .gz-display--hero { font-size: clamp(4rem, 12vw, 10rem); }
  .gz-display--reward { --face: var(--gz-reward); }
  .gz-display--primary { --face: var(--gz-primary); --edge: var(--gz-primary-wall); }
  .gz-display--success { --face: var(--gz-success-bright); --edge: var(--gz-success-wall); }
  .gz-display--info { --face: var(--gz-accent); --edge: var(--gz-outline); }

  /* ---------- Goozz Frame: drawn one frame at a time ---------- */
  /* The kit's transitions and keyframe animations run on the wall clock; inside a frame everything moves from its time. */
  .gz-frame { position: relative; }
  [data-gz-motion="frame"] *,
  [data-gz-motion="frame"] *::before,
  [data-gz-motion="frame"] *::after { transition: none !important; animation: none !important; }

  /* ---------- Game moments ---------- */
  /* Moments are drawn from a clock (see useMoment); they fill the nearest positioned parent. Sizes inside them use
     --gz-moment-u, one hundredth of the moment's own width times the scale prop. */
  .gz-speed-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; color: color-mix(in srgb, var(--gz-surface-top) 55%, transparent); }
  .gz-speed-lines polygon, .gz-speed-lines rect { fill: currentColor; }
  .gz-flash { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; background: color-mix(in srgb, var(--gz-surface-top) 55%, white); }
  .gz-flash[data-tone="reward"] { background: color-mix(in srgb, var(--gz-reward) 45%, white); }

  /* Character portrait: a static SVG face. Skin, hair and topper colours are overridable per portrait. */
  .gz-portrait {
    --portrait-skin: color-mix(in oklab, var(--gz-reward) 40%, white);
    --portrait-hair: color-mix(in oklab, var(--gz-outline) 80%, var(--gz-primary-wall));
    --portrait-topper: var(--gz-primary);
    --portrait-band: var(--gz-primary-wall);
    --portrait-leaf: var(--gz-success-bright);
    --portrait-cheek: color-mix(in oklab, var(--gz-danger) 40%, var(--portrait-skin));
    display: inline-block; flex: none; aspect-ratio: 1; line-height: 0;
  }
  .gz-portrait svg { display: block; overflow: visible; }
  .gz-portrait svg * { stroke-linejoin: round; stroke-linecap: round; }
  .gz-portrait__skin { fill: var(--portrait-skin); stroke: var(--gz-outline); }
  .gz-portrait__hair { fill: var(--portrait-hair); stroke: var(--gz-outline); }
  .gz-portrait__topper { fill: var(--portrait-topper); stroke: var(--gz-outline); }
  .gz-portrait__band { fill: var(--portrait-band); stroke: var(--gz-outline); }
  .gz-portrait__leaf { fill: var(--portrait-leaf); stroke: var(--gz-outline); }
  .gz-portrait__stem { stroke: var(--gz-success-wall); fill: none; }
  .gz-portrait__ink { fill: var(--gz-outline); stroke: none; }
  .gz-portrait__line { fill: none; stroke: var(--gz-outline); }
  .gz-portrait__glint { fill: white; stroke: none; }
  .gz-portrait__mouth { fill: var(--gz-primary-wall); stroke: var(--gz-outline); }
  .gz-portrait__cheek { fill: var(--portrait-cheek); stroke: none; }
  .gz-portrait__drop { fill: color-mix(in oklab, var(--gz-info) 35%, white); stroke: var(--gz-outline); }
  .gz-portrait--framed {
    padding: 6%; border-radius: 50%; box-sizing: border-box;
    background: var(--gz-surface);
    border: calc(var(--gz-border-thick) * 1.5) solid var(--gz-outline);
    box-shadow: 0 calc(var(--gz-depth-lift) * 1.5) 0 var(--gz-primary-wall);
  }

  /* Cut-in: a diagonal band with a wall, a portrait ring and a big title. Sizes come from --gz-moment-u, which is
     declared on the band (a child) so that cqw resolves against this container. The slide uses \`translate\`. */
  .gz-cutin { position: absolute; inset: 0; overflow: hidden; pointer-events: none; container-type: inline-size; }
  .gz-cutin[data-tone="secondary"] .gz-cutin__bg { background: var(--gz-secondary); }
  .gz-cutin[data-tone="secondary"] .gz-cutin__band::after { background: var(--gz-secondary-wall); }
  .gz-cutin[data-tone="success"] .gz-cutin__bg { background: var(--gz-success); }
  .gz-cutin[data-tone="success"] .gz-cutin__band::after { background: var(--gz-success-wall); }
  .gz-cutin[data-tone="info"] .gz-cutin__bg { background: var(--gz-info); }
  .gz-cutin[data-tone="info"] .gz-cutin__band::after { background: var(--gz-outline); }
  .gz-cutin[data-tone="reward"] .gz-cutin__bg { background: var(--gz-reward); }
  .gz-cutin[data-tone="reward"] .gz-cutin__band::after { background: var(--gz-reward-wall); }
  .gz-cutin[data-tone="danger"] .gz-cutin__bg { background: var(--gz-danger); }
  .gz-cutin[data-tone="danger"] .gz-cutin__band::after { background: var(--gz-danger-wall); }
  .gz-cutin__band { --gz-moment-u: calc(1cqw * var(--gz-moment-scale, 1)); position: absolute; left: -10cqw; width: 120cqw; height: calc(var(--gz-moment-u) * 26); margin-top: calc(var(--gz-moment-u) * -13); transform: skewY(-6deg); }
  .gz-cutin[data-side="right"] .gz-cutin__band { transform: skewY(6deg); }
  .gz-cutin__bg { position: absolute; inset: 0; overflow: hidden; background: var(--gz-primary); border-block: calc(var(--gz-moment-u) * 1.1) solid var(--gz-outline); }
  .gz-cutin__band::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: calc(var(--gz-moment-u) * 1.4); background: var(--gz-primary-wall); }
  .gz-cutin .gz-speed-lines { color: color-mix(in srgb, var(--gz-surface-top) 35%, transparent); }
  .gz-cutin__content { position: absolute; inset: 0; display: flex; align-items: center; gap: calc(var(--gz-moment-u) * 3); padding-inline: calc(10cqw + var(--gz-moment-u) * 4); transform: skewY(6deg); }
  .gz-cutin[data-side="right"] .gz-cutin__content { flex-direction: row-reverse; text-align: right; transform: skewY(-6deg); }
  .gz-cutin[data-side="right"] .gz-cutin__badges { justify-content: flex-end; }
  .gz-cutin__portrait { flex: none; width: calc(var(--gz-moment-u) * 19); aspect-ratio: 1; }
  .gz-cutin__text { display: flex; flex-direction: column; gap: calc(var(--gz-moment-u) * 1.2); min-width: 0; }
  .gz-cutin__badges { display: flex; flex-wrap: nowrap; gap: calc(var(--gz-moment-u) * 1); font-size: calc(var(--gz-moment-u) * 2.6); }
  .gz-cutin__badges .gz-badge { font-size: inherit; }
  .gz-cutin__title { font-size: calc(var(--gz-moment-u) * 9); }

  /* Parallax scene: layers that a camera pans, zooms, rolls and tilts by depth. The camera is set by inline translate, rotate and
     scale on each layer (not transform), so a layer keeps its own transform free. The stage is perspective for the 2.5D tilt. */
  .gz-parallax {
    --gz-parallax-blur: 0.3cqw; /* one step of a layer's blur */
    position: relative; overflow: hidden; isolation: isolate; container-type: inline-size;
    width: 100%; aspect-ratio: 16 / 9; background: var(--gz-page-sky);
    border-radius: var(--gz-radius-lg);
  }
  .gz-parallax__stage { position: absolute; inset: 0; perspective: 160cqw; }
  .gz-parallax__tilt { position: absolute; inset: 0; transform-style: preserve-3d; }
  .gz-parallax__layer { position: absolute; inset: 0; transform-origin: 50% 50%; pointer-events: none; }
  .gz-parallax__layer > * { pointer-events: auto; }
  .gz-parallax__layer[data-blur] { filter: blur(calc(var(--gz-parallax-blur) * var(--gz-parallax-blur-steps, 1))); }
  .gz-parallax__layer > svg { display: block; width: 100%; height: 100%; overflow: visible; }

  /* Paper tear: the outgoing scene is clipped along a ragged edge (inline clip-path) that travels across the incoming one.
     The edge is drawn in a 100 by 100 box stretched over the scene; its strokes keep their pixel width. */
  .gz-paper-tear { position: relative; overflow: hidden; isolation: isolate; width: 100%; aspect-ratio: 16 / 9; }
  .gz-paper-tear__scene { position: absolute; inset: 0; }
  .gz-paper-tear__out { z-index: 1; }
  .gz-paper-tear__edge { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; overflow: visible; }
  .gz-paper-tear__edge path { fill: none; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .gz-paper-tear__shadow { stroke: color-mix(in srgb, var(--gz-outline) 28%, transparent); stroke-width: calc(var(--gz-space-2) * 2.25); }
  .gz-paper-tear__rim { stroke: var(--gz-surface-top); stroke-width: calc(var(--gz-space-2) * 1.75); }
  .gz-paper-tear__fibre { stroke: color-mix(in srgb, var(--gz-text) 38%, var(--gz-surface-top)); stroke-width: var(--gz-border-thin); stroke-dasharray: 3 5; }

  /* Combo counter: a raised badge; the pop scales the inner span, and the badge grows with the parent's font size. */
  .gz-combo { display: inline-flex; }
  .gz-combo__pop { display: inline-block; transform-origin: center; }
  .gz-combo__badge { font-size: 1.1em; padding: 0.15em 0.8em; font-weight: 900; }

  /* Scoreboard: a compact card face (the box-shadow stack of .gz-card) with two scores that bump on change. */
  .gz-scoreboard {
    display: inline-flex;
    padding: var(--gz-space-2) var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 38%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    font-weight: 900;
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 88%, #fff),
      inset 0 8px 14px -8px rgb(255 255 255 / 0.24),
      inset 0 -6px 0 rgb(0 0 0 / 0.06),
      0 var(--gz-depth-lift) 0 var(--gz-surface-wall),
      0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--gz-depth-lift) + 12px) 24px -8px var(--gz-contact),
      0 4px 10px -4px color-mix(in srgb, var(--gz-contact) 55%, transparent);
  }
  .gz-scoreboard__row { display: flex; align-items: center; gap: var(--gz-space-3); white-space: nowrap; }
  .gz-scoreboard__name { font-size: 1.1em; text-transform: uppercase; color: var(--gz-primary); }
  .gz-scoreboard__name[data-tone="info"] { color: var(--gz-info); }
  .gz-scoreboard__name[data-tone="success"] { color: var(--gz-success); }
  .gz-scoreboard__name[data-tone="reward"] { color: var(--gz-reward-text); }
  .gz-scoreboard__score { display: inline-flex; align-items: baseline; gap: 0.15em; font-size: 1.5em; min-width: 3.2em; justify-content: center; font-variant-numeric: tabular-nums; }
  .gz-scoreboard__score > span { display: inline-block; }

  /* Skill charge: a full-panel special move. The gradient and speed lines use palette roles only. --gz-moment-u is
     declared on the stage (a child) so that cqw resolves against .gz-charge, the container. */
  .gz-charge { position: absolute; inset: 0; overflow: hidden; pointer-events: none; container-type: inline-size; }
  .gz-charge__bg { position: absolute; inset: 0; background: radial-gradient(circle at 50% 48%, color-mix(in srgb, var(--gz-reward) 45%, white) 0%, var(--gz-reward) 38%, var(--gz-primary) 100%); }
  .gz-charge .gz-speed-lines { color: color-mix(in srgb, var(--gz-surface-top) 55%, transparent); }
  .gz-charge__stage { --gz-moment-u: calc(1cqw * var(--gz-moment-scale, 1)); position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--gz-moment-u) * 2.5); }
  .gz-charge__portrait { width: calc(var(--gz-moment-u) * 24); aspect-ratio: 1; }
  .gz-charge__name { display: flex; flex-direction: column; align-items: center; gap: calc(var(--gz-moment-u) * 0.3); text-align: center; }
  .gz-charge__line { font-size: calc(var(--gz-moment-u) * 7.5); }
  .gz-charge__power { display: flex; align-items: center; gap: calc(var(--gz-moment-u) * 2); width: calc(var(--gz-moment-u) * 70); font-size: calc(var(--gz-moment-u) * 2.4); }
  .gz-charge__power .gz-badge { font-size: inherit; }
  .gz-charge__power .gz-progress { flex: 1; }
  .gz-charge__percent { min-width: 3.4em; justify-content: center; }

  /* Confetti: paper bits drawn from the clock. The root is the container; --gz-moment-u is declared on the field (a
     child) so that cqw resolves against the root. Each bit has an outline in the outline colour. */
  .gz-confetti { --gz-confetti-u: calc(1cqw * max(var(--gz-moment-scale, 1), 1)); position: absolute; inset: 0; overflow: hidden; pointer-events: none; container-type: inline-size; }
  .gz-confetti__field { position: absolute; inset: 0; }
  .gz-confetti__bit { position: absolute; border: min(1px, calc(var(--gz-confetti-u) * 0.15)) solid var(--gz-outline); border-radius: calc(var(--gz-confetti-u) * 0.25); }

  /* Victory banner: letters that rise, pop and bob, with a confetti burst behind and a slot for a card under them. The
     letter's font-size is set on the letter too, so the rise in \`em\` is measured from the letter's own size. */
  .gz-banner { position: absolute; inset: 0; overflow: hidden; pointer-events: none; container-type: inline-size; }
  .gz-banner__inner { --gz-moment-u: calc(1cqw * var(--gz-moment-scale, 1)); position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--gz-moment-u) * 3); }
  .gz-banner__letters { display: flex; justify-content: center; gap: calc(var(--gz-moment-u) * 0.5); }
  .gz-banner__letter { display: inline-block; font-size: calc(var(--gz-moment-u) * 19); }
  .gz-banner__space { display: inline-block; width: calc(var(--gz-moment-u) * 6); }
  .gz-banner__text { font-size: calc(var(--gz-moment-u) * 19); }
  .gz-banner__slot { pointer-events: auto; transform-origin: top center; }

  /* ---------- Progress ---------- */
  .gz-progress {
    position: relative;
    width: 100%;
    height: 22px;
    overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
  }
  .gz-progress__fill {
    --fill: var(--gz-reward);
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background:
      linear-gradient(180deg, rgb(255 255 255 / 0.55) 0 22%, rgb(255 255 255 / 0.12) 40%, transparent 60%, rgb(0 0 0 / 0.16) 100%),
      repeating-linear-gradient(-45deg, transparent 0 8px, rgb(255 255 255 / 0.18) 8px 16px) 0 0 / 22.63px 22.63px,
      var(--fill);
    box-shadow: 2px 0 0 var(--gz-outline);
    transition: transform var(--gz-motion-slow) var(--gz-motion-ease-bounce);
    animation: gz-stripes 900ms linear infinite;
  }
  .gz-progress--success .gz-progress__fill { --fill: var(--gz-success-bright); }
  .gz-progress--primary .gz-progress__fill { --fill: var(--gz-primary); }
  .gz-progress--danger .gz-progress__fill { --fill: var(--gz-danger); }
  .gz-progress--sm { height: 14px; border-width: var(--gz-border-thin); }
  .gz-progress[data-complete="true"] .gz-progress__fill { animation: gz-stripes 900ms linear infinite, gz-glint 1.4s ease-in-out infinite; }
  .gz-progress[data-pending="true"] .gz-progress__fill {
    width: 45%;
    animation: gz-stripes 700ms linear infinite, gz-indeterminate 1.4s var(--gz-motion-ease-out) infinite;
  }
  .gz-progress[data-error="true"] {
    border-color: var(--gz-danger);
    box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 24%, transparent);
  }

  /* ---------- Switch ---------- */
  .gz-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    width: 64px;
    height: 36px;
    padding: 0 3px;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
    cursor: pointer;
    transition: background var(--gz-motion-base) ease-out;
  }
  .gz-switch[data-state="checked"] { background: linear-gradient(180deg, color-mix(in srgb, var(--gz-success-bright) 70%, #000) 0, var(--gz-success-bright) 45%); }
  .gz-switch:disabled:not([data-pending="true"]) { opacity: 0.55; border-style: dashed; cursor: not-allowed; }
  .gz-switch[data-pending="true"] { cursor: progress; filter: saturate(0.85); }
  .gz-switch[data-pending="true"] .gz-switch__thumb { animation: gz-pulse-soft 1.1s ease-in-out infinite; }
  .gz-switch[data-error="true"] {
    border-color: var(--gz-danger);
    box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 26%, transparent);
    animation: gz-shake 360ms var(--gz-motion-ease-out) 1;
  }
  .gz-switch__thumb {
    display: block;
    width: 24px;
    height: 24px;
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: radial-gradient(circle at 35% 28%, #fff 0 18%, var(--gz-surface) 42%, var(--gz-surface-sunken) 100%);
    box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.12), 0 3px 0 var(--gz-outline), 0 6px 6px -2px var(--gz-contact);
    translate: 0 -2px;
    transition: translate var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-switch[data-state="checked"] .gz-switch__thumb { translate: 28px -2px; animation: gz-squish var(--gz-motion-base) var(--gz-motion-ease-out); }
  .gz-switch[data-state="unchecked"] .gz-switch__thumb { animation: gz-squish-2 var(--gz-motion-base) var(--gz-motion-ease-out); }

  /* ---------- Slider ---------- */
  .gz-slider { position: relative; display: flex; align-items: center; width: 100%; height: 44px; touch-action: none; user-select: none; }
  .gz-slider[data-disabled]:not([data-pending="true"]) { opacity: 0.55; }
  .gz-slider[data-pending="true"] { cursor: progress; }
  .gz-slider[data-pending="true"] .gz-slider__thumb { cursor: progress; animation: gz-pulse-soft 1.1s ease-in-out infinite; }
  .gz-slider[data-error="true"] .gz-slider__track {
    border-color: var(--gz-danger);
    box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 25%, transparent);
  }
  .gz-slider[data-error="true"] .gz-slider__range { background: var(--gz-danger); }
  .gz-slider__track {
    position: relative;
    flex-grow: 1;
    height: 16px;
    overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
  }
  .gz-slider__range { position: absolute; height: 100%; background: linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%, rgb(0 0 0 / 0.15) 100%), var(--gz-reward); }
  .gz-slider__thumb {
    display: block;
    width: 32px;
    height: 32px;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: radial-gradient(circle at 35% 28%, #fff 0 18%, var(--gz-surface) 42%, var(--gz-surface-sunken) 100%);
    box-shadow: inset 0 -4px 0 rgb(0 0 0 / 0.12), 0 4px 0 var(--gz-outline), 0 8px 8px -3px var(--gz-contact);
    cursor: grab;
    transition: scale var(--gz-motion-fast) var(--gz-motion-ease-bounce), translate var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-slider__thumb:hover { scale: 1.1; }
  .gz-slider__thumb:active { cursor: grabbing; scale: 1.12 0.92; translate: 0 2px; }

  /* ---------- Tabs (raised indicator slides between triggers) ---------- */
  .gz-tabs__list {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    gap: var(--gz-space-1);
    max-width: 100%;
    padding: 7px var(--gz-space-1) 9px;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .gz-tabs__indicator {
    position: absolute;
    z-index: -1;
    top: 4px;
    left: 0;
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), var(--gz-surface);
    box-shadow: var(--gz-shadow-rim), inset 0 -3px 0 rgb(0 0 0 / 0.08), 0 4px 0 var(--gz-outline), 0 8px 8px -4px var(--gz-contact);
    transition: translate var(--gz-motion-slow) var(--gz-motion-ease-bounce), width var(--gz-motion-slow) var(--gz-motion-ease-bounce), height var(--gz-motion-slow) var(--gz-motion-ease-bounce);
    pointer-events: none;
  }
  .gz-tabs__trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--gz-space-2);
    min-height: var(--gz-size-touch);
    padding: 0 var(--gz-space-4);
    border: var(--gz-border-thin) solid transparent;
    border-radius: var(--gz-radius-md);
    background: transparent;
    color: var(--gz-text-muted);
    font: inherit;
    font-size: var(--gz-font-size-sm);
    white-space: nowrap;
    cursor: pointer;
    transition: color var(--gz-motion-fast), translate var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-tabs__trigger img, .gz-tabs__trigger svg { width: 26px; height: 26px; object-fit: contain; }
  .gz-tabs__trigger:hover { color: var(--gz-text); }
  .gz-tabs__trigger[data-state="active"] { color: var(--gz-text); translate: 0 -3px; }
  .gz-tabs__list:not([data-measured]) .gz-tabs__trigger[data-state="active"] { /* fallback until the indicator is measured */
    border-color: var(--gz-outline);
    background: var(--gz-surface);
    box-shadow: 0 4px 0 var(--gz-outline);
  }
  .gz-tabs__trigger:disabled { opacity: 0.5; cursor: not-allowed; }
  .gz-tabs__content { padding-top: var(--gz-space-4); }
  .gz-tabs__content[data-state="active"] { animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out); }

  /* ---------- Avatar ---------- */
  .gz-avatar {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--gz-accent);
    box-shadow: 0 4px 0 var(--gz-outline), 0 10px 8px -5px var(--gz-contact);
    transition: rotate var(--gz-motion-base) var(--gz-motion-ease-bounce), translate var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-avatar:hover { rotate: -6deg; translate: 0 -2px; }
  .gz-avatar--sm { width: 36px; height: 36px; border-width: var(--gz-border-thin); }
  .gz-avatar--lg { width: 72px; height: 72px; }
  .gz-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .gz-avatar__fallback {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at 35% 25%, color-mix(in srgb, var(--gz-secondary) 55%, #fff) 0 15%, var(--gz-secondary) 55%, var(--gz-secondary-wall) 100%);
    color: var(--gz-secondary-text);
    font-size: var(--gz-font-size-md);
  }
  .gz-avatar--sm .gz-avatar__fallback { font-size: var(--gz-font-size-sm); }
  .gz-avatar--lg .gz-avatar__fallback { font-size: var(--gz-font-size-xl); }

  /* ---------- Tooltip: a little wooden tag that swings in ---------- */
  .gz-tooltip {
    z-index: 50;
    max-width: 260px;
    padding: var(--gz-space-2) var(--gz-space-3);
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-sm);
    background: linear-gradient(180deg, color-mix(in srgb, var(--gz-tooltip) 82%, #fff) 0, var(--gz-tooltip) 60%);
    color: var(--gz-tooltip-text);
    font-size: var(--gz-font-size-sm);
    line-height: 1.4;
    box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.18), 0 4px 0 var(--gz-outline), 0 10px 10px -6px var(--gz-contact);
    transform-origin: var(--radix-tooltip-content-transform-origin, top center);
    animation: gz-swing var(--gz-motion-slow) var(--gz-motion-ease-out);
  }
  .gz-tooltip[data-state="closed"] { animation: gz-fade-out var(--gz-motion-fast) ease-in forwards; }
  .gz-tooltip__arrow { fill: var(--gz-tooltip); }

  /* ---------- Dialog: a framed board that bounces in ---------- */
  .gz-overlay {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: var(--gz-overlay);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    animation: gz-fade-in var(--gz-motion-base) ease-out;
  }
  @media (prefers-reduced-transparency: reduce) {
    .gz-overlay { -webkit-backdrop-filter: none; backdrop-filter: none; }
  }
  .gz-overlay[data-state="closed"] { animation: gz-fade-out var(--gz-motion-base) ease-in forwards; }
  .gz-dialog {
    position: fixed;
    z-index: 51;
    left: 50%;
    top: 50%;
    display: grid;
    gap: var(--gz-space-4);
    width: calc(100% - 32px);
    max-width: 440px;
    max-height: calc(100dvh - 48px);
    overflow-y: auto;
    padding: var(--gz-space-6) var(--gz-space-5) var(--gz-space-5);
    border: var(--gz-border-frame) solid var(--gz-outline);
    border-radius: var(--gz-radius-xl);
    background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 52%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow:
      inset 0 0 0 4px var(--gz-outline-soft),
      inset 0 8px 0 4px rgb(255 255 255 / 0.3),
      inset 0 -8px 0 4px rgb(0 0 0 / 0.14),
      0 10px 0 var(--gz-outline),
      0 28px 42px -10px var(--gz-contact),
      0 8px 16px -6px color-mix(in srgb, var(--gz-contact) 60%, transparent);
    translate: -50% -50%;
    animation: gz-bounce-in var(--gz-motion-slow) var(--gz-motion-ease-out);
  }
  .gz-dialog[data-state="closed"] { animation: gz-drop-out var(--gz-motion-base) ease-in forwards; }
  .gz-dialog--static { position: relative; z-index: 0; left: auto; top: auto; width: 100%; translate: none; animation: none; }
  .gz-dialog__title { margin: 0; font-family: var(--gz-font-family-display); font-size: var(--gz-font-size-xl); line-height: var(--gz-font-line-height-heading); }
  .gz-dialog__description { margin: 0; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-dialog__close { position: absolute; top: 10px; right: 10px; }

  /* ---------- Toast (sonner, unstyled) ---------- */
  .gz-toast {
    display: flex;
    align-items: center;
    gap: var(--gz-space-3);
    width: min(360px, calc(100vw - 32px));
    padding: var(--gz-space-3) var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: var(--gz-shadow-plastic), var(--tone, var(--gz-surface));
    color: var(--gz-text);
    font-family: var(--gz-font-family);
    font-size: var(--gz-font-size-sm);
    box-shadow: var(--gz-shadow-rim), inset 0 -4px 0 rgb(0 0 0 / 0.07), 0 6px 0 var(--gz-outline), 0 16px 16px -8px var(--gz-contact);
  }
  /* not gz-pop: sonner measures a toast's height as it mounts, and a scaled-down toast was measured short (stacked toasts then
     opened up at 60% of their height on hover). The entrance squashes the width only. */
  [data-sonner-toast][data-mounted="true"].gz-toast { animation: gz-toast-in var(--gz-motion-slow) var(--gz-motion-ease-out); }
  .gz-toast [data-title], .gz-toast__title { font-size: var(--gz-font-size-md); }
  .gz-toast [data-description], .gz-toast__description { color: var(--gz-text-muted); }
  .gz-toast [data-icon], .gz-toast__icon { width: 32px; height: 32px; margin: 0; flex-shrink: 0; }
  .gz-toast [data-icon] > *, .gz-toast__icon > * { width: 100%; height: 100%; }
  .gz-toast--success { --tone: var(--gz-tint-success); }
  .gz-toast--warning, .gz-toast--info { --tone: var(--gz-tint-info); }
  .gz-toast--error { --tone: var(--gz-tint-danger); }

  /* ---------- Separator: a carved groove ---------- */
  .gz-separator { flex-shrink: 0; border: 0; background: var(--gz-outline-soft); box-shadow: 0 1px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent); }
  .gz-separator[data-orientation="horizontal"] { width: 100%; height: 2px; }
  .gz-separator[data-orientation="vertical"] { width: 2px; height: 100%; box-shadow: 1px 0 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent); }

  /* ---------- Table: a board with a sunken header strip ---------- */
  .gz-table-wrap {
    position: relative;
    width: 100%;
    overflow-x: auto;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: var(--gz-surface);
    box-shadow: 0 var(--gz-depth-lift-sm) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift-sm) 0 var(--gz-border-thick) var(--gz-outline), 0 calc(var(--gz-depth-lift-sm) + 8px) 14px -6px var(--gz-contact);
    margin-bottom: calc(var(--gz-depth-lift-sm) + 4px);
  }
  .gz-table { width: 100%; border-collapse: collapse; font-size: var(--gz-font-size-sm); caption-side: bottom; }
  .gz-table__caption { padding: var(--gz-space-3); color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-table__header { background: var(--gz-surface); }
  .gz-table__head { height: 44px; padding: 0 var(--gz-space-3); border-bottom: 2px solid var(--gz-outline); background: var(--gz-surface); color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); font-weight: inherit; text-align: left; white-space: nowrap; }
  .gz-table__head.is-num .gz-table__sort { margin-left: 0; margin-right: -6px; }
  .gz-table__cell { padding: var(--gz-space-3); vertical-align: middle; }
  /* A row header (<th scope="row">) in the body reads as a cell of its row, not as the column header strip. */
  .gz-table__body .gz-table__head { height: auto; padding: var(--gz-space-3); border-bottom: 0; background: transparent; color: var(--gz-text); font-size: var(--gz-font-size-sm); white-space: normal; }
  .gz-table__row { border-bottom: 2px solid color-mix(in srgb, var(--gz-surface-sunken) 80%, transparent); transition: background var(--gz-motion-fast) ease-out; }
  .gz-table__body .gz-table__row:last-child { border-bottom: 0; }
  .gz-table__body .gz-table__row:hover { background: color-mix(in srgb, var(--gz-secondary) 22%, transparent); }
  .gz-table__row[data-state="selected"] { background: color-mix(in srgb, var(--gz-reward) 26%, transparent); }
  .gz-table__footer { background: var(--gz-surface-sunken); box-shadow: inset 0 2px 0 var(--gz-outline); }
  .gz-table .is-num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .gz-table__sort { display: inline-flex; align-items: center; gap: 4px; padding: 4px 6px; margin-left: -6px; border: 0; border-radius: var(--gz-radius-sm); background: transparent; color: inherit; font: inherit; cursor: pointer; }
  .gz-table__sort:hover { background: var(--gz-surface); color: var(--gz-text); }
  .gz-table__sort svg { width: 14px; height: 14px; transition: rotate var(--gz-motion-base) var(--gz-motion-ease-bounce); }
  .gz-table__sort[data-dir="desc"] svg { rotate: 180deg; }
  .gz-table__sort[data-dir="none"] svg { display: none; } /* arrow on the active column only */

  /* ---------- Data table (frozen edges, sticky header, toolbar, facets, pager) ---------- */
  .gz-dt { display: grid; gap: var(--gz-space-3); width: 100%; min-width: 0; }
  .gz-dt__toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2); }
  .gz-dt__search { position: relative; flex: 1 1 220px; max-width: 320px; }
  .gz-dt__search svg { position: absolute; z-index: 1; left: 12px; top: 50%; width: 18px; height: 18px; translate: 0 -50%; color: var(--gz-text-muted); pointer-events: none; } /* z-index: the field after it paints a face (glass blur, paper drawing) that would otherwise cover the icon */
  .gz-dt__search .gz-input { min-height: 40px; padding-left: 38px; font-size: var(--gz-font-size-sm); }
  .gz-dt__facet {
    display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 12px;
    border: var(--gz-border-thin) dashed var(--gz-outline-soft); border-radius: var(--gz-radius-md);
    background: var(--gz-surface); color: var(--gz-text); font: inherit; font-size: var(--gz-font-size-sm); white-space: nowrap; cursor: pointer;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-dt__facet:hover { translate: 0 -1px; border-color: var(--gz-outline); }
  .gz-dt__facet[data-active] { border-style: solid; border-color: var(--gz-outline); box-shadow: 0 3px 0 var(--gz-outline); }
  .gz-dt__facet svg { width: 16px; height: 16px; color: var(--gz-text-muted); }
  .gz-dt__facet-values { display: inline-flex; gap: 4px; padding-left: 6px; border-left: 2px solid var(--gz-surface-sunken); }
  .gz-dt__chip { padding: 0 6px; border-radius: 6px; background: var(--gz-secondary); color: var(--gz-secondary-text); font-size: var(--gz-font-size-xs); line-height: 20px; }
  .gz-dt__total { margin-left: auto; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .gz-dt__action.gz-button { margin-bottom: 4px; }
  .gz-dt__pop { width: 260px; padding: var(--gz-space-2); }
  .gz-dt__pop-search { min-height: 38px; margin-bottom: var(--gz-space-2); font-size: var(--gz-font-size-sm); }
  .gz-dt__pop-list { display: grid; max-height: 260px; overflow-y: auto; }
  .gz-dt__pop-item { display: flex; align-items: center; gap: var(--gz-space-2); min-height: 40px; padding: 0 var(--gz-space-2); border-radius: var(--gz-radius-sm); font-size: var(--gz-font-size-sm); cursor: pointer; }
  .gz-dt__pop-item:hover { background: color-mix(in srgb, var(--gz-secondary) 35%, transparent); }
  .gz-dt__pop-item .gz-checkbox { width: 24px; height: 24px; }
  .gz-dt__count { color: var(--gz-text-muted); font-variant-numeric: tabular-nums; }
  .gz-dt__pop-foot { margin-top: var(--gz-space-2); padding-top: var(--gz-space-2); border-top: 2px solid var(--gz-surface-sunken); }

  .gz-dt__board {
    min-width: 0; overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface);
    box-shadow: 0 var(--gz-depth-lift-sm) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift-sm) 0 var(--gz-border-thick) var(--gz-outline), 0 calc(var(--gz-depth-lift-sm) + 8px) 14px -6px var(--gz-contact);
    margin-bottom: calc(var(--gz-depth-lift-sm) + 4px);
  }
  .gz-dt__scroll { overflow: auto; overscroll-behavior-x: contain; }
  .gz-dt__select-bar {
    display: flex; align-items: center; gap: var(--gz-space-3); min-height: 48px; padding: 2px var(--gz-space-2) 0 var(--gz-space-4);
    border-bottom: 2px solid var(--gz-outline); background: color-mix(in srgb, var(--gz-reward) 30%, var(--gz-surface)); font-size: var(--gz-font-size-sm);
    animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-table--data .gz-table__head { position: sticky; top: 0; z-index: 2; }
  .gz-table--data .gz-table__cell { height: 52px; padding-block: 6px; white-space: nowrap; background: var(--gz-surface); }
  .gz-table--data .gz-table__row { border-bottom: 0; }
  .gz-table--data .gz-table__cell { border-bottom: 2px solid color-mix(in srgb, var(--gz-surface-sunken) 80%, transparent); }
  .gz-table--data .gz-table__body .gz-table__row:last-child .gz-table__cell { border-bottom: 0; }
  .gz-table--data .gz-table__body .gz-table__row:hover { background: none; }
  .gz-table--data .gz-table__body .gz-table__row:hover .gz-table__cell { background: color-mix(in srgb, var(--gz-secondary) 22%, var(--gz-surface)); }
  .gz-table--data .gz-table__row[data-state="selected"] .gz-table__cell { background: color-mix(in srgb, var(--gz-reward) 24%, var(--gz-surface)); }
  .gz-table--data .gz-table__row.is-clickable { cursor: pointer; }
  .gz-table--data .gz-table__row.is-clickable:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -3px; }
  .gz-table--data .is-pinned { z-index: 1; }
  .gz-table--data .gz-table__head.is-pinned { z-index: 3; }
  .gz-table--data .is-pinned-edge-start { box-shadow: inset -2px 0 0 var(--gz-surface-sunken), 6px 0 8px -6px var(--gz-contact); }
  .gz-table--data .is-pinned-edge-end { box-shadow: inset 2px 0 0 var(--gz-surface-sunken), -6px 0 8px -6px var(--gz-contact); }
  .gz-table--data .gz-checkbox { width: 24px; height: 24px; vertical-align: middle; }
  .gz-table--data .gz-checkbox svg { width: 15px; height: 15px; }
  .gz-dt__row-actions { display: flex; justify-content: flex-end; gap: 2px; }
  .gz-dt__row-actions .gz-button { margin-bottom: 0; }

  .gz-dt__state { display: flex; align-items: center; justify-content: center; gap: var(--gz-space-3); min-height: 160px; margin: var(--gz-space-2); padding: var(--gz-space-4); border: var(--gz-border-thin) dashed var(--gz-outline-soft); border-radius: var(--gz-radius-md); color: var(--gz-text-muted); white-space: normal; text-align: center; }
  .gz-dt__state--error { border-color: var(--gz-danger); color: var(--gz-text); text-align: left; }
  .gz-dt__state--error > svg { width: 24px; height: 24px; color: var(--gz-danger); flex-shrink: 0; }

  .gz-dt__pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--gz-space-3); color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-dt__pager-controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-3); }
  .gz-dt__size { display: inline-flex; align-items: center; gap: var(--gz-space-2); white-space: nowrap; }
  .gz-dt__size-trigger.gz-select { width: 78px; min-height: 38px; margin-bottom: 4px; font-size: var(--gz-font-size-sm); }
  .gz-dt__range { font-variant-numeric: tabular-nums; }

  /* ---------- Breadcrumb ---------- */
  .gz-breadcrumb { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; padding: 0; list-style: none; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-breadcrumb__item { display: inline-flex; align-items: center; }
  .gz-breadcrumb__link { color: var(--gz-text-muted); text-decoration: none; border-radius: 6px; padding: 2px 4px; margin: -2px -4px; cursor: pointer; background: none; border: 0; font: inherit; }
  .gz-breadcrumb__link:hover { color: var(--gz-text); background: var(--gz-surface-sunken); }
  .gz-breadcrumb__page { color: var(--gz-text); }
  .gz-breadcrumb__sep svg { width: 14px; height: 14px; }

  /* ---------- Floating boards: popover, select and menu content ---------- */
  .gz-popover, .gz-menu {
    z-index: 50;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface) 50%, var(--gz-surface-bottom));
    color: var(--gz-text);
    box-shadow: var(--gz-shadow-rim), 0 6px 0 var(--gz-outline), 0 18px 18px -8px var(--gz-contact);
    transform-origin: var(--radix-popover-content-transform-origin, var(--radix-dropdown-menu-content-transform-origin, var(--radix-select-content-transform-origin, top)));
    animation: gz-pop var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-popover[data-state="closed"], .gz-menu[data-state="closed"] { animation: gz-fade-out var(--gz-motion-fast) ease-in forwards; }
  .gz-popover { width: 300px; max-width: calc(100vw - 24px); padding: var(--gz-space-4); }
  .gz-popover__arrow { fill: var(--gz-outline); }
  .gz-menu { min-width: 200px; max-height: var(--radix-select-content-available-height, var(--radix-dropdown-menu-content-available-height, 60vh)); overflow-x: hidden; overflow-y: auto; padding: var(--gz-space-1); }
  .gz-menu__item {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--gz-space-2);
    min-height: 40px;
    padding: 0 var(--gz-space-3) 0 34px;
    border: var(--gz-border-thin) solid transparent;
    border-radius: var(--gz-radius-md);
    color: var(--gz-text);
    font-size: var(--gz-font-size-sm);
    outline: none;
    cursor: pointer;
    user-select: none;
    transition: background-color var(--gz-motion-fast) ease-out;
  }
  .gz-menu__item[data-highlighted] {
    background: color-mix(in srgb, var(--gz-text) 10%, transparent);
  }
  .gz-menu__item[data-disabled] { opacity: 0.5; cursor: not-allowed; }
  .gz-menu__item--danger { color: var(--gz-danger-ink); }
  .gz-menu__item--danger[data-highlighted] { background: color-mix(in srgb, var(--gz-danger) 12%, transparent); }
  .gz-menu__indicator { position: absolute; left: 9px; display: inline-grid; place-items: center; width: 18px; height: 18px; }
  .gz-menu__indicator svg { width: 16px; height: 16px; animation: gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce); }
  .gz-menu__label { padding: var(--gz-space-2) var(--gz-space-3) var(--gz-space-1) 34px; color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); }
  .gz-menu__separator { height: 2px; margin: var(--gz-space-1) var(--gz-space-2); background: var(--gz-surface-sunken); }
  .gz-menu__search-wrap { position: sticky; top: calc(-1 * var(--gz-space-1)); z-index: 1; margin: calc(-1 * var(--gz-space-1)) calc(-1 * var(--gz-space-1)) var(--gz-space-1); padding: var(--gz-space-2); background: inherit; border-bottom: 2px solid var(--gz-surface-sunken); }
  .gz-menu__search { display: flex; align-items: center; gap: var(--gz-space-2); height: 40px; padding: 0 var(--gz-space-3); border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); color: var(--gz-text-muted); }
  .gz-menu__search:focus-within { border-color: var(--gz-text); color: var(--gz-text); }
  .gz-menu__search svg { width: 16px; height: 16px; flex-shrink: 0; }
  .gz-menu__search-input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; outline: none; background: transparent; color: var(--gz-text); font: inherit; font-size: var(--gz-font-size-sm); }
  .gz-menu__search-input::-webkit-search-cancel-button { display: none; }
  .gz-menu__search-input::placeholder { color: var(--gz-text-muted); }
  .gz-menu__empty { padding: var(--gz-space-3) var(--gz-space-2) var(--gz-space-1); color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); text-align: center; }
  .gz-menu__shortcut { margin-left: auto; color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); }
  .gz-menu__item[data-highlighted] .gz-menu__shortcut { color: inherit; }

  /* ---------- Select trigger: a raised block with a chevron ---------- */
  .gz-select {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gz-space-2);
    width: 100%;
    min-height: var(--gz-size-control-md);
    margin-bottom: 5px;
    padding: 0 var(--gz-space-3) 0 var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), var(--gz-surface);
    color: var(--gz-text);
    font: inherit;
    font-size: var(--gz-font-size-md);
    text-align: left;
    cursor: pointer;
    box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-surface-wall), 0 3px 0 var(--gz-border-thick) var(--gz-outline);
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-select:hover { translate: 0 -1px; }
  .gz-select[data-state="open"] { translate: 0 3px; box-shadow: var(--gz-shadow-well), 0 1px 0 var(--gz-surface-wall), 0 0 0 var(--gz-border-thick) var(--gz-outline); }
  .gz-select[data-placeholder] { color: var(--gz-text-muted); }
  .gz-select > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* One-line truncated text clips at its padding box, and stacked Vietnamese marks on capitals (Ấ Ẫ Ử) rise above a tight line:
     the clip box grows by 0.2em each way, the layout does not (the margin takes it back). Zero specificity: a rule's own padding wins. */
  :where(.gz-select > span, .gz-tcard__name, .gz-tcard__set, .gz-craft__recipe-sub, .gz-craft__job-name, .gz-orders__customer, .gz-orders__item-name, .gz-ranks__sub, .gz-ranks__row .gz-ranks__name) { padding-block: 0.2em; margin-block: -0.2em; }
  .gz-select svg { width: 18px; height: 18px; flex-shrink: 0; rotate: 90deg; transition: rotate var(--gz-motion-base) var(--gz-motion-ease-bounce); }
  .gz-select[data-state="open"] svg { rotate: -90deg; }
  .gz-select:disabled { opacity: 0.55; border-style: dashed; cursor: not-allowed; }
  .gz-menu--select { width: var(--radix-select-trigger-width); min-width: max(var(--radix-select-trigger-width), 180px); }

  /* ---------- Radio group: marbles in sunken cups ---------- */
  .gz-radio {
    display: inline-grid;
    place-items: center;
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    padding: 0;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: 50%;
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
    cursor: pointer;
  }
  .gz-radio:disabled { opacity: 0.55; cursor: not-allowed; }
  .gz-radio__dot {
    display: block;
    width: 16px;
    height: 16px;
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--gz-success-bright) 40%, #fff) 0 20%, var(--gz-success-bright) 60%, var(--gz-success) 100%);
    box-shadow: 0 2px 0 var(--gz-outline);
    translate: 0 -1px;
    animation: gz-jelly var(--gz-motion-slow) var(--gz-motion-ease-out);
  }
  .gz-radio-card { display: flex; align-items: center; gap: var(--gz-space-3); padding: var(--gz-space-3) var(--gz-space-4); border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-md); background: var(--gz-surface); cursor: pointer; box-shadow: 0 3px 0 var(--gz-outline); transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce); }
  .gz-radio-card:hover { translate: 0 -2px; }
  .gz-radio-card:has([data-state="checked"]) { background: color-mix(in srgb, var(--gz-success-bright) 18%, var(--gz-surface)); }

  /* ---------- Toggle group: a tray of keys, pressed keys stay down ---------- */
  .gz-toggle-group { display: inline-flex; flex-wrap: wrap; gap: var(--gz-space-1); padding: var(--gz-space-1) var(--gz-space-1) calc(var(--gz-space-1) + 4px); border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--gz-space-2);
    min-width: var(--gz-size-touch);
    min-height: 40px;
    padding: 0 var(--gz-space-3);
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), var(--gz-surface);
    color: var(--gz-text);
    font: inherit;
    font-size: var(--gz-font-size-sm);
    cursor: pointer;
    box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline);
    translate: 0 -2px;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out, background var(--gz-motion-fast) ease-out;
  }
  .gz-toggle:hover { translate: 0 -3px; box-shadow: var(--gz-shadow-rim), 0 5px 0 var(--gz-outline); }
  .gz-toggle[data-state="on"] { background: var(--gz-shadow-plastic), var(--gz-reward); color: var(--gz-reward-text); box-shadow: var(--gz-shadow-well), 0 1px 0 var(--gz-outline); translate: 0 1px; }
  .gz-toggle:disabled { opacity: 0.5; cursor: not-allowed; }
  .gz-toggle svg, .gz-toggle img { width: 20px; height: 20px; object-fit: contain; }

  /* ---------- Accordion: stacked boards, the open one unfolds ---------- */
  .gz-accordion { display: grid; gap: var(--gz-space-3); }
  .gz-accordion__item { border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface); box-shadow: 0 4px 0 var(--gz-surface-wall), 0 4px 0 var(--gz-border-thick) var(--gz-outline); overflow: hidden; margin-bottom: 4px; }
  .gz-accordion__trigger { display: flex; align-items: center; justify-content: space-between; gap: var(--gz-space-3); width: 100%; min-height: 52px; padding: var(--gz-space-3) var(--gz-space-4); border: 0; background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); font: inherit; font-size: var(--gz-font-size-md); text-align: left; cursor: pointer; }
  .gz-accordion__trigger:hover { background: var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-secondary) 30%, var(--gz-surface)); }
  .gz-accordion__trigger svg { width: 18px; height: 18px; flex-shrink: 0; rotate: 90deg; transition: rotate var(--gz-motion-slow) var(--gz-motion-ease-bounce); }
  .gz-accordion__trigger[data-state="open"] { box-shadow: inset 0 -2px 0 var(--gz-surface-sunken); }
  .gz-accordion__trigger[data-state="open"] svg { rotate: -90deg; }
  .gz-accordion__content { overflow: hidden; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-accordion__content[data-state="open"] { animation: gz-unfold var(--gz-motion-slow) var(--gz-motion-ease-out); }
  .gz-accordion__content[data-state="closed"] { animation: gz-fold var(--gz-motion-base) ease-in; }
  .gz-accordion__inner { padding: var(--gz-space-3) var(--gz-space-4) var(--gz-space-4); }

  /* ---------- Sheet: a board that slides in from an edge ---------- */
  .gz-sheet {
    position: fixed;
    z-index: 51;
    display: flex;
    flex-direction: column;
    gap: var(--gz-space-4);
    padding: var(--gz-space-6) var(--gz-space-5) var(--gz-space-5);
    border: var(--gz-border-frame) solid var(--gz-outline);
    background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 40%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow: inset 0 0 0 4px var(--gz-outline-soft), 0 0 30px -6px var(--gz-contact);
    overflow-y: auto;
  }
  .gz-sheet--right { top: 8px; right: 8px; bottom: 8px; width: min(400px, calc(100vw - 16px)); border-radius: var(--gz-radius-xl); animation: gz-slide-r var(--gz-motion-slow) var(--gz-motion-ease-bounce); padding-top: max(var(--gz-space-6), env(safe-area-inset-top)); }
  .gz-sheet--left { top: 8px; left: 8px; bottom: 8px; width: min(400px, calc(100vw - 16px)); border-radius: var(--gz-radius-xl); animation: gz-slide-l var(--gz-motion-slow) var(--gz-motion-ease-bounce); }
  .gz-sheet--top { top: 8px; left: 8px; right: 8px; max-height: 80dvh; border-radius: var(--gz-radius-xl); animation: gz-slide-t var(--gz-motion-slow) var(--gz-motion-ease-bounce); }
  .gz-sheet--bottom { left: 8px; right: 8px; bottom: 0; max-height: 85dvh; border-bottom: 0; border-radius: var(--gz-radius-xl) var(--gz-radius-xl) 0 0; padding-bottom: max(var(--gz-space-5), env(safe-area-inset-bottom)); animation: gz-slide-b var(--gz-motion-slow) var(--gz-motion-ease-bounce); }
  .gz-sheet--bottom::before { content: ""; align-self: center; width: 56px; height: 8px; margin-top: -10px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-sunken); flex-shrink: 0; }
  .gz-sheet--right[data-state="closed"] { animation: gz-slide-r-out var(--gz-motion-base) ease-in forwards; }
  .gz-sheet--left[data-state="closed"] { animation: gz-slide-l-out var(--gz-motion-base) ease-in forwards; }
  .gz-sheet--top[data-state="closed"] { animation: gz-slide-t-out var(--gz-motion-base) ease-in forwards; }
  .gz-sheet--bottom[data-state="closed"] { animation: gz-slide-b-out var(--gz-motion-base) ease-in forwards; }
  .gz-sheet__close { position: absolute; top: 10px; right: 10px; }

  /* ---------- Alert: an inline notice board ---------- */
  .gz-alert { --tone: var(--gz-surface); --icon: var(--gz-outline); display: grid; grid-template-columns: auto 1fr; gap: 2px var(--gz-space-3); align-items: start; padding: var(--gz-space-3) var(--gz-space-4); border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-shadow-plastic), var(--tone); color: var(--gz-text); box-shadow: 0 4px 0 var(--gz-outline); margin-bottom: 4px; }
  .gz-alert > svg, .gz-alert > img { grid-row: span 2; width: 28px; height: 28px; color: var(--icon); }
  .gz-alert__title { font-size: var(--gz-font-size-md); line-height: 1.35; }
  .gz-alert__description { grid-column: 2; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-alert--success { --tone: var(--gz-tint-success); --icon: var(--gz-success); }
  .gz-alert--info { --tone: var(--gz-tint-info); --icon: var(--gz-info); }
  .gz-alert--destructive { --tone: var(--gz-tint-danger); --icon: var(--gz-danger); }

  /* ---------- Skeleton: sunken clay with a moving sheen ---------- */
  /* ---------- Calendar: a board of date tiles ---------- */
  .gz-calendar {
    display: inline-grid;
    gap: var(--gz-space-3);
    width: max-content;
    max-width: 100%;
    padding: var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 40%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    font-family: var(--gz-font-family);
    box-shadow: inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent), 0 var(--gz-depth-lift) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline);
    margin-bottom: calc(var(--gz-depth-lift) + 4px);
  }
  .gz-calendar__head { display: flex; align-items: center; justify-content: space-between; gap: var(--gz-space-2); }
  .gz-calendar__title { font-size: var(--gz-font-size-md); text-transform: capitalize; }
  .gz-calendar__nav {
    display: grid; place-items: center; width: 36px; height: 36px; padding: 0;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-sm);
    background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); cursor: pointer;
    box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-outline);
    margin-bottom: 3px;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-calendar__nav svg { width: 16px; height: 16px; }
  .gz-calendar__nav:hover { translate: 0 -1px; box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline); }
  .gz-calendar__nav:active { translate: 0 3px; box-shadow: var(--gz-shadow-well), 0 0 0 var(--gz-outline); }
  .gz-calendar__grid { display: grid; gap: 4px; }
  .gz-calendar__row { display: grid; grid-template-columns: repeat(7, 40px); }
  .gz-calendar__weekday { display: grid; place-items: center; height: 28px; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); text-transform: capitalize; }
  .gz-calendar__cell { position: relative; display: grid; place-items: center; height: 44px; }
  .gz-calendar__cell[data-in-range], .gz-calendar__cell[data-range-start], .gz-calendar__cell[data-range-end] { background: color-mix(in srgb, var(--gz-reward) 28%, transparent); }
  .gz-calendar__cell[data-range-start] { border-radius: 12px 0 0 12px; }
  .gz-calendar__cell[data-range-end] { border-radius: 0 12px 12px 0; }
  .gz-calendar__day {
    position: relative; display: grid; place-items: center; width: 36px; height: 36px; padding: 0;
    border: var(--gz-border-thin) solid transparent; border-radius: 10px;
    background: transparent; color: var(--gz-text); font: inherit; font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), scale var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-calendar__day:hover:not(:disabled) { border-color: var(--gz-outline); background: var(--gz-shadow-plastic), var(--gz-surface-top); box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-outline); translate: 0 -2px; }
  .gz-calendar__day:active:not(:disabled) { translate: 0 1px; scale: 1.04 0.94; box-shadow: var(--gz-shadow-well); transition-duration: var(--gz-motion-instant); }
  .gz-calendar__day:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-calendar__day[data-today] { border-color: var(--gz-outline); box-shadow: inset 0 0 0 2px var(--gz-surface-top); }
  .gz-calendar__day[data-outside] { color: color-mix(in srgb, var(--gz-text-muted) 70%, transparent); }
  .gz-calendar__day[data-selected] {
    border: var(--gz-border-thin) solid var(--gz-outline);
    background: var(--gz-shadow-plastic), var(--gz-reward); color: var(--gz-reward-text);
    box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 3px 0 var(--gz-reward-wall), 0 3px 0 var(--gz-border-thin) var(--gz-outline);
    translate: 0 -2px;
    animation: gz-jelly 420ms var(--gz-motion-ease-out);
  }
  .gz-calendar__day[data-marked]::after { content: ""; position: absolute; bottom: 3px; left: 50%; width: 6px; height: 6px; margin-left: -3px; border-radius: 50%; background: var(--gz-success); box-shadow: 0 0 0 1.5px var(--gz-surface); }
  .gz-calendar__day[data-selected][data-marked]::after { box-shadow: 0 0 0 1.5px var(--gz-reward); }
  .gz-calendar__day:disabled { color: color-mix(in srgb, var(--gz-text-muted) 55%, transparent); text-decoration: line-through; cursor: not-allowed; }
  @media (max-width: 380px) { .gz-calendar { padding: var(--gz-space-3); } .gz-calendar__row { grid-template-columns: repeat(7, 36px); } .gz-calendar__day { width: 34px; height: 34px; } }

  /* ---------- Game: rarity, item slots, stat bars ---------- */
  :where(:root, [data-palette], [data-theme]) {
    --gz-rarity-common: color-mix(in srgb, var(--gz-text-muted) 55%, var(--gz-surface));
    /* danger as text: pulled toward the text colour so it stays AA in light and dark palettes */
    --gz-danger-ink: color-mix(in srgb, var(--gz-danger) 78%, var(--gz-text));
    --gz-rarity-uncommon: var(--gz-success);
    --gz-rarity-rare: var(--gz-info);
    --gz-rarity-epic: #8e5bd0;
    --gz-rarity-legendary: var(--gz-reward);
  }
  .gz-sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
  .gz-rarity {
    display: inline-flex; align-items: center; height: 22px; padding: 0 8px;
    border: var(--gz-border-thin) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 75%, var(--gz-outline));
    border-radius: var(--gz-radius-full);
    background: color-mix(in srgb, var(--rarity, var(--gz-surface)) 24%, var(--gz-surface));
    color: var(--gz-text); font-size: var(--gz-font-size-xs); line-height: 1; white-space: nowrap;
  }
  .gz-slot {
    --slot: 64px;
    --edge: var(--rarity, var(--gz-outline-soft));
    position: relative; display: grid; place-items: center; flex-shrink: 0;
    width: var(--slot); height: var(--slot); padding: 0;
    border: var(--gz-border-thick) solid color-mix(in srgb, var(--edge) 80%, var(--gz-outline));
    border-radius: var(--gz-radius-md);
    background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 70%), var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
    color: var(--gz-text); font: inherit; cursor: pointer; user-select: none; -webkit-user-select: none;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), scale var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-slot[data-rarity="epic"], .gz-slot[data-rarity="legendary"] { box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--rarity) 30%, transparent), 0 0 14px color-mix(in srgb, var(--rarity) 45%, transparent); }
  .gz-slot:not([data-empty]):not([data-locked]):hover { translate: 0 -2px; scale: 1.04; }
  .gz-slot:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-slot[data-selected] { border-color: var(--gz-reward); box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-reward) 55%, transparent); translate: 0 -2px; }
  .gz-slot[data-grabbed] { opacity: 0.45; scale: 0.94; border-style: dashed; }
  .gz-slot[data-drop-target] { border-color: var(--gz-primary); border-style: dashed; box-shadow: var(--gz-shadow-well), 0 0 0 4px color-mix(in srgb, var(--gz-primary) 35%, transparent); scale: 1.06; }
  .gz-slot[data-empty] { cursor: default; }
  .gz-slot[data-locked] { cursor: not-allowed; border-style: dashed; background: repeating-linear-gradient(-45deg, transparent 0 6px, color-mix(in srgb, var(--gz-outline) 8%, transparent) 6px 12px), var(--gz-surface-sunken); color: color-mix(in srgb, var(--gz-text-muted) 70%, transparent); }
  .gz-slot__icon { display: grid; place-items: center; width: 72%; height: 72%; pointer-events: none; }
  .gz-slot__icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-slot__lock { width: 38%; height: 38%; }
  .gz-slot__placeholder { display: grid; place-items: center; width: 54%; height: 54%; opacity: 0.3; pointer-events: none; }
  .gz-slot__placeholder > * { width: 100%; height: 100%; }
  .gz-slot__qty { position: absolute; right: 4px; bottom: 2px; color: #fff; font-size: 14px; font-variant-numeric: tabular-nums; line-height: 1; paint-order: stroke; -webkit-text-stroke: 3px #2a1c12; pointer-events: none; }
  .gz-slot__corner { position: absolute; left: 3px; top: 3px; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 6px; background: var(--gz-outline); color: #fff; font-size: 11px; line-height: 16px; text-align: center; pointer-events: none; }
  .gz-slot__meter { position: absolute; left: 5px; right: 5px; bottom: 4px; height: 4px; border-radius: 99px; background: color-mix(in srgb, var(--gz-outline) 25%, transparent); pointer-events: none; }
  .gz-slot__meter::after { content: ""; position: absolute; inset: 0 auto 0 0; width: var(--meter); border-radius: inherit; background: var(--gz-success); }
  .gz-slot:has(.gz-slot__meter) .gz-slot__qty { bottom: 9px; }

  .gz-statbar { display: grid; gap: 4px; min-width: 0; }
  .gz-statbar__head { display: flex; align-items: center; gap: 6px; font-size: var(--gz-font-size-sm); }
  .gz-statbar__icon { display: grid; width: 18px; height: 18px; }
  .gz-statbar__icon > * { width: 100%; height: 100%; }
  .gz-statbar__label { color: var(--gz-text); }
  .gz-statbar__value { margin-left: auto; color: var(--gz-text-muted); font-variant-numeric: tabular-nums; }
  .gz-statbar__track { position: relative; height: 14px; overflow: hidden; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-statbar__fill { height: 100%; border-radius: inherit; background: linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%), var(--fill, var(--gz-success)); transition: width var(--gz-motion-slow) var(--gz-motion-ease-bounce); }

  /* ---------- Shared game board (inventory, character sheet, gallery) ---------- */
  .gz-inventory, .gz-character, .gz-gallery {
    display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--gz-space-3); min-width: 0; padding: var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 40%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text); font-family: var(--gz-font-family);
    box-shadow: inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent), 0 var(--gz-depth-lift) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline), 0 calc(var(--gz-depth-lift) + 10px) 16px -6px var(--gz-contact);
    margin-bottom: calc(var(--gz-depth-lift) + 4px);
  }
  .gz-inventory__head, .gz-gallery__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2) var(--gz-space-3); }
  .gz-inventory__title, .gz-gallery__title { font-size: var(--gz-font-size-lg); }
  .gz-inventory__cap { padding: 2px 10px; border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; }
  .gz-inventory__end { margin-left: auto; display: flex; gap: var(--gz-space-2); }
  .gz-inventory__tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2); }
  .gz-inventory__tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-inventory__tab, .gz-inventory__sort {
    display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px;
    border: var(--gz-border-thin) solid transparent; border-radius: var(--gz-radius-sm); background: transparent;
    color: var(--gz-text-muted); font: inherit; font-size: var(--gz-font-size-sm); cursor: pointer;
  }
  .gz-inventory__tab:hover { color: var(--gz-text); }
  .gz-inventory__tab[aria-selected="true"] { border-color: var(--gz-outline); background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-inventory__tab-icon { display: grid; width: 18px; height: 18px; }
  .gz-inventory__tab-icon > * { width: 100%; height: 100%; }
  .gz-inventory__sort { border-color: var(--gz-outline); background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); box-shadow: 0 3px 0 var(--gz-outline); }
  .gz-inventory__sort:active { translate: 0 2px; box-shadow: 0 1px 0 var(--gz-outline); }
  .gz-inventory__search { flex: 1 1 160px; max-width: 260px; min-height: 40px; }
  .gz-inventory__grid { display: grid; grid-template-columns: repeat(var(--cols, auto-fill), var(--slot)); gap: 8px; justify-content: start; }
  /* a fixed column count shrinks the slots on narrow screens instead of overflowing */
  .gz-inventory__grid[data-cols] { grid-template-columns: repeat(var(--cols), minmax(0, var(--slot))); }
  .gz-inventory__grid[data-cols] > .gz-slot, .gz-inventory__grid[data-cols] > * > .gz-slot { width: 100%; height: auto; aspect-ratio: 1; }
  .gz-inventory__grid[data-dragging] { cursor: grabbing; }
  .gz-inventory__empty { grid-column: 1 / -1; padding: var(--gz-space-4); color: var(--gz-text-muted); text-align: center; }
  .gz-inventory__ghost { position: fixed; z-index: 60; pointer-events: none; translate: -50% -50%; rotate: -6deg; scale: 1.12; box-shadow: var(--gz-shadow-well), 0 12px 18px -6px var(--gz-contact); }

  /* ---------- Item info ---------- */
  .gz-iteminfo {
    display: grid; align-content: start; gap: var(--gz-space-3); min-width: 0; padding: var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 18%, var(--gz-surface-top)) 0, var(--gz-surface) 46px);
    color: var(--gz-text); font-family: var(--gz-font-family); font-size: var(--gz-font-size-sm);
    box-shadow: inset 0 4px 0 color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 70%, transparent), 0 4px 0 var(--gz-outline);
    margin-bottom: 4px;
  }
  .gz-iteminfo[data-variant="card"] { max-width: 340px; }
  .gz-iteminfo[data-variant="compact"] { gap: var(--gz-space-2); width: 260px; padding: var(--gz-space-3); }
  .gz-iteminfo__head { display: flex; align-items: center; gap: var(--gz-space-3); }
  .gz-iteminfo__icon { display: grid; place-items: center; flex-shrink: 0; width: 56px; height: 56px; border: var(--gz-border-thin) solid color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 80%, var(--gz-outline)); border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-iteminfo[data-variant="compact"] .gz-iteminfo__icon { width: 44px; height: 44px; }
  .gz-iteminfo__icon > * { width: 76%; height: 76%; object-fit: contain; }
  .gz-iteminfo__titles { display: grid; gap: 4px; min-width: 0; }
  .gz-iteminfo__name { font-size: var(--gz-font-size-md); line-height: 1.25; }
  .gz-iteminfo__qty { color: var(--gz-text-muted); }
  .gz-iteminfo__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); }
  .gz-iteminfo__desc { color: var(--gz-text-muted); line-height: 1.45; }
  .gz-iteminfo__stats { display: grid; gap: 4px; margin: 0; padding: var(--gz-space-2) var(--gz-space-3); border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); }
  .gz-iteminfo__stat { display: flex; justify-content: space-between; gap: var(--gz-space-3); }
  .gz-iteminfo__stat dt { color: var(--gz-text-muted); }
  .gz-iteminfo__stat dd { margin: 0; font-variant-numeric: tabular-nums; }
  .gz-iteminfo__delta { margin-left: 6px; color: var(--gz-danger-ink); }
  .gz-iteminfo__delta[data-good] { color: var(--gz-success-text-on-surface, var(--gz-success)); }
  .gz-iteminfo__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--gz-space-2); }
  .gz-iteminfo__value { color: var(--gz-text); font-variant-numeric: tabular-nums; }
  .gz-iteminfo__actions { display: flex; flex-wrap: wrap; gap: var(--gz-space-2); margin-left: auto; }
  .gz-iteminfo__kbd { margin-left: 6px; padding: 0 5px; border-radius: 5px; background: rgb(0 0 0 / 0.12); font-size: 11px; }
  .gz-tooltip.gz-iteminfo-tip { max-width: none; padding: 0; border: 0; background: none; box-shadow: none; color: inherit; }

  /* ---------- Character sheet ---------- */
  .gz-character { max-width: 460px; }
  .gz-character[data-variant="compact"] { max-width: 300px; padding: var(--gz-space-3); gap: var(--gz-space-2); }
  .gz-character__top { display: flex; align-items: center; gap: var(--gz-space-4); }
  .gz-character__portrait {
    position: relative; display: grid; place-items: center; flex-shrink: 0; width: 96px; height: 96px;
    border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 70%, var(--gz-outline)); border-radius: var(--gz-radius-lg);
    background: radial-gradient(circle at 50% 35%, var(--gz-surface-top), var(--gz-page-sky, var(--gz-surface-sunken)));
    box-shadow: 0 4px 0 var(--gz-outline);
  }
  .gz-character[data-variant="compact"] .gz-character__portrait { width: 64px; height: 64px; }
  .gz-character__portrait > :not(.gz-character__level) { width: 84%; height: 84%; object-fit: contain; border-radius: inherit; }
  .gz-character__level { position: absolute; right: -10px; bottom: -10px; display: grid; place-items: center; min-width: 32px; height: 32px; padding: 0 6px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-shadow-plastic), var(--gz-reward); color: var(--gz-reward-text); font-size: var(--gz-font-size-sm); box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-character__id { display: grid; gap: 6px; flex: 1; min-width: 0; }
  .gz-character__name { margin: 0; font-size: var(--gz-font-size-xl, 22px); font-weight: var(--gz-font-weight-regular); line-height: 1.15; }
  .gz-character__title { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-character__bars { display: grid; gap: var(--gz-space-2); }
  .gz-character__status { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
  .gz-character__desc { color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); line-height: 1.45; }
  .gz-character__attrs { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 6px; margin: 0; }
  .gz-character__attr { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 6px 10px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); font-size: var(--gz-font-size-sm); }
  .gz-character__attr dt { display: inline-flex; align-items: center; gap: 6px; color: var(--gz-text-muted); }
  .gz-character__attr dt > svg { width: 16px; height: 16px; }
  .gz-character__attr dd { margin: 0; font-variant-numeric: tabular-nums; }
  .gz-character__bonus { margin-left: 4px; color: var(--gz-danger-ink); font-size: var(--gz-font-size-xs); }
  .gz-character__bonus[data-good] { color: var(--gz-success); }
  .gz-character__equip { display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(var(--slot) + 8px), 1fr)); gap: var(--gz-space-2); }
  .gz-character__equip-slot { display: grid; justify-items: center; gap: 4px; }
  .gz-character__equip-label { color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); }
  .gz-character__actions { display: flex; flex-wrap: wrap; gap: var(--gz-space-2); }

  /* ---------- Gallery ---------- */
  .gz-gallery__progress { display: grid; gap: 4px; flex: 1 1 180px; max-width: 280px; margin-left: auto; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-gallery__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--card), 1fr)); grid-auto-rows: 1fr; gap: var(--gz-space-3); }
  .gz-gallery__cell { display: grid; min-width: 0; }
  .gz-gallery__card {
    position: relative; display: grid; grid-template-rows: auto auto 1fr; justify-items: center; align-content: start; gap: 4px; width: 100%; height: var(--card-h, 100%); padding: var(--gz-space-3) var(--gz-space-2) var(--gz-space-2); overflow: hidden;
    border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 65%, var(--gz-outline)); border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 16%, var(--gz-surface-top)), var(--gz-surface) 70%);
    color: var(--gz-text); font: inherit; text-align: center; cursor: pointer;
    box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline);
    margin-bottom: 4px;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-gallery__card:hover:not([aria-disabled]) { translate: 0 -3px; }
  .gz-gallery__card:active:not([aria-disabled]) { translate: 0 2px; box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 2px 0 var(--gz-outline); }
  .gz-gallery__card:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-gallery__card[data-locked] { border-style: dashed; background: var(--gz-surface-sunken); cursor: default; box-shadow: var(--gz-shadow-well); }
  .gz-gallery__art { display: grid; place-items: center; width: var(--art, 74%); aspect-ratio: 1; }
  .gz-gallery__art > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-gallery__card[data-locked] .gz-gallery__art > * { filter: brightness(0); opacity: 0.28; }
  .gz-gallery__name { font-size: var(--gz-font-size-sm); line-height: 1.25; }
  .gz-gallery__caption { color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); }
  .gz-gallery__badge { position: absolute; right: 6px; top: 6px; padding: 1px 7px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-reward); color: var(--gz-reward-text); font-size: 11px; }
  .gz-gallery__viewer { justify-items: center; text-align: center; max-width: 420px; }
  .gz-gallery__stage { display: grid; place-items: center; width: 220px; max-width: 70vw; aspect-ratio: 1; border-radius: var(--gz-radius-xl); background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--rarity, var(--gz-reward)) 40%, transparent), transparent 68%); }
  .gz-gallery__stage > * { width: 78%; height: 78%; object-fit: contain; animation: gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out); }
  .gz-gallery__stage[data-locked] > * { filter: brightness(0); opacity: 0.3; }
  .gz-gallery__vname { margin: 0; font-size: var(--gz-font-size-xl, 22px); font-weight: var(--gz-font-weight-regular); }
  .gz-gallery__vmeta { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-gallery__vdesc { margin: 0; color: var(--gz-text-muted); }
  .gz-gallery__vnav { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--gz-space-2); width: 100%; }
  .gz-gallery__count { color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; }

  /* ---------- Collectible card (ItemCard), hand and grid ---------- */
  .gz-tcard {
    --card-w: 240px;
    --element: var(--gz-reward);
    --frame: color-mix(in srgb, var(--element) 55%, var(--gz-surface-top));
    position: relative; flex-shrink: 0; width: min(var(--card-w), 100%); aspect-ratio: 5 / 7;
    container-type: inline-size; perspective: 900px; outline: none;
    color: var(--gz-text); font-family: var(--gz-font-family); text-align: left;
    -webkit-tap-highlight-color: transparent;
    transition: translate var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-tcard[role="button"] { cursor: pointer; }
  .gz-tcard[role="button"]:hover:not([data-disabled]) { translate: 0 -4px; }
  .gz-tcard:focus-visible .gz-tcard__face { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-tcard[data-selected] { translate: 0 -8px; }
  .gz-tcard[data-selected] .gz-tcard__front { box-shadow: inset 0 0 0 1.2cqw var(--rarity, transparent), 0 0 0 1.6cqw var(--gz-reward), 0 3cqw 0 var(--gz-outline), 0 8cqw 10cqw -4cqw var(--gz-contact); }
  .gz-tcard[data-disabled] { opacity: 0.55; filter: grayscale(0.6); cursor: not-allowed; }
  .gz-tcard__inner {
    position: relative; width: 100%; height: 100%; transform-style: preserve-3d;
    transform: rotateX(var(--rx, 0deg)) rotateY(calc(var(--ry, 0deg) + var(--flip, 0deg)));
    transition: transform 520ms var(--gz-motion-ease-bounce);
  }
  .gz-tcard[data-active] .gz-tcard__inner { transition: transform 90ms linear; }
  .gz-tcard[data-flipped] { --flip: 180deg; }
  .gz-tcard__face { position: absolute; inset: 0; overflow: hidden; border-radius: 6cqw; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
  /* Hide the face we are not looking at halfway through the flip. backface-visibility alone is not reliable in every engine. */
  .gz-tcard__face { transition: visibility 0s linear 260ms; }
  .gz-tcard__back, .gz-tcard[data-flipped] .gz-tcard__front { visibility: hidden; }
  .gz-tcard[data-flipped] .gz-tcard__back { visibility: visible; }
  .gz-tcard__front {
    display: grid; grid-template-rows: auto auto auto 1fr auto; gap: 2cqw; padding: 3.4cqw;
    border: 1.6cqw solid var(--gz-outline);
    background:
      radial-gradient(120% 60% at 20% 0%, rgb(255 255 255 / 0.55), transparent 60%),
      linear-gradient(160deg, var(--frame), color-mix(in srgb, var(--element) 75%, var(--gz-outline)) 140%);
    box-shadow: inset 0 0 0 1.2cqw color-mix(in srgb, var(--rarity, transparent) 85%, transparent), 0 3cqw 0 var(--gz-outline), 0 8cqw 10cqw -4cqw var(--gz-contact);
  }
  .gz-tcard__head { display: flex; align-items: center; gap: 2cqw; min-width: 0; padding: 1.4cqw 2.8cqw; border: 0.9cqw solid var(--gz-outline); border-radius: 3.4cqw; background: linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface)); box-shadow: 0 1cqw 0 color-mix(in srgb, var(--gz-outline) 70%, transparent); }
  .gz-tcard__name { flex: 1; min-width: 0; overflow: hidden; font-size: 6.8cqw; line-height: 1.15; text-overflow: ellipsis; white-space: nowrap; }
  .gz-tcard__stat { display: inline-flex; align-items: baseline; gap: 1cqw; font-size: 7cqw; font-variant-numeric: tabular-nums; line-height: 1; }
  .gz-tcard__stat small { color: var(--gz-text-muted); font-size: 3.8cqw; }
  .gz-tcard__art {
    position: relative; display: grid; place-items: center; aspect-ratio: 4 / 3;
    border: 1.2cqw solid var(--gz-outline); border-radius: 3.6cqw;
    background: radial-gradient(circle at 50% 42%, rgb(255 255 255 / 0.85), color-mix(in srgb, var(--element) 30%, var(--gz-surface-top)) 70%);
    box-shadow: inset 0 -1.6cqw 0 color-mix(in srgb, var(--element) 25%, transparent);
  }
  .gz-tcard__art > :not(.gz-tcard__badge) { width: 70%; height: 82%; object-fit: contain; }
  .gz-tcard__art > img { width: 100%; height: 100%; object-fit: cover; border-radius: 2.4cqw; }
  .gz-tcard__badge { position: absolute; right: 2cqw; top: 2cqw; padding: 0.6cqw 2.4cqw; border: 0.8cqw solid var(--gz-outline); border-radius: 99px; background: var(--gz-reward); color: var(--gz-reward-text); font-size: 3.8cqw; }
  .gz-tcard__type { display: flex; align-items: center; justify-content: space-between; gap: 2cqw; padding: 0.8cqw 2.6cqw; border-radius: 99px; background: color-mix(in srgb, var(--gz-surface-top) 82%, transparent); font-size: 4cqw; color: var(--gz-text); }
  .gz-tcard__element { display: inline-flex; align-items: center; gap: 1cqw; padding: 0.2cqw 2cqw; border: 0.6cqw solid var(--gz-outline); border-radius: 99px; background: color-mix(in srgb, var(--element) 30%, var(--gz-surface-top)); font-size: 3.6cqw; }
  .gz-tcard__element > svg { width: 4cqw; height: 4cqw; }
  .gz-tcard__body { display: grid; align-content: start; gap: 2cqw; min-height: 0; overflow: hidden; padding: 2.6cqw 3cqw; border: 0.9cqw solid var(--gz-outline); border-radius: 3.4cqw; background: var(--gz-surface); font-size: 4.2cqw; line-height: 1.32; }
  .gz-tcard__body--empty { background: color-mix(in srgb, var(--gz-surface) 70%, transparent); }
  .gz-tcard__ability { display: grid; gap: 0.6cqw; }
  .gz-tcard__ability + .gz-tcard__ability { padding-top: 1.6cqw; border-top: 0.6cqw dashed color-mix(in srgb, var(--gz-outline) 30%, transparent); }
  .gz-tcard__ability-head { display: flex; align-items: center; gap: 1.6cqw; }
  .gz-tcard__cost { display: inline-grid; place-items: center; min-width: 6cqw; height: 6cqw; padding: 0 1.4cqw; border: 0.7cqw solid var(--gz-outline); border-radius: 99px; background: color-mix(in srgb, var(--element) 35%, var(--gz-surface-top)); font-size: 3.8cqw; }
  .gz-tcard__cost > svg { width: 4.2cqw; height: 4.2cqw; }
  .gz-tcard__ability-name { flex: 1; min-width: 0; font-size: 5cqw; }
  .gz-tcard__ability-value { font-size: 6.2cqw; font-variant-numeric: tabular-nums; line-height: 1; }
  .gz-tcard__ability-text { color: var(--gz-text-muted); }
  .gz-tcard__flavor { padding-top: 1.4cqw; border-top: 0.6cqw dashed color-mix(in srgb, var(--gz-outline) 30%, transparent); color: var(--gz-text-muted); font-size: 3.7cqw; font-style: italic; }
  .gz-tcard__foot { display: flex; align-items: center; gap: 2cqw; padding: 0 1.4cqw; color: color-mix(in srgb, var(--gz-text) 85%, var(--element)); font-size: 3.3cqw; line-height: 1.2; }
  .gz-tcard__set { margin-left: auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .gz-tcard__gem { width: 3.4cqw; height: 3.4cqw; border: 0.6cqw solid var(--gz-outline); background: var(--rarity, var(--gz-surface)); rotate: 45deg; }
  /* foil and glare */
  .gz-tcard__foil, .gz-tcard__glare { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; }
  .gz-tcard[data-foil="holo"] .gz-tcard__foil {
    background: linear-gradient(115deg, transparent 18%, rgb(255 90 200 / 0.55) 32%, rgb(90 220 255 / 0.55) 44%, rgb(255 236 90 / 0.55) 56%, rgb(140 255 160 / 0.5) 66%, transparent 80%) var(--mx, 30%) var(--my, 30%) / 260% 260%;
    mix-blend-mode: color-dodge; opacity: 0.35; animation: gz-foil 6s ease-in-out infinite alternate;
  }
  .gz-tcard[data-foil="shimmer"] .gz-tcard__foil { background: linear-gradient(105deg, transparent 38%, rgb(255 255 255 / 0.7) 50%, transparent 62%) var(--mx, 0%) 0 / 300% 100%; mix-blend-mode: soft-light; opacity: 0.6; animation: gz-foil 5s ease-in-out infinite alternate; }
  .gz-tcard[data-active] .gz-tcard__foil { animation: none; opacity: 0.8; }
  .gz-tcard__glare { background: radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgb(255 255 255 / 0.5), transparent 46%); opacity: 0; transition: opacity var(--gz-motion-base) ease-out; mix-blend-mode: overlay; }
  .gz-tcard[data-active] .gz-tcard__glare { opacity: 1; }
  @keyframes gz-foil { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }
  /* back */
  .gz-tcard__back { transform: rotateY(180deg); border: 1.6cqw solid var(--gz-outline); background: var(--gz-primary); box-shadow: 0 3cqw 0 var(--gz-outline); }
  .gz-tcard__back-art { position: absolute; inset: 3cqw; display: grid; place-items: center; border: 1cqw solid color-mix(in srgb, var(--gz-primary-text) 55%, transparent); border-radius: 4cqw; background: radial-gradient(circle, color-mix(in srgb, var(--gz-primary-text) 22%, transparent) 1.2cqw, transparent 1.4cqw) 0 0 / 8cqw 8cqw, linear-gradient(160deg, color-mix(in srgb, var(--gz-primary) 80%, #fff), var(--gz-primary-wall)); }
  .gz-tcard__back-mark { width: 34cqw; aspect-ratio: 1; border: 1.6cqw solid var(--gz-outline); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--gz-reward) 40%, color-mix(in srgb, var(--gz-reward) 70%, var(--gz-outline)) 100%); box-shadow: 0 2cqw 0 var(--gz-outline); }
  /* not collected */
  .gz-tcard[data-unowned] .gz-tcard__front { background: var(--gz-surface-sunken); border-style: dashed; box-shadow: none; }
  .gz-tcard[data-unowned] .gz-tcard__art > * { filter: brightness(0); opacity: 0.3; }
  .gz-tcard[data-unowned] .gz-tcard__head, .gz-tcard[data-unowned] .gz-tcard__type { color: var(--gz-text-muted); }

  .gz-hand { container-type: inline-size; display: flex; justify-content: center; width: 100%; padding: 12% 0 3%; }
  .gz-hand__slot {
    --hand-card: min(var(--card-w), calc(86cqw / (1 + (var(--n, 5) - 1) * (1 - var(--overlap)))));
    flex-shrink: 0; width: var(--hand-card); margin-left: calc(var(--hand-card) * var(--overlap) * -1);
    rotate: var(--a); translate: 0 var(--lift); transform-origin: 50% 130%;
    transition: translate var(--gz-motion-base) var(--gz-motion-ease-bounce), rotate var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-hand__slot:first-child { margin-left: 0; }
  .gz-hand__slot > .gz-tcard { --card-w: var(--hand-card); width: 100%; }
  .gz-hand__slot:hover, .gz-hand__slot:focus-within, .gz-hand__slot[data-selected] { z-index: 99 !important; translate: 0 calc(var(--lift) - 18%); rotate: calc(var(--a) * 0.4); }
  .gz-cardgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(var(--card-w), 100%), 1fr)); justify-items: center; gap: var(--gz-space-4) var(--gz-space-3); padding-bottom: 12px; }
  .gz-cardgrid__cell { display: grid; justify-items: center; width: 100%; min-width: 0; }

  /* ---------- GameMap and MiniMap ---------- */
  .gz-map, .gz-minimap {
    --gz-map-fog: color-mix(in srgb, var(--gz-surface-sunken) 70%, #9fb3c8);
    --gz-map-cloud: color-mix(in srgb, #fff 88%, var(--gz-surface));
    --gz-map-water: #8cc6dc;
    --gz-map-halo: color-mix(in srgb, var(--gz-surface-top) 92%, #fff);
  }
  .gz-map {
    position: relative; overflow: hidden; width: 100%; min-height: 260px;
    border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: var(--gz-map-water); box-shadow: 0 5px 0 var(--gz-outline), 0 12px 18px -8px var(--gz-contact);
    font-family: var(--gz-font-family); color: var(--gz-text); isolation: isolate;
  }
  .gz-map__viewport { position: absolute; inset: 0; overflow: hidden; cursor: grab; touch-action: none; outline: none; user-select: none; -webkit-user-select: none; }
  .gz-map__viewport[data-moving] { cursor: grabbing; }
  .gz-map__viewport[data-gestures="cooperative"] { touch-action: pan-x pan-y; }
  .gz-map__hint { position: absolute; z-index: 11; inset: 0; display: grid; place-items: center; padding: 16px; background: rgb(0 0 0 / 0.42); color: #fff; font-size: 18px; text-align: center; pointer-events: none; animation: gz-map-pop 160ms ease-out; }
  @keyframes gz-map-pop { from { opacity: 0; } }
  .gz-map__viewport:focus-visible { box-shadow: inset 0 0 0 1px var(--gz-text); }
  .gz-map__world, .gz-minimap__world { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; }
  .gz-map__world { transition: transform 360ms var(--gz-motion-ease-out); }
  .gz-map__viewport[data-moving] .gz-map__world { transition: none; }
  .gz-map__bg, .gz-map__shapes { position: absolute; inset: 0; width: 100%; height: 100%; }
  .gz-map__bg > img, .gz-map__bg > svg { display: block; width: 100%; height: 100%; }
  .gz-map__bg > img { object-fit: cover; -webkit-user-drag: none; }
  .gz-map__shapes { overflow: visible; pointer-events: none; }
  .gz-map__region { fill: color-mix(in srgb, var(--rc) 10%, transparent); stroke: color-mix(in srgb, var(--rc) 55%, transparent); stroke-width: 2px; stroke-dasharray: 8 8; vector-effect: non-scaling-stroke; }
  .gz-map__path { fill: none; stroke: var(--pc); stroke-width: var(--pw); stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; filter: drop-shadow(0 1.5px 0 var(--gz-outline)); }
  .gz-map__path[data-dashed] { stroke-dasharray: 2 12; stroke-width: calc(var(--pw) + 2px); animation: gz-map-march 1.2s linear infinite; }
  @keyframes gz-map-march { to { stroke-dashoffset: -28; } }
  .gz-map__fog { stroke: var(--gz-map-cloud); stroke-width: 6px; vector-effect: non-scaling-stroke; filter: drop-shadow(0 3px 0 color-mix(in srgb, var(--gz-outline) 35%, transparent)); }
  /* region names: big text with a halo, no box (they give way to pins) */
  .gz-map__region-name {
    position: absolute; transform-origin: 0 0; transform: scale(calc(1 / var(--z))) rotate(var(--cr, 0deg)) translate(-50%, -50%);
    color: color-mix(in srgb, var(--gz-text) 78%, transparent); font-size: 17px; letter-spacing: 0.06em; white-space: nowrap; pointer-events: none;
    paint-order: stroke fill; -webkit-text-stroke: 4px var(--gz-map-halo); text-shadow: 0 1px 0 var(--gz-map-halo);
  }
  .gz-map__region-name[data-fog] { padding: 1px 12px; border: 2px dashed var(--gz-outline); border-radius: 99px; background: var(--gz-map-cloud); color: var(--gz-text-muted); -webkit-text-stroke: 0; letter-spacing: 0.02em; }
  /* pins: small teardrops; the label sits beside the pin */
  .gz-map__marker, .gz-map__cluster, .gz-map__waypoint {
    position: absolute; z-index: 1; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit;
    transform-origin: 0 0; -webkit-tap-highlight-color: transparent;
  }
  .gz-map__marker { display: block; width: 30px; height: 38px; transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--cr, 0deg)) translate(-50%, -100%); cursor: pointer; }
  span.gz-map__marker { cursor: default; }
  .gz-map__marker:hover, .gz-map__marker:focus-visible { z-index: 4; }
  .gz-map__marker[data-selected] { z-index: 5; }
  .gz-map__pin {
    position: absolute; left: 1px; top: 1px; display: block; width: 28px; height: 28px;
    border: 2.5px solid var(--gz-outline); border-radius: 50% 50% 50% 4px; rotate: -45deg; transform-origin: 50% 50%;
    background: radial-gradient(circle at 35% 30%, #fff8 0 16%, transparent 44%), var(--kc);
    box-shadow: -1.5px 2.5px 0 var(--gz-outline);
    transition: scale var(--gz-motion-base) var(--gz-motion-ease-bounce), translate var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-map__pin-icon { position: absolute; inset: 3px; display: grid; place-items: center; rotate: 45deg; }
  .gz-map__pin-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-map__alert { position: absolute; right: -5px; top: -5px; width: 12px; height: 12px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-danger); rotate: 45deg; }
  .gz-map__marker:hover .gz-map__pin, .gz-map__marker:focus-visible .gz-map__pin { translate: 0 -3px; }
  .gz-map__marker[data-selected] .gz-map__pin { scale: 1.35; translate: 0 -6px; box-shadow: -1.5px 2.5px 0 var(--gz-outline), 0 0 0 3px var(--gz-reward); }
  .gz-map__marker:focus-visible .gz-map__pin { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-map__label {
    position: absolute; top: 6px; padding: 0 3px; font-size: 13.5px; line-height: 20px; white-space: nowrap; pointer-events: none;
    color: color-mix(in srgb, var(--kc) 30%, var(--gz-text)); paint-order: stroke fill; -webkit-text-stroke: 3.5px var(--gz-map-halo);
  }
  .gz-map__label[data-side="right"] { left: calc(100% - 2px); }
  .gz-map__label[data-side="left"] { right: calc(100% - 2px); }
  .gz-map__label[data-hidden] { display: none; }
  .gz-map__marker:hover .gz-map__label[data-hidden], .gz-map__marker:focus-visible .gz-map__label[data-hidden] {
    display: block; padding: 0 8px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-top); -webkit-text-stroke: 0; box-shadow: 0 2px 0 var(--gz-outline);
  }
  .gz-map__marker[data-selected] .gz-map__label { top: 0; font-size: 15px; }
  .gz-map__cluster {
    display: grid; place-items: center; min-width: 34px; height: 34px; padding: 0 8px;
    transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--cr, 0deg)) translate(-50%, -50%);
    border: 2.5px solid var(--gz-outline); border-radius: 99px; background: var(--kc); color: var(--gz-text);
    box-shadow: 0 2.5px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--kc) 35%, transparent); font-size: 15px; font-variant-numeric: tabular-nums; cursor: pointer;
  }
  .gz-map__cluster .gz-map__alert { rotate: 0deg; right: -3px; top: -3px; }
  .gz-map__cluster:hover { z-index: 4; }
  .gz-map__cluster:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-map__waypoint { z-index: 3; width: 32px; height: 40px; transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--cr, 0deg)) translate(-25%, -96%); pointer-events: none; }
  .gz-map__waypoint > svg { width: 100%; height: 100%; filter: drop-shadow(0 2px 0 rgb(0 0 0 / 0.2)); }
  .gz-map__player {
    position: absolute; z-index: 2; width: 34px; height: 34px; pointer-events: none;
    transform-origin: 0 0; transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--heading)) translate(-50%, -50%);
  }
  .gz-map__player > svg, .gz-map__player-icon { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 2px 0 rgb(0 0 0 / 0.25)); }
  .gz-map__player-icon { display: grid; place-items: center; border: 3px solid var(--gz-outline); border-radius: 50%; background: var(--gz-reward); }
  .gz-map__player-icon > * { width: 76%; height: 76%; object-fit: contain; }
  .gz-map__player-ring { position: absolute; inset: -10px; border: 3px solid var(--gz-reward); border-radius: 50%; opacity: 0; animation: gz-map-ping 2s ease-out infinite; }
  @keyframes gz-map-ping { 0% { opacity: 0.9; scale: 0.4; } 100% { opacity: 0; scale: 1.4; } }

  /* top bar: search pill and filter chips */
  .gz-map__top { position: absolute; z-index: 10; left: 12px; right: 12px; top: 12px; display: flex; align-items: flex-start; gap: 8px; pointer-events: none; }
  .gz-map__top > * { pointer-events: auto; }
  .gz-map__search { position: relative; z-index: 2; flex: 0 0 min(320px, 100%); }
  .gz-map__search input {
    width: 100%; height: 46px; padding: 0 40px 0 42px; border: 2.5px solid var(--gz-outline); border-radius: 99px;
    background: var(--gz-surface-top); color: var(--gz-text); font: inherit; font-size: 15px; box-shadow: 0 3px 0 var(--gz-outline), 0 6px 12px -6px var(--gz-contact); outline: none;
  }
  .gz-map__search input::-webkit-search-cancel-button { display: none; }
  .gz-map__search input:focus-visible { box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 1px var(--gz-text); }
  .gz-map__search-icon { position: absolute; z-index: 1; left: 14px; top: 50%; width: 20px; height: 20px; translate: 0 -50%; color: var(--gz-text-muted); pointer-events: none; }
  .gz-map__search-clear { position: absolute; right: 8px; top: 50%; width: 30px; height: 30px; translate: 0 -50%; border: 0; border-radius: 50%; background: none; color: var(--gz-text-muted); font: inherit; font-size: 22px; line-height: 1; cursor: pointer; }
  .gz-map__search-clear:hover { background: var(--gz-surface-sunken); }
  .gz-map__results { position: absolute; left: 0; right: 0; top: calc(100% + 6px); display: grid; margin: 0; padding: 6px; list-style: none; border: 2.5px solid var(--gz-outline); border-radius: 18px; background: var(--gz-surface-top); box-shadow: 0 3px 0 var(--gz-outline), 0 10px 18px -8px var(--gz-contact); }
  .gz-map__results [role="option"] { display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 12px; cursor: pointer; }
  .gz-map__results [role="option"]:hover, .gz-map__results [data-active] { background: var(--gz-surface-sunken); }
  .gz-map__results-icon { display: grid; flex-shrink: 0; place-items: center; width: 30px; height: 30px; padding: 4px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--kc); }
  .gz-map__results-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-map__results-text { display: grid; min-width: 0; line-height: 1.25; }
  .gz-map__results-text small { color: var(--gz-text-muted); font-size: 12.5px; }
  .gz-map__results-empty { padding: 8px; color: var(--gz-text-muted); }
  .gz-map__chips { display: flex; flex: 1 1 auto; gap: 6px; min-width: 0; padding: 4px 2px 6px; overflow-x: auto; scrollbar-width: none; mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent); }
  .gz-map__chips::-webkit-scrollbar { display: none; }
  .gz-map__chip {
    display: inline-flex; flex-shrink: 0; align-items: center; gap: 6px; height: 36px; padding: 0 12px 0 5px; border: 2px solid var(--gz-outline); border-radius: 99px;
    background: var(--gz-surface-top); color: var(--gz-text); font: inherit; font-size: 14px; box-shadow: 0 2.5px 0 var(--gz-outline); cursor: pointer;
  }
  .gz-map__chip[aria-pressed="false"] { background: color-mix(in srgb, var(--gz-surface-top) 75%, transparent); color: var(--gz-text-muted); text-decoration: line-through; text-decoration-thickness: 2px; }
  .gz-map__chip[aria-pressed="false"] .gz-map__chip-icon { filter: grayscale(1); opacity: 0.5; }
  .gz-map__chip:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-map__chip-icon { display: grid; place-items: center; width: 26px; height: 26px; padding: 3px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--kc); }
  .gz-map__chip-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-map[data-layout="narrow"] .gz-map__top { flex-direction: column; align-items: stretch; gap: 4px; }
  .gz-map[data-layout="narrow"] .gz-map__search { flex: none; }
  .gz-map[data-layout="narrow"] .gz-map__chip { height: 32px; font-size: 13px; }
  .gz-map[data-layout="narrow"] .gz-map__chip-icon { width: 22px; height: 22px; }

  /* place panel: side panel on wide maps, bottom sheet on narrow ones */
  .gz-map__panel {
    position: absolute; z-index: 9; display: flex; flex-direction: column; gap: 10px; overflow: auto; padding: 16px;
    border: 2.5px solid var(--gz-outline); background: var(--gz-surface-top); box-shadow: 0 4px 0 var(--gz-outline), 0 14px 24px -10px var(--gz-contact);
    overscroll-behavior: contain; cursor: auto; user-select: text; -webkit-user-select: text;
    transition: translate 260ms var(--gz-motion-ease-out);
  }
  .gz-map[data-layout="wide"] .gz-map__panel { left: 12px; top: 70px; bottom: 12px; width: min(340px, 45%); border-radius: 22px; animation: gz-map-panel-in 260ms var(--gz-motion-ease-out); }
  .gz-map[data-layout="wide"] .gz-map__top .gz-map__search { flex-basis: min(340px, 45%); }
  .gz-map[data-layout="narrow"] .gz-map__panel { left: -2.5px; right: -2.5px; bottom: -2.5px; max-height: min(50%, 230px); padding-top: 6px; border-radius: 22px 22px 0 0; animation: gz-map-sheet-in 280ms var(--gz-motion-ease-out); }
  @keyframes gz-map-panel-in { from { translate: -24px 0; opacity: 0; } }
  @keyframes gz-map-sheet-in { from { translate: 0 100%; } }
  .gz-map__handle { display: grid; place-items: center; flex-shrink: 0; height: 18px; margin: 0 -16px; cursor: grab; touch-action: none; }
  .gz-map__handle > span { width: 40px; height: 5px; border-radius: 99px; background: color-mix(in srgb, var(--gz-text-muted) 55%, transparent); }
  .gz-map__panel-close { position: absolute; right: 10px; top: 10px; z-index: 1; display: grid; place-items: center; width: 32px; height: 32px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-top); color: var(--gz-text); font: inherit; font-size: 20px; line-height: 1; cursor: pointer; box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-map[data-layout="narrow"] .gz-map__panel-close { top: 14px; }
  .gz-map__panel-close:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-map__panel-image { overflow: hidden; flex-shrink: 0; height: 140px; margin: -16px -16px 0; border-bottom: 2.5px solid var(--gz-outline); background: var(--gz-surface-sunken); }
  .gz-map__panel-image > img, .gz-map__panel-image > svg { display: block; width: 100%; height: 100%; object-fit: cover; }
  .gz-map__panel-head { display: flex; align-items: center; gap: 12px; padding-right: 36px; }
  .gz-map__panel-icon { display: grid; flex-shrink: 0; place-items: center; width: 46px; height: 46px; padding: 6px; border: 2.5px solid var(--gz-outline); border-radius: 14px; background: var(--kc); box-shadow: 0 2.5px 0 var(--gz-outline); }
  .gz-map__panel-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-map__panel-title { display: grid; min-width: 0; line-height: 1.2; }
  .gz-map__panel-title h3 { margin: 0; font-size: 20px; font-weight: inherit; }
  .gz-map__panel-title small { color: var(--gz-text-muted); font-size: 13.5px; }
  .gz-map__panel-sub { color: var(--gz-text-muted); font-size: 14px; }
  .gz-map__panel-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .gz-map__panel-desc { padding-top: 10px; border-top: 2px dashed color-mix(in srgb, var(--gz-outline) 25%, transparent); color: var(--gz-text); font-size: 14.5px; line-height: 1.45; }

  /* controls: "find me" and a zoom pill, bottom right */
  .gz-map__controls { position: absolute; z-index: 7; right: 12px; bottom: 12px; display: grid; justify-items: center; gap: 10px; transition: bottom 260ms var(--gz-motion-ease-out); }
  .gz-map__fab, .gz-map__zoom { border: 2.5px solid var(--gz-outline); background: var(--gz-surface-top); box-shadow: 0 3px 0 var(--gz-outline), 0 6px 12px -6px var(--gz-contact); }
  .gz-map__fab { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border-radius: 50%; color: var(--gz-info, var(--gz-text)); cursor: pointer; }
  .gz-map__fab > svg { width: 24px; height: 24px; }
  .gz-map__zoom { display: grid; overflow: hidden; border-radius: 14px; }
  .gz-map__zoom > button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; background: none; color: var(--gz-text); font: inherit; font-size: 22px; line-height: 1; cursor: pointer; }
  .gz-map__zoom > button + button { border-top: 2px solid color-mix(in srgb, var(--gz-outline) 25%, transparent); }
  .gz-map__fab:hover, .gz-map__zoom > button:hover:not(:disabled) { background: var(--gz-surface-sunken); }
  .gz-map__zoom > button:disabled { opacity: 0.4; cursor: not-allowed; }
  .gz-map__fab:active, .gz-map__zoom > button:active:not(:disabled) { translate: 0 1px; }
  .gz-map__fab:focus-visible, .gz-map__zoom > button:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -3px; }
  .gz-map__scale-wrap { position: absolute; z-index: 6; left: 14px; bottom: 12px; transition: bottom 260ms var(--gz-motion-ease-out), left 260ms var(--gz-motion-ease-out); pointer-events: none; }
  .gz-map__scale { display: grid; justify-items: start; gap: 2px; font-size: 12px; color: var(--gz-text); paint-order: stroke fill; -webkit-text-stroke: 3px var(--gz-map-halo); }
  .gz-map__scale-bar { height: 7px; border: 2px solid var(--gz-outline); border-top: 0; background: none; box-shadow: 0 1px 0 var(--gz-map-halo); }

  /* minimap */
  .gz-minimap { position: relative; flex-shrink: 0; width: var(--mm); height: var(--mm); font-family: var(--gz-font-family); color: var(--gz-text); }
  .gz-minimap__view {
    position: absolute; inset: 0; display: block; overflow: hidden; margin: 0; padding: 0; border: 4px solid var(--gz-outline); border-radius: 50%;
    background: var(--gz-map-water); box-shadow: 0 4px 0 var(--gz-outline), inset 0 0 0 3px color-mix(in srgb, #fff 55%, transparent), 0 10px 16px -6px var(--gz-contact);
    font: inherit; color: inherit; isolation: isolate;
  }
  .gz-minimap[data-shape="square"] .gz-minimap__view { border-radius: var(--gz-radius-lg); }
  button.gz-minimap__view { cursor: pointer; }
  button.gz-minimap__view:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-minimap__world { transition: transform 240ms linear; }
  .gz-minimap__north { position: absolute; inset: 0; rotate: var(--a); pointer-events: none; transition: rotate 240ms linear; }
  .gz-minimap__north > span { position: absolute; left: 50%; top: -8px; display: grid; place-items: center; width: 24px; height: 24px; translate: -50% 0; rotate: calc(var(--a) * -1); border: 2.5px solid var(--gz-outline); border-radius: 50%; background: var(--gz-danger); color: var(--gz-danger-text); font-size: 13px; line-height: 1; box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-minimap__zoom { position: absolute; right: -6px; bottom: 2px; display: grid; gap: 4px; }
  .gz-minimap__zoom button {
    display: grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 2.5px solid var(--gz-outline); border-radius: 50%;
    background: var(--gz-surface-top); color: var(--gz-text); font: inherit; font-size: 18px; line-height: 1; box-shadow: 0 2.5px 0 var(--gz-outline); cursor: pointer;
  }
  .gz-minimap__zoom button:hover:not(:disabled) { background: var(--gz-surface-sunken); }
  .gz-minimap__zoom button:disabled { opacity: 0.5; cursor: not-allowed; }
  .gz-minimap__zoom button:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-minimap__region { position: absolute; z-index: 3; left: 50%; bottom: -10px; max-width: 110%; overflow: hidden; translate: -50% 0; padding: 1px 10px; border: 2.5px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-top); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; box-shadow: 0 2px 0 var(--gz-outline); pointer-events: none; }
  .gz-minimap__arrow { position: absolute; z-index: 2; width: 24px; height: 24px; translate: -50% -50%; pointer-events: none; }
  .gz-minimap__arrow-tip { position: absolute; inset: 0; rotate: var(--a); }
  .gz-minimap__arrow-tip::before { content: ""; position: absolute; left: 50%; top: -8px; translate: -50% 0; border: 7px solid transparent; border-bottom: 9px solid var(--gz-outline); border-top: 0; }
  .gz-minimap__arrow-icon { position: absolute; inset: 0; display: grid; place-items: center; padding: 3px; border: 2.5px solid var(--gz-outline); border-radius: 50%; background: var(--kc); }
  .gz-minimap__arrow-icon > * { width: 100%; height: 100%; object-fit: contain; }

  /* ---------- Price tag (economy-core) ---------- */
  .gz-price { display: inline-flex; align-items: center; gap: 0.3em; font-size: 15px; font-variant-numeric: tabular-nums; line-height: 1; white-space: nowrap; }
  .gz-price[data-size="sm"] { font-size: 13px; }
  .gz-price[data-size="lg"] { font-size: 19px; }
  .gz-price__icon { display: inline-grid; place-items: center; width: 1.35em; height: 1.35em; flex-shrink: 0; }
  .gz-price__icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-price__was { color: var(--gz-text-muted); font-size: 0.82em; text-decoration-thickness: 2px; }
  .gz-price[data-short] .gz-price__amount { color: var(--gz-danger-ink); }

  /* ---------- economy: CurrencyBar and PurchaseDialog ---------- */

  /* CurrencyBar */
  .gz-currency-bar { --cb-fs: 16px; display: flex; flex-wrap: wrap; gap: var(--gz-space-3); align-items: center; max-width: 100%; }
  .gz-currency-bar[data-size="sm"] { --cb-fs: 14px; gap: var(--gz-space-2); }
  .gz-currency-bar[data-size="lg"] { --cb-fs: 20px; gap: var(--gz-space-4); }
  .gz-currency-bar[data-orientation="vertical"] { flex-direction: column; flex-wrap: nowrap; align-items: stretch; width: max-content; }
  .gz-currency { position: relative; display: inline-flex; align-items: center; gap: 2px; min-width: 0; max-width: 100%; min-height: 2.75em; padding: 0 0.4em 0 0; font-size: var(--cb-fs); font-family: var(--gz-font-family); line-height: 1.2; color: var(--gz-text); border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well), 0 3px 0 var(--gz-outline); margin-bottom: 3px; }
  .gz-currency-bar[data-size="sm"] .gz-currency { min-height: 2.5em; }
  .gz-currency__main { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 0.45em; flex: 1; min-width: 0; min-height: inherit; padding: 0.25em 0.4em 0.25em 0.3em; border-radius: var(--gz-radius-full); color: inherit; font: inherit; }
  button.gz-currency__main { cursor: pointer; }
  button.gz-currency__main:hover { background: color-mix(in srgb, var(--gz-text) 7%, transparent); }
  button.gz-currency__main:active { background: color-mix(in srgb, var(--gz-text) 12%, transparent); }
  button.gz-currency__main:focus-visible, .gz-currency__add:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-currency__icon { display: inline-grid; place-items: center; flex-shrink: 0; width: 1.7em; height: 1.7em; }
  .gz-currency__icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-currency__text { display: grid; gap: 0.2em; min-width: 3ch; }
  .gz-currency__line { display: inline-flex; align-items: baseline; gap: 0.3em; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .gz-currency__value { font-weight: 800; }
  .gz-currency__max { font-size: 0.82em; color: var(--gz-text-muted); font-weight: 700; }
  .gz-currency__cap { display: block; height: 0.4em; min-width: 5em; border: 1.5px solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface); overflow: hidden; }
  .gz-currency__cap-fill { display: block; height: 100%; background: var(--cur, var(--gz-reward)); border-radius: inherit; }
  .gz-currency[data-full] .gz-currency__cap-fill { background: var(--gz-success-bright); }
  .gz-currency__add { all: unset; box-sizing: border-box; position: relative; display: inline-grid; place-items: center; flex-shrink: 0; width: 1.8em; height: 1.8em; margin-right: 0.15em; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-success); color: var(--gz-success-text); box-shadow: 0 2px 0 var(--gz-outline); cursor: pointer; transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out; }
  .gz-currency__add::after { content: ""; position: absolute; inset: calc((40px - 1.8em) / -2); min-width: 40px; min-height: 40px; }
  .gz-currency__add svg { width: 0.85em; height: 0.85em; }
  .gz-currency__add:hover { translate: 0 -1px; box-shadow: 0 3px 0 var(--gz-outline); }
  .gz-currency__add:active { translate: 0 2px; box-shadow: 0 0 0 var(--gz-outline); }
  .gz-currency__deltas { position: absolute; left: 50%; bottom: 100%; z-index: 2; display: grid; justify-items: center; pointer-events: none; }
  .gz-currency__delta { grid-area: 1 / 1; padding: 1px 0.55em; border: 2px solid var(--gz-outline); border-radius: var(--gz-radius-full); font-size: 0.85em; font-weight: 800; line-height: 1.3; font-variant-numeric: tabular-nums; white-space: nowrap; background: var(--gz-success); color: var(--gz-success-text); animation: gz-currency-rise 1.2s var(--gz-motion-ease-out) forwards; }
  .gz-currency__delta[data-sign="down"] { background: var(--gz-danger); color: var(--gz-danger-text); }
  .gz-currency[data-alert] { background: var(--gz-danger); color: var(--gz-danger-text); border-color: var(--gz-outline); box-shadow: var(--gz-shadow-bevel), 0 3px 0 var(--gz-outline); }
  .gz-currency[data-alert] .gz-currency__max { color: inherit; }
  .gz-currency[data-alert="0"] { animation: gz-currency-shake-a 0.55s ease-in-out; }
  .gz-currency[data-alert="1"] { animation: gz-currency-shake-b 0.55s ease-in-out; }
  @keyframes gz-currency-rise { 0% { opacity: 0; translate: 0 8px; scale: 0.8; } 15% { opacity: 1; translate: 0 -2px; scale: 1.05; } 25% { scale: 1; } 70% { opacity: 1; } 100% { opacity: 0; translate: 0 -26px; } }
  @keyframes gz-currency-shake-a { 0%, 100% { translate: 0; } 15% { translate: -6px; } 30% { translate: 6px; } 45% { translate: -5px; } 60% { translate: 4px; } 80% { translate: -2px; } }
  @keyframes gz-currency-shake-b { 0%, 100% { translate: 0; } 15% { translate: -6px; } 30% { translate: 6px; } 45% { translate: -5px; } 60% { translate: 4px; } 80% { translate: -2px; } }

  /* PurchaseDialog */
  .gz-purchase { gap: var(--gz-space-3); max-width: 420px; }
  .gz-purchase__head { display: grid; gap: var(--gz-space-1); padding-right: 48px; }
  .gz-purchase__item { display: flex; align-items: center; gap: var(--gz-space-3); padding: var(--gz-space-3); border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 80%, var(--gz-outline)); border-radius: var(--gz-radius-lg); background: radial-gradient(circle at 18% 50%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 60%), var(--gz-surface); }
  .gz-purchase__icon, .gz-purchase__pop { display: grid; place-items: center; flex-shrink: 0; width: 64px; height: 64px; padding: 6px; border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 80%, var(--gz-outline)); border-radius: var(--gz-radius-md); background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 70%), var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-purchase__icon > *, .gz-purchase__pop > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-purchase__info { display: grid; gap: var(--gz-space-1); justify-items: start; min-width: 0; }
  .gz-purchase__name { font-size: var(--gz-font-size-lg); line-height: 1.25; overflow-wrap: anywhere; }
  .gz-purchase__units { margin-left: 0.5em; padding: 1px 0.5em; border: 2px solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-secondary); color: var(--gz-secondary-text); font-size: 0.7em; font-weight: 800; vertical-align: 0.15em; white-space: nowrap; }
  .gz-purchase__row { display: flex; align-items: center; justify-content: space-between; gap: var(--gz-space-3); flex-wrap: wrap; }
  .gz-purchase__row-label { font-weight: 700; }
  .gz-purchase__stepper { display: inline-flex; align-items: center; gap: var(--gz-space-3); }
  .gz-purchase__stepper .gz-button { margin-bottom: 0; }
  .gz-purchase__qty { min-width: 2.2ch; text-align: center; font-size: var(--gz-font-size-lg); font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-purchase__total { padding: var(--gz-space-2) var(--gz-space-3); border: var(--gz-border-thin) solid var(--gz-outline-soft); border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-purchase__prices { display: inline-flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--gz-space-3); }
  .gz-purchase__free { font-size: 19px; font-weight: 800; color: var(--gz-text); }
  .gz-purchase__note { margin: 0; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); text-align: center; }
  .gz-purchase__balances { display: grid; gap: var(--gz-space-2); margin: 0; padding: 0; list-style: none; }
  .gz-purchase__balance { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--gz-space-1) var(--gz-space-3); font-size: var(--gz-font-size-sm); }
  .gz-purchase__cur { display: inline-flex; align-items: center; gap: var(--gz-space-2); font-weight: 700; }
  .gz-purchase__cur-icon { display: inline-grid; width: 22px; height: 22px; }
  .gz-purchase__cur-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-purchase__amounts { color: var(--gz-text-muted); font-variant-numeric: tabular-nums; }
  .gz-purchase__amounts b { color: var(--gz-text); }
  .gz-purchase__need { flex-basis: 100%; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--gz-space-2) var(--gz-space-3); padding: var(--gz-space-2) var(--gz-space-3); border: var(--gz-border-thin) solid var(--gz-danger); border-radius: var(--gz-radius-md); background: color-mix(in srgb, var(--gz-danger) 14%, var(--gz-surface)); color: var(--gz-text); font-weight: 700; }
  .gz-purchase__need .gz-button { margin-bottom: 0; }
  .gz-purchase__error { margin: 0; padding: var(--gz-space-2) var(--gz-space-3); border: var(--gz-border-thin) solid var(--gz-danger); border-radius: var(--gz-radius-md); background: var(--gz-danger); color: var(--gz-danger-text); font-weight: 700; }
  .gz-purchase__live:empty { display: none; }
  .gz-purchase__success { display: grid; justify-items: center; gap: var(--gz-space-3); padding: var(--gz-space-3) 0; text-align: center; }
  .gz-purchase__pop { width: 96px; height: 96px; padding: 10px; animation: gz-purchase-pop 0.6s var(--gz-motion-ease-spring) both; }
  .gz-purchase__success-text { margin: 0; font-size: var(--gz-font-size-lg); font-weight: 800; overflow-wrap: anywhere; }
  .gz-purchase__actions { display: flex; flex-direction: column-reverse; gap: var(--gz-space-3); }
  .gz-purchase__actions .gz-button { flex: 1; }
  @media (min-width: 420px) { .gz-purchase__actions { flex-direction: row; } }
  @keyframes gz-purchase-pop { 0% { scale: 0.3; rotate: -10deg; opacity: 0; } 60% { scale: 1.15; rotate: 4deg; opacity: 1; } 100% { scale: 1; rotate: 0deg; } }

  @media (prefers-reduced-motion: reduce) {
    .gz-currency[data-alert] { animation: none; }
    .gz-currency__delta { animation: none; opacity: 1; }
    .gz-purchase__pop { animation: none; }
    .gz-currency__add { transition: none; }
  }

  /* ---------- shop ---------- */
  .gz-shop { container: gz-shop / inline-size; display: grid; gap: var(--gz-space-3); width: 100%; min-width: 0; }
  .gz-shop__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2) var(--gz-space-4); }
  .gz-shop__title { color: var(--gz-text); font-size: var(--gz-font-size-lg); line-height: 1.2; }
  .gz-shop__refresh, .gz-shop__deal { display: inline-flex; align-items: center; gap: 5px; font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; }
  .gz-shop__refresh { padding: 4px 12px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); color: var(--gz-text); }
  .gz-shop__head-end { margin-left: auto; min-width: 0; }
  .gz-shop__tabs { display: flex; flex-wrap: wrap; gap: 4px; justify-self: start; max-width: 100%; padding: 4px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-shop__tab {
    display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 14px;
    border: var(--gz-border-thin) solid transparent; border-radius: var(--gz-radius-sm); background: transparent;
    color: var(--gz-text-muted); font: inherit; font-size: var(--gz-font-size-sm); cursor: pointer;
    transition: color var(--gz-motion-fast), translate var(--gz-motion-fast) var(--gz-motion-ease-out);
  }
  .gz-shop__tab:hover { color: var(--gz-text); }
  .gz-shop__tab[aria-selected="true"] { border-color: var(--gz-outline); background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-shop__tab:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-shop__tab-icon { display: grid; width: 20px; height: 20px; }
  .gz-shop__tab-icon > * { width: 100%; height: 100%; object-fit: contain; }

  .gz-shop__panel { display: grid; gap: 18px; padding-top: 12px; }
  .gz-shop__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(var(--card, 168px), 100%), 1fr)); gap: 18px 12px; }
  .gz-shop__grid[data-fixed] { grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); }
  @container gz-shop (max-width: 479px) {
    .gz-shop__grid[data-fixed] { grid-template-columns: repeat(auto-fill, minmax(min(var(--card, 168px), 100%), 1fr)); }
  }
  .gz-shop__featured { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 18px 12px; }
  .gz-shop__cell { display: flex; min-width: 0; }
  .gz-shop__empty { padding: var(--gz-space-6) var(--gz-space-4); color: var(--gz-text-muted); text-align: center; }

  /* card */
  .gz-shop__item {
    position: relative; display: flex; flex-direction: column; width: 100%; margin-bottom: 4px;
    border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 65%, var(--gz-outline)); border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 16%, var(--gz-surface-top)), var(--gz-surface) 70%);
    color: var(--gz-text);
    box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline);
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-out), box-shadow var(--gz-motion-fast);
  }
  .gz-shop__item:hover { translate: 0 -2px; }
  .gz-shop__item:has(.gz-shop__body:focus-visible) { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-shop__body {
    position: relative; display: flex; flex: 1; flex-direction: column; align-items: center; gap: 6px; width: 100%; min-width: 0;
    padding: var(--gz-space-3) var(--gz-space-2) var(--gz-space-1); border: 0; border-radius: calc(var(--gz-radius-lg) - 3px) calc(var(--gz-radius-lg) - 3px) 0 0; background: transparent;
    color: inherit; font: inherit; text-align: center; cursor: pointer;
  }
  .gz-shop__body:focus-visible { outline: none; }
  .gz-shop__item[data-has-tag] .gz-shop__body { padding-top: var(--gz-space-4); }
  .gz-shop__art { display: grid; place-items: center; width: 62%; max-width: 120px; aspect-ratio: 1; transition: scale var(--gz-motion-base) var(--gz-motion-ease-bounce); }
  .gz-shop__art > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-shop__item:hover .gz-shop__art { scale: 1.06; }
  .gz-shop__text { display: grid; justify-items: center; align-content: start; gap: 4px; width: 100%; min-width: 0; }
  .gz-shop__name { font-size: var(--gz-font-size-sm); line-height: 1.25; overflow-wrap: anywhere; }
  .gz-shop__desc {
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden;
    color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); line-height: 1.35;
  }
  .gz-shop__rarity { font-size: 11px; }
  .gz-shop__meta { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 6px; font-size: var(--gz-font-size-xs); }
  .gz-shop__stock { color: var(--gz-danger-ink); }
  .gz-shop__limit { color: var(--gz-text-muted); }
  .gz-shop__deal { padding: 1px 8px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-info); color: var(--gz-info-text); font-size: var(--gz-font-size-xs); }

  /* corners and ribbons */
  .gz-shop__badge, .gz-shop__discount, .gz-shop__bonus, .gz-shop__ribbon {
    border: var(--gz-border-thin) solid var(--gz-outline); font-size: 11px; line-height: 1.3; white-space: nowrap; pointer-events: none;
  }
  .gz-shop__badge { position: absolute; left: 6px; top: 6px; padding: 1px 8px; border-radius: var(--gz-radius-full); background: var(--gz-primary); color: var(--gz-primary-text); }
  .gz-shop__flags { position: absolute; right: 6px; top: 6px; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; pointer-events: none; }
  .gz-shop__discount { padding: 1px 8px; border-radius: var(--gz-radius-full); background: var(--gz-danger); color: var(--gz-danger-text); font-size: 12px; rotate: 4deg; }
  .gz-shop__bonus { padding: 1px 8px; border-radius: var(--gz-radius-full); background: var(--gz-success); color: var(--gz-success-text); rotate: 4deg; }
  .gz-shop__ribbon {
    position: absolute; left: 50%; top: -13px; translate: -50% 0; max-width: calc(100% - 16px); overflow: hidden; text-overflow: ellipsis;
    padding: 2px 14px; border-radius: var(--gz-radius-sm); background: var(--gz-reward); color: var(--gz-reward-text); font-size: 12px; box-shadow: 0 2px 0 var(--gz-outline);
  }

  .gz-shop__item[data-has-tag] .gz-shop__flags { top: 16px; }
  .gz-shop__was { font-size: 0.82em; opacity: 0.8; text-decoration-thickness: 2px; }

  /* footer: price and buy */
  .gz-shop__foot { display: grid; justify-items: center; gap: 6px; padding: var(--gz-space-1) var(--gz-space-2) var(--gz-space-2); }
  .gz-shop__price { display: inline-flex; flex-wrap: wrap; justify-content: center; gap: 4px 10px; }
  .gz-shop__buy { width: 100%; margin-bottom: 0; min-height: 40px; }
  .gz-shop__state {
    display: inline-flex; align-items: center; justify-content: center; gap: 5px; width: 100%; min-height: 40px; padding: 0 var(--gz-space-3);
    border: var(--gz-border-thin) dashed color-mix(in srgb, var(--gz-text-muted) 70%, var(--gz-surface)); border-radius: var(--gz-radius-sm); background: var(--gz-surface-sunken);
    color: var(--gz-text-muted); font-size: var(--gz-font-size-sm);
  }
  .gz-shop__state[data-state="owned"] { border-style: solid; border-color: var(--gz-success); color: var(--gz-text); }
  .gz-shop__state[data-state="owned"] svg { color: var(--gz-success); }

  /* states */
  .gz-shop__item[data-sold-out], .gz-shop__item[data-disabled] { background: var(--gz-surface-sunken); }
  .gz-shop__item[data-sold-out] .gz-shop__art, .gz-shop__item[data-disabled] .gz-shop__art { filter: grayscale(0.85); opacity: 0.55; }
  .gz-shop__item[data-owned] .gz-shop__art { filter: saturate(0.8); }
  .gz-shop__item[data-sold-out]:hover, .gz-shop__item[data-disabled]:hover { translate: 0 0; }
  .gz-shop__item[data-sold-out]:hover .gz-shop__art, .gz-shop__item[data-disabled]:hover .gz-shop__art { scale: 1; }

  /* packs: big amount, price on the button */
  .gz-shop__item[data-kind="pack"] .gz-shop__art { width: 70%; max-width: 132px; }
  .gz-shop__amount { color: var(--gz-text); font-size: var(--gz-font-size-xl); line-height: 1; font-variant-numeric: tabular-nums; }
  .gz-shop__item[data-kind="pack"] .gz-shop__name { color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); }

  /* featured: wide card, art beside the text, price and button in one row */
  .gz-shop__item[data-featured] .gz-shop__body { flex-direction: row; justify-content: flex-start; gap: var(--gz-space-4); padding: var(--gz-space-4) var(--gz-space-4) var(--gz-space-2); text-align: left; }
  .gz-shop__item[data-featured][data-has-tag] .gz-shop__body { padding-top: var(--gz-space-5); }
  .gz-shop__item[data-featured] .gz-shop__art { flex: none; width: 34%; max-width: 128px; min-width: 76px; }
  .gz-shop__item[data-featured] .gz-shop__text { justify-items: start; flex: 1; }
  .gz-shop__item[data-featured] .gz-shop__name { font-size: var(--gz-font-size-md); }
  .gz-shop__item[data-featured] .gz-shop__desc { -webkit-line-clamp: 3; line-clamp: 3; font-size: var(--gz-font-size-sm); }
  .gz-shop__item[data-featured] .gz-shop__meta { justify-content: flex-start; }
  .gz-shop__item[data-featured] .gz-shop__foot { grid-auto-flow: column; grid-template-columns: auto minmax(0, 1fr); justify-items: stretch; align-items: center; gap: var(--gz-space-3); padding: var(--gz-space-1) var(--gz-space-4) var(--gz-space-3); }
  .gz-shop__item[data-featured] .gz-shop__price { justify-content: flex-start; }
  .gz-shop__item[data-featured] .gz-shop__foot > :only-child { grid-column: 1 / -1; }
  .gz-shop__item[data-featured] .gz-shop__flags { right: 8px; }
  .gz-shop__item[data-featured] .gz-shop__badge { left: 8px; }

  @media (prefers-reduced-motion: reduce) {
    .gz-shop__item, .gz-shop__art, .gz-shop__tab { transition-duration: 1ms !important; }
    .gz-shop__item:hover { translate: 0 0; }
    .gz-shop__item:hover .gz-shop__art { scale: 1; }
  }

  /* ---------- perks: perk picker and buff bar ---------- */
  .gz-perks { container: gz-perks / inline-size; display: grid; gap: 16px; width: 100%; color: var(--gz-text); }
  .gz-perks__head { display: grid; gap: 4px; text-align: center; }
  .gz-perks__title { margin: 0; font-size: 1.5rem; line-height: 1.15; }
  .gz-perks__subtitle, .gz-perks__empty { margin: 0; color: var(--gz-text-muted); }
  .gz-perks__empty { padding: 24px 0; text-align: center; }
  .gz-perks__cards { display: grid; gap: 12px; padding: 10px 10px 8px; }

  .gz-perks__card {
    --edge: var(--rarity, var(--gz-outline-soft));
    position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 12px;
    min-height: 56px; padding: 12px 14px;
    border: var(--gz-border-thick) solid color-mix(in srgb, var(--edge) 80%, var(--gz-outline));
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface)) 16%, var(--gz-surface)), var(--gz-surface) 60%);
    box-shadow: 0 4px 0 var(--gz-outline);
    color: var(--gz-text); cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
    animation: gz-perk-pop 440ms var(--gz-motion-ease-bounce) both;
    animation-delay: calc(var(--i, 0) * 90ms);
  }
  .gz-perks__card:hover:not([data-locked]) { translate: 0 -3px; box-shadow: 0 7px 0 var(--gz-outline); }
  .gz-perks__card:active:not([data-locked]) { translate: 0 2px; box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-perks__card:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-perks__card[data-selected] { translate: 0 -6px; box-shadow: 0 0 0 4px var(--gz-reward), 0 10px 0 var(--gz-outline), 0 0 18px color-mix(in srgb, var(--gz-reward) 55%, transparent); }
  .gz-perks__card[data-locked] { cursor: not-allowed; background: var(--gz-surface-sunken); box-shadow: none; }
  .gz-perks__card[data-locked] :is(.gz-perks__icon, .gz-perks__meta, .gz-perks__stats, .gz-perks__tags) { opacity: 0.6; }
  .gz-perks__card[data-locked] .gz-perks__icon { filter: grayscale(0.7); }

  .gz-perks__check {
    position: absolute; top: -11px; right: -11px; z-index: 1; display: grid; place-items: center; width: 28px; height: 28px;
    border: 2.5px solid var(--gz-outline); border-radius: 50%; background: var(--gz-reward); color: var(--gz-reward-text); box-shadow: 0 2px 0 var(--gz-outline);
    scale: 0; transition: scale var(--gz-motion-base) var(--gz-motion-ease-bounce);
  }
  .gz-perks__check svg { width: 16px; height: 16px; }
  .gz-perks__card[data-selected] .gz-perks__check { scale: 1; }

  .gz-perks__icon {
    display: grid; place-items: center; width: 64px; height: 64px; padding: 8px;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-md);
    background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 28%, transparent), transparent 72%), var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
  }
  .gz-perks__icon > svg, .gz-perks__icon > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-perks__card:not(:has(.gz-perks__icon)) { grid-template-columns: minmax(0, 1fr); }

  .gz-perks__body { display: grid; gap: 4px; min-width: 0; align-content: center; }
  .gz-perks__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .gz-perks__level {
    padding: 1px 8px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: 99px;
    background: var(--gz-surface-sunken); color: var(--gz-text); font-size: 0.75rem; font-weight: 700; line-height: 1.4; font-variant-numeric: tabular-nums;
  }
  .gz-perks__level[data-new] { background: var(--gz-success); color: var(--gz-success-text); }
  .gz-perks__name { font-size: 1.1rem; font-weight: 800; line-height: 1.2; overflow-wrap: anywhere; }
  .gz-perks__desc { color: var(--gz-text-muted); font-size: 0.9rem; line-height: 1.35; }
  .gz-perks__stats { display: grid; gap: 2px; margin-top: 2px; font-size: 0.85rem; }
  .gz-perks__stat { display: flex; justify-content: space-between; gap: 8px; }
  .gz-perks__stat > span { color: var(--gz-text-muted); }
  .gz-perks__stat > b { font-variant-numeric: tabular-nums; }
  .gz-perks__tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
  .gz-perks__tag { padding: 0 8px; border: var(--gz-border-thin) solid var(--gz-outline-soft); border-radius: 99px; color: var(--gz-text-muted); font-size: 0.72rem; line-height: 1.6; }
  .gz-perks__lock { color: var(--gz-text); font-size: 0.85rem; font-weight: 700; }

  .gz-perks__foot { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 10px; }
  .gz-perks__foot .gz-perks__confirm { order: 3; }
  .gz-perks__foot .gz-perks__skip { order: 1; }

  @container gz-perks (max-width: 559px) {
    .gz-perks__foot .gz-perks__confirm { order: 0; flex: 1 1 100%; }
    .gz-perks__foot .gz-perks__reroll { order: 1; }
    .gz-perks__foot .gz-perks__skip { order: 2; }
    .gz-perks__foot .gz-perks__skip, .gz-perks__foot .gz-perks__reroll { flex: 1 1 0; }
  }

  /* Wide container: a row of tall cards (always when variant="cards"). */
  @container gz-perks (min-width: 560px) {
    .gz-perks:not([data-variant="list"]) .gz-perks__cards { grid-template-columns: repeat(var(--n, 3), minmax(0, 240px)); justify-content: center; gap: 16px; }
    .gz-perks:not([data-variant="list"]) .gz-perks__card { grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: start; gap: 12px; padding: 18px 14px 16px; text-align: center; }
    .gz-perks:not([data-variant="list"]) .gz-perks__icon { width: 84px; height: 84px; padding: 10px; }
    .gz-perks:not([data-variant="list"]) .gz-perks__body { width: 100%; justify-items: center; }
    .gz-perks:not([data-variant="list"]) .gz-perks__meta, .gz-perks:not([data-variant="list"]) .gz-perks__tags { justify-content: center; }
    .gz-perks:not([data-variant="list"]) .gz-perks__stat { justify-content: center; gap: 6px; }
  }
  @container gz-perks (min-width: 560px) and (max-width: 719px) {
    .gz-perks:not([data-variant="list"]) .gz-perks__cards[data-count="4"] { grid-template-columns: repeat(2, minmax(0, 240px)); }
  }
  .gz-perks[data-variant="cards"] .gz-perks__cards { grid-template-columns: repeat(auto-fit, minmax(150px, 240px)); justify-content: center; gap: 16px; }
  .gz-perks[data-variant="cards"] .gz-perks__card { grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: start; gap: 12px; padding: 18px 14px 16px; text-align: center; }
  .gz-perks[data-variant="cards"] .gz-perks__icon { width: 84px; height: 84px; padding: 10px; }
  .gz-perks[data-variant="cards"] .gz-perks__body { width: 100%; justify-items: center; }
  .gz-perks[data-variant="cards"] .gz-perks__meta, .gz-perks[data-variant="cards"] .gz-perks__tags { justify-content: center; }
  .gz-perks[data-variant="cards"] .gz-perks__stat { justify-content: center; gap: 6px; }

  @keyframes gz-perk-pop {
    0% { opacity: 0; transform: translateY(18px) scale(0.82); }
    100% { opacity: 1; transform: none; }
  }

  /* ---------- buff bar ---------- */
  .gz-buffs { --buff: 52px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 8px; padding-bottom: 8px; }
  .gz-buffs[data-size="sm"] { --buff: 40px; }
  .gz-buffs[data-size="lg"] { --buff: 64px; }
  .gz-buffs[data-orientation="vertical"] { flex-direction: column; flex-wrap: nowrap; width: max-content; }
  .gz-buffs__empty { color: var(--gz-text-muted); font-size: 0.9rem; }
  .gz-buffs__slot { display: flex; }

  .gz-buffs__buff {
    --tone: var(--gz-success);
    position: relative; display: grid; place-items: center; flex-shrink: 0; width: var(--buff); height: var(--buff); padding: 0;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: 50%;
    background: var(--gz-surface-top); color: var(--gz-text); font: inherit; box-shadow: 0 3px 0 var(--gz-outline);
    cursor: default; -webkit-tap-highlight-color: transparent;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  button.gz-buffs__buff { cursor: pointer; }
  button.gz-buffs__buff:hover { translate: 0 -2px; box-shadow: 0 5px 0 var(--gz-outline); }
  button.gz-buffs__buff:active { translate: 0 2px; box-shadow: 0 1px 0 var(--gz-outline); }
  .gz-buffs__buff:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-buffs__buff[data-kind="debuff"] { --tone: var(--gz-danger); background: color-mix(in srgb, var(--gz-danger) 18%, var(--gz-surface-top)); }

  .gz-buffs__ring { position: absolute; inset: 0; width: 100%; height: 100%; rotate: -90deg; pointer-events: none; overflow: visible; }
  .gz-buffs__ring circle { fill: none; stroke-width: 4.5; }
  .gz-buffs__track { stroke: color-mix(in srgb, var(--gz-text) 14%, transparent); }
  .gz-buffs__arc { stroke: var(--tone); stroke-linecap: round; transition: stroke-dashoffset 500ms linear; }
  .gz-buffs__buff[data-permanent] .gz-buffs__arc { stroke-dasharray: 3 4.5; }
  .gz-buffs__buff[data-urgent] { animation: gz-buff-blink 1s ease-in-out infinite; }

  .gz-buffs__icon { display: grid; place-items: center; width: 64%; height: 64%; }
  .gz-buffs__icon > svg, .gz-buffs__icon > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-buffs__letter { font-weight: 800; font-size: calc(var(--buff) * 0.36); line-height: 1; }

  .gz-buffs__time {
    position: absolute; left: 50%; bottom: -9px; translate: -50% 0; min-width: 2.4em; padding: 0 5px;
    border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface); color: var(--gz-text);
    font-size: 0.68rem; font-weight: 800; line-height: 1.35; text-align: center; white-space: nowrap; font-variant-numeric: tabular-nums;
  }
  .gz-buffs__stacks {
    position: absolute; right: -6px; top: -6px; min-width: 1.6em; padding: 0 4px;
    border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-reward); color: var(--gz-reward-text);
    font-size: 0.68rem; font-weight: 800; line-height: 1.35; text-align: center; font-variant-numeric: tabular-nums;
  }
  .gz-buffs__mark {
    position: absolute; left: -5px; top: -5px; display: grid; place-items: center; width: 16px; height: 16px;
    border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-danger); color: var(--gz-danger-text); font-size: 0.8rem; font-weight: 900; line-height: 1;
  }
  .gz-buffs__chip { background: var(--gz-surface-sunken); font-weight: 800; font-size: 0.85rem; cursor: pointer; font-variant-numeric: tabular-nums; }

  .gz-buffs__tip { max-width: min(280px, calc(100vw - 24px)); }
  .gz-buffs__tipbody { display: grid; gap: 3px; font-size: 0.85rem; line-height: 1.35; }
  .gz-buffs__tiphead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }
  .gz-buffs__tiphead em { font-style: normal; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.85; }
  .gz-buffs__tipmeta { opacity: 0.85; font-size: 0.8rem; font-variant-numeric: tabular-nums; }
  .gz-buffs__more { display: grid; gap: 4px; min-width: 150px; font-size: 0.85rem; }
  .gz-buffs__row { display: flex; align-items: center; gap: 8px; }
  .gz-buffs__rowicon { display: grid; place-items: center; flex-shrink: 0; width: 22px; height: 22px; font-weight: 800; }
  .gz-buffs__rowicon > svg, .gz-buffs__rowicon > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-buffs__rowname { flex: 1; min-width: 0; }
  .gz-buffs__rowtime { font-variant-numeric: tabular-nums; opacity: 0.85; }
  .gz-buffs__row[data-kind="debuff"] .gz-buffs__rowname::before { content: "− "; font-weight: 900; }

  @keyframes gz-buff-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }

  @media (prefers-reduced-motion: reduce) {
    .gz-perks__card { animation: none; transition: none; }
    .gz-perks__check { transition: none; }
    .gz-buffs__buff { transition: none; }
    .gz-buffs__buff[data-urgent] { animation: none; }
    .gz-buffs__arc { transition: none; }
  }

  /* ---------- skill-tree ---------- */
  .gz-skill { display: grid; gap: 12px; width: 100%; min-width: 0; color: var(--gz-text); }
  .gz-skill__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; }

  /* header: points, legend, reset */
  .gz-skill__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .gz-skill__points {
    display: inline-flex; align-items: baseline; gap: 8px; padding: 5px 14px; border: 2.5px solid var(--gz-outline); border-radius: 99px;
    background: var(--gz-reward); color: var(--gz-reward-text); box-shadow: 0 3px 0 var(--gz-outline); font-size: 14px; font-weight: 700;
  }
  .gz-skill__points strong { font-size: 22px; line-height: 1; font-variant-numeric: tabular-nums; }
  .gz-skill__points[data-empty] { background: var(--gz-surface-sunken); color: var(--gz-text); }
  .gz-skill .gz-skill__legend { display: flex; flex: 1 1 auto; flex-wrap: wrap; gap: 6px 8px; margin: 0; padding: 0; list-style: none; }
  .gz-skill .gz-skill__legend li { margin: 0; display: inline-flex; align-items: center; gap: 7px; padding: 3px 11px 3px 6px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-top); color: var(--gz-text); font-size: 13.5px; font-weight: 700; }
  .gz-skill__dot { display: grid; place-items: center; flex-shrink: 0; width: 18px; height: 18px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--sk); }
  .gz-skill__dot > svg, .gz-skill__dot > img { width: 100%; height: 100%; }
  .gz-skill__reset { margin-left: auto; }

  /* layout: stage (the box) next to a side panel, or the stage alone with a bottom sheet */
  .gz-skill__body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .gz-skill[data-layout="wide"] .gz-skill__body { grid-template-columns: minmax(0, 1fr) minmax(240px, 300px); }
  .gz-skill__stage {
    position: relative; min-width: 0; height: var(--sk-h); overflow: hidden; border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: var(--gz-surface-sunken); box-shadow: 0 4px 0 var(--gz-outline), 0 12px 18px -10px var(--gz-contact);
  }
  .gz-skill__viewport {
    position: absolute; inset: 0; overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
    background-image: radial-gradient(circle, color-mix(in srgb, var(--gz-outline) 20%, transparent) 1.5px, transparent 2px); background-size: 22px 22px;
  }
  .gz-skill__viewport[data-pannable] { cursor: grab; }
  .gz-skill__viewport[data-dragging] { cursor: grabbing; }
  .gz-skill__empty { margin: 0; padding: 24px; color: var(--gz-text-muted); text-align: center; }
  .gz-skill__world { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  .gz-skill__viewport[data-dragging] .gz-skill__node { pointer-events: none; }

  /* lines */
  .gz-skill__edges { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
  .gz-skill__edge-walls line { stroke: color-mix(in srgb, var(--gz-outline) 65%, transparent); stroke-width: 11; stroke-linecap: round; }
  .gz-skill__edge { stroke: color-mix(in srgb, var(--gz-text-muted) 35%, var(--gz-surface-sunken)); stroke-width: 6; stroke-linecap: round; }
  .gz-skill__edge[data-any] { stroke-dasharray: 1 12; stroke-width: 7; }
  .gz-skill__edge[data-on] { stroke: var(--sk); stroke-dasharray: none; stroke-width: 6; }

  /* nodes */
  .gz-skill__node {
    position: absolute; width: var(--sz); height: var(--sz); translate: -50% -50%; padding: 0; border: 0; background: none; color: var(--gz-text);
    font: inherit; cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent;
  }
  .gz-skill__node::after { content: ""; position: absolute; inset: -4px; }
  .gz-skill__face {
    position: absolute; inset: 0; display: grid; place-items: center; border: 3px solid var(--gz-outline); border-radius: 50%;
    background: color-mix(in srgb, var(--gz-text-muted) 16%, var(--gz-surface)); color: var(--gz-text-muted);
    box-shadow: 0 3px 0 var(--gz-outline); transition: translate var(--gz-motion-fast) var(--gz-motion-ease-out), background var(--gz-motion-base) var(--gz-motion-ease-out), box-shadow var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-skill__node[data-kind="notable"] .gz-skill__face { border-radius: 28%; }
  .gz-skill__node[data-kind="keystone"] .gz-skill__face { inset: 14.65%; border-radius: 22%; rotate: 45deg; }
  .gz-skill__icon { display: grid; place-items: center; width: 64%; height: 64%; pointer-events: none; }
  .gz-skill__icon > svg, .gz-skill__icon > img { width: 100%; height: 100%; object-fit: contain; -webkit-user-drag: none; }
  .gz-skill__node[data-kind="keystone"] .gz-skill__icon { rotate: -45deg; width: 78%; height: 78%; }
  .gz-skill__node:hover .gz-skill__face { translate: 0 -2px; }
  .gz-skill__node:active .gz-skill__face { translate: 0 1px; box-shadow: 0 1px 0 var(--gz-outline); }

  .gz-skill__node[data-state="locked"] .gz-skill__icon { opacity: 0.5; filter: grayscale(1); }
  .gz-skill__node[data-state="available"] .gz-skill__face { background: var(--gz-surface-top); color: var(--gz-text); box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--sk) 38%, transparent); }
  .gz-skill__node[data-state="available"][data-learnable] .gz-skill__face { box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--sk) 55%, transparent), 0 0 18px 4px color-mix(in srgb, var(--sk) 55%, transparent); }
  .gz-skill__node[data-state="learned"] .gz-skill__face, .gz-skill__node[data-state="maxed"] .gz-skill__face {
    background: color-mix(in srgb, var(--sk) 72%, var(--gz-surface-top)); color: var(--gz-text);
  }
  .gz-skill__node[data-state="maxed"] .gz-skill__face { box-shadow: 0 0 0 3px var(--gz-reward), 0 0 0 5.5px var(--gz-outline), 0 3px 0 5.5px var(--gz-outline); }
  .gz-skill__node[data-learnable] .gz-skill__face::after {
    content: ""; position: absolute; inset: -4px; border: 3px solid var(--sk); border-radius: inherit; pointer-events: none; opacity: 0;
    animation: gz-skill-pulse 1.9s var(--gz-motion-ease-out) infinite;
  }
  @keyframes gz-skill-pulse { 0% { opacity: 0.9; scale: 1; } 100% { opacity: 0; scale: 1.38; } }
  .gz-skill__node[data-selected] .gz-skill__face { outline: 3px dashed var(--gz-text); outline-offset: 6px; }
  .gz-skill__node:focus-visible .gz-skill__face { outline: 1px solid var(--gz-text); outline-offset: 6px; }

  .gz-skill__badge, .gz-skill__lock { position: absolute; z-index: 1; display: grid; place-items: center; border: 2px solid var(--gz-outline); background: var(--gz-surface-top); color: var(--gz-text); pointer-events: none; }
  .gz-skill__badge { right: -7px; bottom: -6px; min-width: 26px; height: 20px; padding: 0 5px; border-radius: 99px; font-size: 12px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-skill__node[data-state="maxed"] .gz-skill__badge { background: var(--gz-reward); color: var(--gz-reward-text); }
  .gz-skill__lock { right: -5px; top: -5px; width: 20px; height: 20px; border-radius: 50%; color: var(--gz-text-muted); }
  .gz-skill__node[data-kind="keystone"] .gz-skill__badge { right: calc(25% - 15px); bottom: calc(25% - 12px); }
  .gz-skill__node[data-kind="keystone"] .gz-skill__lock { right: calc(25% - 10px); top: calc(25% - 10px); }
  .gz-skill__name {
    position: absolute; left: 50%; top: calc(100% + 6px); translate: -50% 0; width: max-content; max-width: var(--cell); padding: 0 calc(4px / var(--s, 1)); border-radius: calc(7px / var(--s, 1)); background: color-mix(in srgb, var(--gz-surface-sunken) 82%, transparent); overflow: hidden; pointer-events: none;
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2;
    color: var(--gz-text); font-size: calc(11.5px / var(--s, 1)); font-weight: 800; line-height: 1.12; text-align: center; overflow-wrap: anywhere;
  }
  .gz-skill__node[data-state="locked"] .gz-skill__name { color: var(--gz-text-muted); }

  /* zoom buttons */
  .gz-skill__zoom { position: absolute; z-index: 6; right: 10px; top: 10px; display: grid; overflow: hidden; border: 2.5px solid var(--gz-outline); border-radius: 14px; background: var(--gz-surface-top); box-shadow: 0 3px 0 var(--gz-outline), 0 6px 12px -6px var(--gz-contact); }
  .gz-skill__zoom > button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; background: none; color: var(--gz-text); font: inherit; cursor: pointer; }
  .gz-skill__zoom > button + button { border-top: 2px solid color-mix(in srgb, var(--gz-outline) 25%, transparent); }
  .gz-skill__zoom > button:hover:not(:disabled) { background: var(--gz-surface-sunken); }
  .gz-skill__zoom > button:active:not(:disabled) { translate: 0 1px; }
  .gz-skill__zoom > button:disabled { opacity: 0.4; cursor: not-allowed; }
  .gz-skill__zoom > button:focus-visible, .gz-skill__close:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -3px; }

  /* details: side panel on wide boxes, bottom sheet on narrow ones */
  .gz-skill__panel { position: relative; display: flex; flex-direction: column; gap: 10px; overflow: auto; padding: 16px; background: var(--gz-surface-top); color: var(--gz-text); overscroll-behavior: contain; }
  .gz-skill__stack { border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-lg); box-shadow: 0 4px 0 var(--gz-outline); }
  .gz-skill__side { height: var(--sk-h); min-width: 0; border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-lg); box-shadow: 0 4px 0 var(--gz-outline), 0 12px 18px -10px var(--gz-contact); }
  .gz-skill__side[data-empty] { justify-content: center; background: var(--gz-surface); border-style: dashed; box-shadow: none; }
  .gz-skill__placeholder { margin: 0; color: var(--gz-text-muted); font-size: 15px; text-align: center; }
  .gz-skill__sheet {
    position: absolute; z-index: 8; left: 0; right: 0; bottom: 0; max-height: min(52%, 270px); padding-top: 6px;
    border-top: 3px solid var(--gz-outline); border-radius: 20px 20px 0 0; box-shadow: 0 -8px 14px -10px var(--gz-contact);
    transition: translate var(--gz-motion-base) var(--gz-motion-ease-out); animation: gz-skill-sheet-in var(--gz-motion-slow) var(--gz-motion-ease-out);
  }
  @keyframes gz-skill-sheet-in { from { translate: 0 100%; } }
  .gz-skill__handle { display: grid; place-items: center; flex-shrink: 0; height: 22px; margin: 0 -16px; cursor: grab; touch-action: none; }
  .gz-skill__handle > span { width: 40px; height: 5px; border-radius: 99px; background: color-mix(in srgb, var(--gz-text-muted) 55%, transparent); }
  .gz-skill__close { position: absolute; z-index: 1; right: 10px; top: 10px; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-top); color: var(--gz-text); font: inherit; font-size: 22px; line-height: 1; cursor: pointer; box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-skill__sheet .gz-skill__close { top: 16px; }
  .gz-skill__close:active { translate: 0 1px; box-shadow: none; }
  .gz-skill__head { display: flex; align-items: center; gap: 12px; padding-right: 48px; }
  .gz-skill__tile { display: grid; flex-shrink: 0; place-items: center; width: 52px; height: 52px; padding: 7px; border: 2.5px solid var(--gz-outline); border-radius: 14px; background: color-mix(in srgb, var(--sk) 72%, var(--gz-surface-top)); color: var(--gz-text); box-shadow: 0 2.5px 0 var(--gz-outline); }
  .gz-skill__tile > svg, .gz-skill__tile > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-skill__title { display: grid; min-width: 0; line-height: 1.2; }
  .gz-skill__title h3 { margin: 0; font-size: 19px; font-weight: 800; overflow-wrap: anywhere; }
  .gz-skill__title small { color: var(--gz-text-muted); font-size: 13.5px; }
  .gz-skill__rank { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-skill__pips { display: inline-flex; gap: 5px; }
  .gz-skill__pips i { width: 16px; height: 16px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-sunken); }
  .gz-skill__pips i[data-on] { background: var(--sk); }
  .gz-skill__actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .gz-skill__actions .gz-button { min-height: 44px; }
  .gz-skill__btn-cost { margin-left: 8px; padding: 1px 8px; border-radius: 99px; background: rgb(0 0 0 / 0.2); font-size: 13px; font-variant-numeric: tabular-nums; }
  .gz-skill__hint { margin: 0; padding: 6px 10px; border-left: 4px solid var(--gz-danger); border-radius: 4px 10px 10px 4px; background: var(--gz-surface-sunken); color: var(--gz-text); font-size: 13.5px; font-weight: 700; }
  .gz-skill__desc { padding-top: 10px; border-top: 2px dashed color-mix(in srgb, var(--gz-outline) 25%, transparent); font-size: 14.5px; line-height: 1.45; }
  .gz-skill__effects { display: grid; gap: 6px; margin: 0; }
  .gz-skill__effects > div { display: grid; gap: 1px; padding: 7px 10px; border-radius: 10px; background: var(--gz-surface-sunken); }
  .gz-skill__effects > div[data-next] { border: 2px dashed color-mix(in srgb, var(--gz-outline) 40%, transparent); background: transparent; }
  .gz-skill__effects dt { color: var(--gz-text-muted); font-size: 12px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }
  .gz-skill__effects dd { margin: 0; font-size: 15px; font-weight: 800; }
  .gz-skill__row { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; }
  .gz-skill__reqs { display: grid; gap: 4px; }
  .gz-skill__reqs-title { color: var(--gz-text-muted); font-size: 12px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }
  .gz-skill .gz-skill__reqs ul { display: grid; gap: 4px; margin: 0 0 4px; padding: 0; list-style: none; }
  .gz-skill .gz-skill__req { display: flex; margin: 0; padding: 0; align-items: center; gap: 8px; color: var(--gz-text-muted); font-size: 14px; }
  .gz-skill__req[data-met] { color: var(--gz-text); }
  .gz-skill__req-mark { display: grid; flex-shrink: 0; place-items: center; width: 18px; height: 18px; border-radius: 50%; font-size: 12px; font-weight: 800; }
  .gz-skill__req[data-met] .gz-skill__req-mark { background: var(--gz-success); color: var(--gz-success-text); }

  @media (prefers-reduced-motion: reduce) {
    .gz-skill__face, .gz-skill__sheet { transition-duration: 1ms !important; }
    .gz-skill__sheet { animation: none !important; }
    .gz-skill__node[data-learnable] .gz-skill__face::after { animation: none !important; opacity: 0.6; scale: 1.12; }
    .gz-skill__node:hover .gz-skill__face { translate: none; }
  }
  /* ---------- Crafting (v0.7) ---------- */
  .gz-craft { container: gz-craft / inline-size; display: grid; gap: var(--gz-space-4); width: 100%; min-width: 0; color: var(--gz-text); }
  .gz-craft__main { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: var(--gz-space-4); align-items: start; }
  @container gz-craft (max-width: 519px) { .gz-craft__main { grid-template-columns: minmax(0, 1fr); } }
  .gz-craft__book { display: grid; gap: var(--gz-space-2); min-width: 0; }
  .gz-craft__search { min-height: 44px; }
  .gz-craft__tabs { display: flex; flex-wrap: wrap; gap: 4px; justify-self: start; max-width: 100%; padding: 4px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-craft__tab {
    display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 var(--gz-space-3); border: var(--gz-border-thin) solid transparent; border-radius: var(--gz-radius-sm);
    background: transparent; color: var(--gz-text-muted); font: inherit; font-size: var(--gz-font-size-sm); cursor: pointer;
  }
  .gz-craft__tab:hover { color: var(--gz-text); }
  .gz-craft__tab[aria-selected="true"] { border-color: var(--gz-outline); background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-craft__tab:focus-visible, .gz-craft__recipe:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-craft__tab-icon { display: grid; width: 20px; height: 20px; }
  .gz-craft__tab-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-craft__list { display: grid; align-content: start; gap: 8px; max-height: 440px; overflow: auto; padding: 4px 4px 6px; overscroll-behavior: contain; }
  .gz-craft__recipe {
    display: flex; align-items: center; gap: var(--gz-space-3); width: 100%; min-height: 56px; padding: 6px var(--gz-space-3) 6px 6px; text-align: left;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-shadow-plastic), var(--gz-surface);
    color: var(--gz-text); font: inherit; cursor: pointer;
    box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 3px 0 var(--gz-outline);
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-out), box-shadow var(--gz-motion-fast);
  }
  .gz-craft__recipe:hover { translate: 0 -2px; }
  .gz-craft__recipe[aria-selected="true"] { background: var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-primary) 18%, var(--gz-surface-top)); box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 3px 0 var(--gz-outline), 0 0 0 3px color-mix(in srgb, var(--gz-primary) 55%, transparent); }
  .gz-craft__recipe[data-state="locked"] { background: var(--gz-surface-sunken); box-shadow: none; }
  .gz-craft__recipe[data-state="locked"] .gz-craft__recipe-icon { filter: grayscale(0.9); opacity: 0.55; }
  .gz-craft__recipe[data-state="short"]:not([aria-selected="true"]) .gz-craft__recipe-icon { opacity: 0.8; }
  .gz-craft__recipe-icon, .gz-craft__title-icon, .gz-craft__job-icon { display: grid; flex-shrink: 0; place-items: center; width: 44px; height: 44px; padding: 4px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-craft__recipe-icon > *, .gz-craft__title-icon > *, .gz-craft__job-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-craft__recipe-text { display: grid; flex: 1; min-width: 0; gap: 2px; }
  .gz-craft__recipe-name { font-size: var(--gz-font-size-sm); line-height: 1.2; }
  .gz-craft__recipe-sub { overflow: hidden; color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; }
  .gz-craft__ready { flex-shrink: 0; padding: 1px 8px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-success); color: var(--gz-success-text); font-size: 12px; line-height: 1.4; }
  .gz-craft__lock { width: 18px; height: 18px; flex-shrink: 0; color: var(--gz-text-muted); }
  .gz-craft__empty, .gz-craft__pick { padding: var(--gz-space-6) var(--gz-space-4); color: var(--gz-text-muted); text-align: center; }

  .gz-craft__bench {
    display: grid; gap: var(--gz-space-4); min-width: 0; margin-bottom: 4px; padding: var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-shadow-plastic), var(--gz-surface-top);
    box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline);
  }
  .gz-craft__bench[data-empty] { place-items: center; min-height: 160px; background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-craft__title { display: flex; align-items: center; gap: var(--gz-space-3); }
  .gz-craft__title-icon { width: 52px; height: 52px; }
  .gz-craft__name { margin: 0; font-size: var(--gz-font-size-lg); line-height: 1.2; }
  .gz-craft__section { display: grid; gap: var(--gz-space-2); }
  .gz-craft__heading { color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); letter-spacing: 0.04em; text-transform: uppercase; }
  .gz-craft__ings { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr)); gap: 8px; margin: 0; padding: 0; list-style: none; }
  .gz-craft__ing, .gz-craft__out { display: flex; align-items: center; gap: var(--gz-space-2); min-width: 0; }
  .gz-craft__out { flex-wrap: wrap; }
  .gz-craft__slot { pointer-events: none; }
  .gz-craft__ing-name, .gz-craft__out-name { display: grid; flex: 1; min-width: 0; font-size: var(--gz-font-size-sm); line-height: 1.2; overflow-wrap: anywhere; }
  .gz-craft__ing-count { flex-shrink: 0; font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; color: var(--gz-text-muted); }
  .gz-craft__ing-count b { color: var(--gz-text); font-weight: inherit; }
  .gz-craft__ing[data-short] .gz-craft__ing-count, .gz-craft__ing[data-short] .gz-craft__ing-count b { color: var(--gz-danger-ink); }
  .gz-craft__time { padding: 2px 10px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); font-size: var(--gz-font-size-xs); font-variant-numeric: tabular-nums; }
  .gz-craft__time-label { color: var(--gz-text-muted); }
  .gz-craft__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-3); }
  .gz-craft__stepper { display: inline-flex; align-items: center; gap: var(--gz-space-2); }
  .gz-craft__stepper .gz-button { min-width: 44px; min-height: 44px; }
  .gz-craft__qty { min-width: 2.2ch; font-size: var(--gz-font-size-lg); font-variant-numeric: tabular-nums; text-align: center; }
  .gz-craft__go { flex: 1; min-width: 140px; min-height: 44px; margin-bottom: 0; }
  .gz-craft__hint { margin: -4px 0 0; color: var(--gz-danger-ink); font-size: var(--gz-font-size-sm); }

  .gz-craft__queue { display: grid; gap: var(--gz-space-2); }
  .gz-craft__jobs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 8px; margin: 0; padding: 0; list-style: none; }
  .gz-craft__job { display: flex; align-items: center; gap: var(--gz-space-3); min-width: 0; padding: 6px var(--gz-space-3) 6px 6px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface); }
  .gz-craft__job-body { display: grid; flex: 1; min-width: 0; gap: 6px; }
  .gz-craft__job-name { overflow: hidden; font-size: var(--gz-font-size-sm); text-overflow: ellipsis; white-space: nowrap; }
  .gz-craft__job-bar { display: block; height: 12px; overflow: hidden; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-craft__job-fill { display: block; height: 100%; border-radius: inherit; background: var(--gz-info); transition: width 500ms linear; }
  .gz-craft__job[data-done] .gz-craft__job-fill { background: var(--gz-success); }
  .gz-craft__job-time { flex-shrink: 0; font-size: var(--gz-font-size-xs); font-variant-numeric: tabular-nums; color: var(--gz-text-muted); }
  .gz-craft__job-btn { flex-shrink: 0; min-height: 40px; margin-bottom: 0; }
  @media (prefers-reduced-motion: reduce) { .gz-craft__recipe, .gz-craft__job-fill { transition: none; } .gz-craft__recipe:hover { translate: none; } }

  /* ---------- Order Board (v0.7) ---------- */
  .gz-orders { container: gz-orders / inline-size; display: grid; gap: var(--gz-space-3); width: 100%; min-width: 0; color: var(--gz-text); }
  .gz-orders__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2) var(--gz-space-4); }
  .gz-orders__title { font-size: var(--gz-font-size-lg); line-height: 1.2; }
  .gz-orders__refresh { margin-left: auto; padding: 4px 12px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; }
  .gz-orders__empty { padding: var(--gz-space-6) var(--gz-space-4); color: var(--gz-text-muted); text-align: center; }
  .gz-orders__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(var(--card, 260px), 100%), 1fr)); gap: 22px 16px; margin: 0; padding: 10px 4px 4px; list-style: none; }
  .gz-orders__note {
    position: relative; display: grid; align-content: start; gap: var(--gz-space-2); min-width: 0; margin-bottom: 4px; padding: var(--gz-space-4) var(--gz-space-3) var(--gz-space-3); rotate: var(--tilt, 0deg);
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), linear-gradient(180deg, color-mix(in srgb, var(--gz-reward) 16%, var(--gz-surface-top)), color-mix(in srgb, var(--gz-reward) 6%, var(--gz-surface)));
    box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline);
    transition: rotate var(--gz-motion-base) var(--gz-motion-ease-bounce), translate var(--gz-motion-fast) var(--gz-motion-ease-out);
  }
  .gz-orders__note:hover { rotate: 0deg; translate: 0 -2px; }
  .gz-orders__note[data-ready] { border-color: color-mix(in srgb, var(--gz-success) 70%, var(--gz-outline)); }
  .gz-orders__note[data-status="delivered"], .gz-orders__note[data-status="expired"] { background: var(--gz-surface-sunken); }
  .gz-orders__note[data-status="delivered"] > :not(.gz-orders__stamp, .gz-orders__pin), .gz-orders__note[data-status="expired"] > :not(.gz-orders__stamp, .gz-orders__pin) { opacity: 0.45; }
  .gz-orders__pin { position: absolute; left: 50%; top: -9px; width: 16px; height: 16px; translate: -50% 0; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: 50%; background: radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.55), transparent 45%), var(--gz-danger); box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-orders__discard { position: absolute; right: 2px; top: 2px; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: var(--gz-text-muted); cursor: pointer; }
  .gz-orders__discard svg { width: 16px; height: 16px; }
  .gz-orders__discard:hover { background: color-mix(in srgb, var(--gz-text) 8%, transparent); color: var(--gz-danger-ink); }
  .gz-orders__discard:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -2px; }
  .gz-orders__who { display: flex; align-items: center; gap: var(--gz-space-2); padding-right: 36px; }
  .gz-orders__portrait { display: grid; flex-shrink: 0; place-items: center; width: 44px; height: 44px; overflow: hidden; border: var(--gz-border-thick) solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-sunken); font-size: var(--gz-font-size-lg); }
  .gz-orders__portrait > * { width: 100%; height: 100%; object-fit: cover; }
  .gz-orders__who-text { display: grid; min-width: 0; gap: 2px; }
  .gz-orders__customer { overflow: hidden; line-height: 1.2; text-overflow: ellipsis; white-space: nowrap; }
  .gz-orders__time { min-height: 1em; font-size: var(--gz-font-size-xs); font-variant-numeric: tabular-nums; color: var(--gz-text-muted); }
  .gz-orders__time[data-urgent] { color: var(--gz-danger-ink); animation: gz-glint 1.2s ease-in-out infinite; }
  .gz-orders__label { color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); letter-spacing: 0.04em; text-transform: uppercase; }
  .gz-orders__items { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
  .gz-orders__item { display: flex; align-items: center; gap: var(--gz-space-2); min-width: 0; }
  .gz-orders__slot { pointer-events: none; }
  .gz-orders__item-name { flex: 1; min-width: 0; overflow: hidden; font-size: var(--gz-font-size-sm); text-overflow: ellipsis; white-space: nowrap; }
  .gz-orders__item-count { flex-shrink: 0; font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; color: var(--gz-text-muted); }
  .gz-orders__item-count b { color: var(--gz-text); font-weight: inherit; }
  .gz-orders__item[data-short] .gz-orders__item-count, .gz-orders__item[data-short] .gz-orders__item-count b { color: var(--gz-danger-ink); }
  .gz-orders__reward { display: flex; flex-wrap: wrap; align-items: center; gap: 4px var(--gz-space-3); padding-top: var(--gz-space-2); border-top: 2px dashed color-mix(in srgb, var(--gz-text-muted) 45%, transparent); }
  .gz-orders__prizes { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
  .gz-orders__prize { display: inline-flex; align-items: center; gap: 4px; font-size: var(--gz-font-size-sm); }
  .gz-orders__prize-icon { display: grid; width: 20px; height: 20px; }
  .gz-orders__prize-icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-orders__deliver { width: 100%; min-height: 44px; margin-bottom: 0; }
  .gz-orders__stamp { position: absolute; inset: 0; display: grid; place-items: center; border-radius: inherit; pointer-events: none; }
  .gz-orders__stamp > span {
    padding: 4px 18px; border: 4px solid var(--gz-success); border-radius: var(--gz-radius-md); background: color-mix(in srgb, var(--gz-surface-top) 85%, transparent);
    color: color-mix(in srgb, var(--gz-success) 55%, var(--gz-text)); font-size: var(--gz-font-size-xl); letter-spacing: 0.08em; text-transform: uppercase; rotate: -10deg;
    animation: gz-stamp 420ms var(--gz-motion-ease-bounce) both;
  }
  .gz-orders__stamp[data-status="expired"] > span { border-color: var(--gz-danger); color: var(--gz-danger-ink); }
  @media (prefers-reduced-motion: reduce) {
    .gz-orders__note { transition: none; }
    .gz-orders__note:hover { translate: none; }
    .gz-orders__time[data-urgent] { animation: none; }
    .gz-orders__stamp > span { animation: none; }
  }

  /* ---------- Leaderboard (v0.7) ---------- */
  .gz-ranks { container: gz-ranks / inline-size; display: grid; gap: var(--gz-space-3); width: 100%; min-width: 0; color: var(--gz-text); }
  .gz-ranks__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2) var(--gz-space-4); }
  .gz-ranks__title { font-size: var(--gz-font-size-lg); line-height: 1.2; }
  .gz-ranks__tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; max-width: 100%; margin-left: auto; padding: 4px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-ranks__tab { min-height: 36px; padding: 0 var(--gz-space-3); border: var(--gz-border-thin) solid transparent; border-radius: var(--gz-radius-sm); background: transparent; color: var(--gz-text-muted); font: inherit; font-size: var(--gz-font-size-sm); cursor: pointer; }
  .gz-ranks__tab:hover { color: var(--gz-text); }
  .gz-ranks__tab[aria-selected="true"] { border-color: var(--gz-outline); background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-ranks__tab:focus-visible, button.gz-ranks__step:focus-visible, button.gz-ranks__row:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-ranks__scroll { display: grid; align-content: start; gap: var(--gz-space-3); min-width: 0; }
  .gz-ranks__scroll[data-scroll] { overflow: auto; overscroll-behavior: contain; padding: 4px; }

  .gz-ranks__podium { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 8px; margin: 0; padding: 18px 0 0; list-style: none; width: 100%; max-width: 640px; justify-self: center; }
  .gz-ranks__spot { display: flex; min-width: 0; }
  .gz-ranks__step {
    --medal: var(--gz-reward); --lift: 0px;
    all: unset; box-sizing: border-box; position: relative; display: grid; justify-items: center; align-content: start; gap: 4px; width: 100%; min-width: 0; margin-bottom: 4px; padding: 22px 6px 10px; text-align: center;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg) var(--gz-radius-lg) var(--gz-radius-sm) var(--gz-radius-sm); color: var(--gz-text); font: inherit;
    background: var(--gz-shadow-plastic), linear-gradient(180deg, color-mix(in srgb, var(--medal) 28%, var(--gz-surface-top)), var(--gz-surface) 80%);
    box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline);
    min-height: calc(132px + var(--lift)); transition: translate var(--gz-motion-fast) var(--gz-motion-ease-out);
  }
  button.gz-ranks__step { cursor: pointer; }
  button.gz-ranks__step:hover { translate: 0 -2px; }
  .gz-ranks__spot[data-place="1"] .gz-ranks__step { --medal: #F2C14E; --lift: 28px; }
  .gz-ranks__spot[data-place="2"] .gz-ranks__step { --medal: #C9D0DA; --lift: 10px; }
  .gz-ranks__spot[data-place="3"] .gz-ranks__step { --medal: #D9955B; --lift: 0px; }
  .gz-ranks__spot[data-mine] .gz-ranks__step { box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline), 0 0 0 3px var(--gz-primary); }
  .gz-ranks__crown { position: absolute; left: 50%; top: -15px; display: grid; place-items: center; width: 30px; height: 30px; translate: -50% 0; border: var(--gz-border-thick) solid var(--gz-outline); border-radius: 50%; background: var(--medal); color: #2b2118; font-size: var(--gz-font-size-sm); line-height: 1; }
  .gz-ranks__avatar { display: grid; flex-shrink: 0; place-items: center; width: 40px; height: 40px; overflow: hidden; border: var(--gz-border-thick) solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-sunken); font-size: var(--gz-font-size-md); }
  .gz-ranks__avatar > * { width: 100%; height: 100%; object-fit: cover; }
  .gz-ranks__step .gz-ranks__avatar { width: 52px; height: 52px; }
  .gz-ranks__spot[data-place="1"] .gz-ranks__avatar { width: 64px; height: 64px; }
  .gz-ranks__name { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 6px; max-width: 100%; font-size: var(--gz-font-size-sm); line-height: 1.2; overflow-wrap: anywhere; }
  .gz-ranks__you { padding: 0 7px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-primary); color: var(--gz-primary-text); font-size: 12px; line-height: 1.5; }
  .gz-ranks__sub { max-width: 100%; overflow: hidden; color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); text-overflow: ellipsis; white-space: nowrap; }
  .gz-ranks__score { font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; }
  .gz-ranks__delta { display: inline-flex; align-items: center; flex-shrink: 0; font-size: var(--gz-font-size-xs); font-variant-numeric: tabular-nums; color: var(--gz-text-muted); }
  .gz-ranks__delta[data-dir="up"] { color: color-mix(in srgb, var(--gz-success) 60%, var(--gz-text)); }
  .gz-ranks__delta[data-dir="down"] { color: var(--gz-danger-ink); }

  .gz-ranks__rows { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
  .gz-ranks__row {
    all: unset; box-sizing: border-box; display: flex; align-items: center; gap: var(--gz-space-3); width: 100%; min-width: 0; min-height: 56px; padding: 6px var(--gz-space-3);
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface); color: var(--gz-text); font: inherit;
  }
  button.gz-ranks__row { cursor: pointer; transition: translate var(--gz-motion-fast) var(--gz-motion-ease-out); }
  button.gz-ranks__row:hover { translate: 0 -1px; background: var(--gz-surface-top); }
  .gz-ranks__row[data-mine] { border-width: var(--gz-border-thick); border-color: var(--gz-primary); background: color-mix(in srgb, var(--gz-primary) 14%, var(--gz-surface-top)); }
  .gz-ranks__rank { min-width: 2.4ch; font-size: var(--gz-font-size-md); font-variant-numeric: tabular-nums; text-align: center; color: var(--gz-text-muted); }
  .gz-ranks__row[data-mine] .gz-ranks__rank { color: var(--gz-text); }
  .gz-ranks__who { display: grid; flex: 1; min-width: 0; gap: 1px; }
  .gz-ranks__row .gz-ranks__name { justify-content: flex-start; flex-wrap: nowrap; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .gz-ranks__row .gz-ranks__score { flex-shrink: 0; }
  .gz-ranks__pin { position: sticky; bottom: 4px; z-index: 1; border-radius: var(--gz-radius-lg); animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out) both; }
  .gz-ranks__pin .gz-ranks__row { background: color-mix(in srgb, var(--gz-primary) 16%, var(--gz-surface-top)); box-shadow: 0 8px 18px -6px rgb(0 0 0 / 0.35), 0 3px 0 var(--gz-outline); }
  .gz-ranks__skeleton { display: flex; align-items: center; gap: var(--gz-space-3); min-height: 56px; padding: 6px var(--gz-space-3); border: var(--gz-border-thin) solid var(--gz-outline-soft); border-radius: var(--gz-radius-lg); background: var(--gz-surface); list-style: none; }
  .gz-ranks__sk-rank { width: 24px; height: 16px; }
  .gz-ranks__sk-avatar { width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; }
  .gz-ranks__sk-name { flex: 1; max-width: 160px; height: 16px; }
  .gz-ranks__sk-score { width: 56px; height: 16px; margin-left: auto; }
  .gz-ranks__more { justify-self: center; min-height: 44px; margin-bottom: 0; }
  .gz-ranks__empty { padding: var(--gz-space-6) var(--gz-space-4); color: var(--gz-text-muted); text-align: center; }
  @container gz-ranks (max-width: 419px) {
    .gz-ranks__podium { gap: 5px; }
    .gz-ranks__step { padding-inline: 3px; }
    .gz-ranks__step .gz-ranks__avatar { width: 44px; height: 44px; }
    .gz-ranks__spot[data-place="1"] .gz-ranks__avatar { width: 54px; height: 54px; }
    .gz-ranks__sub { display: none; }
    .gz-ranks__tabs { margin-left: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    button.gz-ranks__step, button.gz-ranks__row { transition: none; }
    button.gz-ranks__step:hover, button.gz-ranks__row:hover { translate: none; }
    .gz-ranks__pin { animation: none; }
  }


  /* ---------- Quest Log (v0.7) ---------- */
  /* reward chips, shared with Daily Reward */
  .gz-rwd { display: inline-flex; align-items: center; gap: 6px; padding: 3px 12px 3px 4px; border: 2px solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); color: var(--gz-text); font-size: 14px; font-weight: 700; line-height: 1.2; font-variant-numeric: tabular-nums; }
  .gz-rwd__icon { display: grid; flex-shrink: 0; place-items: center; width: 26px; height: 26px; }
  .gz-rwd__icon > svg, .gz-rwd__icon > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-rwd__letter { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: var(--cur, var(--gz-surface-top)); color: var(--gz-text); font-size: 13px; font-weight: 800; }
  .gz-rwd__text b { font-weight: 800; }
  .gz-rwd[data-layout="stack"] { flex-direction: column; gap: 1px; padding: 0; border: 0; background: none; font-size: 13px; }
  .gz-rwd[data-layout="stack"] .gz-rwd__icon { width: var(--rwd-icon, 36px); height: var(--rwd-icon, 36px); }
  .gz-rwd-list { display: flex; flex-wrap: wrap; gap: 6px 8px; }

  .gz-quests { container: gz-quests / inline-size; width: 100%; min-width: 0; color: var(--gz-text); }
  .gz-quests__layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .gz-quests__list-pane { min-width: 0; }
  .gz-quests__tabs-root { gap: 10px; }
  .gz-quests__tabs { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; width: 100%; }
  .gz-quests__tabs .gz-tabs__trigger { justify-content: center; padding-inline: 8px; }
  .gz-quests__scroll { max-height: var(--q-h); overflow: auto; margin: -4px -6px; padding: 4px 6px 10px; overscroll-behavior: contain; }
  .gz-quests__scroll:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -2px; }
  .gz-quests__count-pill { display: inline-grid; place-items: center; min-width: 22px; height: 20px; margin-left: 6px; padding: 0 6px; border-radius: 99px; background: var(--gz-surface-sunken); color: var(--gz-text); font-size: 12px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-quests__list { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
  .gz-quests__empty, .gz-quests__placeholder { margin: 0; padding: 28px 12px; color: var(--gz-text-muted); font-size: 15px; text-align: center; }

  .gz-quests__row {
    display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; min-height: 64px; padding: 10px 12px;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: var(--gz-shadow-plastic), var(--gz-surface-top); color: var(--gz-text); font: inherit; text-align: left; cursor: pointer;
    box-shadow: 0 3px 0 var(--gz-outline); -webkit-tap-highlight-color: transparent;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-quests__row:hover { translate: 0 -2px; box-shadow: 0 5px 0 var(--gz-outline); }
  .gz-quests__row:active { translate: 0 2px; box-shadow: 0 1px 0 var(--gz-outline); }
  .gz-quests__row:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-quests__row[data-selected] { background: var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-reward) 30%, var(--gz-surface-top)); }
  .gz-quests__row[data-status="claimed"], .gz-quests__row[data-status="failed"] { background: var(--gz-surface-sunken); box-shadow: 0 2px 0 color-mix(in srgb, var(--gz-outline) 55%, transparent); }
  .gz-quests__row-main { display: grid; gap: 3px; min-width: 0; }
  .gz-quests__row-title { font-size: 16px; font-weight: 800; line-height: 1.2; overflow-wrap: anywhere; }
  .gz-quests__row-sub { display: flex; flex-wrap: wrap; gap: 0 8px; color: var(--gz-text-muted); font-size: 12.5px; font-weight: 600; }
  .gz-quests__row-sub > span + span::before { content: "·"; margin-right: 8px; }
  .gz-quests__row-sub [data-late] { color: var(--gz-danger-ink, var(--gz-danger)); }
  .gz-quests__row-bar { display: block; height: 6px; overflow: hidden; border-radius: 99px; background: color-mix(in srgb, var(--gz-text) 14%, transparent); }
  .gz-quests__row-bar > span { display: block; height: 100%; border-radius: 99px; background: var(--gz-success); transition: width var(--gz-motion-base) var(--gz-motion-ease-out); }
  .gz-quests__row-tags { display: grid; justify-items: end; gap: 4px; }
  .gz-quests__pin { width: 20px; height: 20px; color: var(--gz-primary); }
  .gz-quests__giver { display: grid; flex-shrink: 0; place-items: center; width: 44px; height: 44px; padding: 5px; border: 2px solid var(--gz-outline); border-radius: 50%; background: color-mix(in srgb, var(--gz-info) 28%, var(--gz-surface-top)); color: var(--gz-text); font-size: 18px; font-weight: 800; box-shadow: 0 2px 0 var(--gz-outline); }
  .gz-quests__giver > svg, .gz-quests__giver > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-quests__tag { display: inline-block; padding: 1px 9px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-sunken); color: var(--gz-text); font-size: 12px; font-weight: 800; white-space: nowrap; }
  .gz-quests__tag[data-status="complete"] { background: var(--gz-reward); color: var(--gz-reward-text); animation: gz-quests-glint 1.8s ease-in-out infinite; }
  .gz-quests__tag[data-status="failed"] { background: var(--gz-danger); color: var(--gz-danger-text); }
  @keyframes gz-quests-glint { 0%, 100% { scale: 1; } 50% { scale: 1.08; } }

  /* details */
  .gz-quests__detail { min-width: 0; max-height: var(--q-h); overflow: auto; padding: 16px; border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface-top); box-shadow: 0 4px 0 var(--gz-outline), 0 12px 18px -10px var(--gz-contact); overscroll-behavior: contain; }
  .gz-quests__detail[data-empty] { display: grid; align-content: center; min-height: 200px; border-style: dashed; background: var(--gz-surface); box-shadow: none; }
  .gz-quests__detail-body { display: grid; gap: 14px; animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out) both; }
  .gz-quests__back { display: none; align-items: center; gap: 6px; justify-self: start; min-height: 44px; margin: -8px 0 -4px -8px; padding: 0 12px 0 6px; border: 0; border-radius: var(--gz-radius-full); background: none; color: var(--gz-text); font: inherit; font-weight: 800; cursor: pointer; }
  .gz-quests__back svg { width: 20px; height: 20px; }
  .gz-quests__back:hover { background: var(--gz-surface-sunken); }
  .gz-quests__back:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-quests__head { display: flex; align-items: center; gap: 12px; }
  .gz-quests__titles { flex: 1; min-width: 0; }
  .gz-quests__titles h3 { margin: 0; font-size: 20px; font-weight: 800; line-height: 1.2; overflow-wrap: anywhere; }
  .gz-quests__titles p { display: flex; flex-wrap: wrap; gap: 0 8px; margin: 2px 0 0; color: var(--gz-text-muted); font-size: 13.5px; font-weight: 600; }
  .gz-quests__titles p > span + span::before { content: "·"; margin-right: 8px; }
  .gz-quests__desc { font-size: 15px; line-height: 1.5; }
  .gz-quests__section { display: grid; gap: 8px; }
  .gz-quests__section h4 { margin: 0; color: var(--gz-text-muted); font-size: 12px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }
  .gz-quests__objectives { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
  .gz-quests__objectives > li { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; align-items: center; gap: 4px 8px; margin: 0; padding: 0; }
  .gz-quests__objectives .gz-quests__bar { grid-column: 2 / -1; }
  .gz-quests__check { display: grid; place-items: center; width: 22px; height: 22px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-sunken); }
  .gz-quests__check svg { width: 14px; height: 14px; }
  [data-done] > .gz-quests__check { background: var(--gz-success); color: var(--gz-success-text); }
  .gz-quests__objective { font-size: 15px; font-weight: 700; overflow-wrap: anywhere; }
  [data-done] > .gz-quests__objective { color: var(--gz-text-muted); text-decoration: line-through; text-decoration-thickness: 2px; }
  .gz-quests__count { font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-quests__bar { display: block; height: 10px; overflow: hidden; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-quests__bar-fill { display: block; height: 100%; border-radius: 99px; background: var(--gz-success); transition: width var(--gz-motion-base) var(--gz-motion-ease-out); }
  .gz-quests__time { margin: 0; font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-quests__time[data-late] { color: var(--gz-danger-ink, var(--gz-danger)); }
  .gz-quests__time[data-muted] { color: var(--gz-text-muted); font-weight: 600; }
  .gz-quests__actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .gz-quests__actions .gz-button { min-height: 44px; }
  .gz-quests__btn-pin { width: 18px; height: 18px; margin-right: 6px; }
  .gz-quests__actions [aria-pressed="true"] .gz-quests__btn-pin { color: var(--gz-primary); }

  /* narrow: a stacked view, the list or the details with a back button */
  @container gz-quests (max-width: 639px) {
    .gz-quests__layout[data-detail] .gz-quests__list-pane { display: none; }
    .gz-quests__layout:not([data-detail]) .gz-quests__detail { display: none; }
    .gz-quests__back { display: inline-flex; }
    .gz-quests__detail { max-height: none; }
  }
  @container gz-quests (min-width: 640px) {
    .gz-quests__layout { grid-template-columns: minmax(290px, 0.9fr) minmax(0, 1.3fr); align-items: start; }
  }

  /* HUD tracker */
  .gz-qtrack { display: grid; gap: 8px; width: 270px; max-width: 100%; padding: 10px 12px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-shadow-plastic), var(--gz-surface-top); color: var(--gz-text); box-shadow: 0 3px 0 var(--gz-outline), 0 10px 16px -10px var(--gz-contact); }
  .gz-qtrack__title { color: var(--gz-text-muted); font-size: 12px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }
  .gz-qtrack__list { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
  .gz-qtrack__quest { display: grid; gap: 4px; margin: 0; padding: 0; }
  .gz-qtrack__name { justify-self: start; padding: 0; border: 0; background: none; color: var(--gz-text); font: inherit; font-size: 14.5px; font-weight: 800; text-align: left; }
  button.gz-qtrack__name { min-height: 24px; cursor: pointer; text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--gz-text) 30%, transparent); text-underline-offset: 3px; }
  button.gz-qtrack__name:hover { text-decoration-color: currentColor; }
  button.gz-qtrack__name:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; border-radius: 4px; }
  .gz-qtrack__ready { justify-self: start; padding: 1px 9px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-reward); color: var(--gz-reward-text); font-size: 12px; font-weight: 800; }
  .gz-qtrack__objs { display: grid; gap: 5px; margin: 0; padding: 0; list-style: none; }
  .gz-qtrack__objs > li { display: grid; gap: 3px; margin: 0; padding: 0; }
  .gz-qtrack__obj-row { display: flex; justify-content: space-between; gap: 8px; font-size: 12.5px; font-weight: 600; }
  .gz-qtrack__obj { min-width: 0; overflow-wrap: anywhere; }
  .gz-qtrack__n { font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-qtrack li[data-done] .gz-qtrack__obj { color: var(--gz-text-muted); text-decoration: line-through; }
  .gz-qtrack .gz-quests__bar { height: 7px; border-width: 1.5px; box-shadow: none; }

  @media (prefers-reduced-motion: reduce) {
    .gz-quests__row, .gz-quests__row-bar > span, .gz-quests__bar-fill { transition-duration: 1ms !important; }
    .gz-quests__tag[data-status="complete"], .gz-quests__detail-body { animation: none !important; }
    .gz-quests__row:hover { translate: none; }
  }

  /* ---------- Achievements (v0.7) ---------- */
  .gz-ach { container: gz-ach / inline-size; display: grid; gap: 14px; width: 100%; min-width: 0; color: var(--gz-text); }
  .gz-ach__header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
  .gz-ach__stats { display: grid; flex: 1 1 220px; gap: 6px; min-width: 0; }
  .gz-ach__count { font-size: 18px; font-weight: 800; line-height: 1.2; }
  .gz-ach__score { color: var(--gz-text-muted); font-size: 14px; font-weight: 700; }
  .gz-ach__meter { display: block; height: 12px; overflow: hidden; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-ach__meter > span { display: block; height: 100%; border-radius: 99px; background: var(--gz-reward); transition: width var(--gz-motion-slow) var(--gz-motion-ease-out); }
  .gz-ach__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 12px; margin: 0; padding: 0 0 4px; list-style: none; }
  .gz-ach__grid > li { display: grid; margin: 0; padding: 0; }
  .gz-ach__badge {
    display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 7px; width: 100%; min-height: 128px; padding: 12px 8px 10px;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: var(--gz-shadow-plastic), var(--gz-surface-top); color: var(--gz-text); font: inherit; text-align: center; cursor: pointer;
    box-shadow: 0 3px 0 var(--gz-outline); -webkit-tap-highlight-color: transparent;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-ach__badge:hover { translate: 0 -2px; box-shadow: 0 5px 0 var(--gz-outline); }
  .gz-ach__badge:active { translate: 0 2px; box-shadow: 0 1px 0 var(--gz-outline); }
  .gz-ach__badge:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-ach__badge[data-selected] { background: var(--gz-shadow-plastic), color-mix(in srgb, var(--rarity, var(--gz-reward)) 24%, var(--gz-surface-top)); }
  .gz-ach__badge[data-state="locked"] { background: var(--gz-surface-sunken); box-shadow: 0 2px 0 color-mix(in srgb, var(--gz-outline) 55%, transparent); }
  .gz-ach__badge[data-state="locked"][data-selected] { background: color-mix(in srgb, var(--rarity, var(--gz-reward)) 14%, var(--gz-surface-sunken)); }
  .gz-ach__medal {
    display: grid; flex-shrink: 0; place-items: center; width: 60px; height: 60px; padding: 11px; border: 3px solid var(--rarity, var(--gz-outline)); border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, color-mix(in srgb, #fff 55%, transparent), transparent 55%), color-mix(in srgb, var(--rarity, var(--gz-reward)) 30%, var(--gz-surface-top));
    box-shadow: 0 0 0 2px var(--gz-outline), 0 3px 0 2px var(--gz-outline); color: var(--gz-text);
  }
  .gz-ach__medal > svg, .gz-ach__medal > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-ach__badge[data-state="locked"] .gz-ach__medal { border-color: color-mix(in srgb, var(--gz-text-muted) 60%, transparent); background: var(--gz-surface); box-shadow: 0 0 0 2px color-mix(in srgb, var(--gz-outline) 55%, transparent); }
  .gz-ach__badge[data-state="locked"] .gz-ach__medal > :is(svg, img) { filter: grayscale(1); opacity: 0.45; }
  .gz-ach__q { color: var(--gz-text-muted); font-size: 26px; font-weight: 800; line-height: 1; }
  .gz-ach__badge[data-state="unlocked"] .gz-ach__q { color: var(--gz-text); }
  .gz-ach__name { display: -webkit-box; overflow: hidden; font-size: 13.5px; font-weight: 800; line-height: 1.2; overflow-wrap: anywhere; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; }
  .gz-ach__badge[data-state="locked"] .gz-ach__name { color: var(--gz-text-muted); }
  .gz-ach__prog { display: block; width: 78%; height: 7px; margin-top: auto; overflow: hidden; border: 1.5px solid var(--gz-outline); border-radius: 99px; background: var(--gz-surface-top); }
  .gz-ach__prog > span { display: block; height: 100%; background: var(--gz-success); }
  .gz-ach__empty, .gz-ach__hint { margin: 0; padding: 20px 12px; color: var(--gz-text-muted); font-size: 15px; text-align: center; }
  .gz-ach__hint { padding: 0; }
  .gz-ach__detail { display: grid; align-content: center; min-height: 92px; padding: 14px 16px; border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-surface-top); box-shadow: 0 4px 0 var(--gz-outline); }
  .gz-ach__detail[data-empty] { border-style: dashed; background: var(--gz-surface); box-shadow: none; }
  .gz-ach__detail-body { display: flex; align-items: center; gap: 16px; animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out) both; }
  .gz-ach__detail-text { display: grid; gap: 4px; min-width: 0; }
  .gz-ach__detail-text p { margin: 0; font-size: 14.5px; line-height: 1.4; }
  .gz-ach__detail-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 17px; }
  .gz-ach__pts { padding: 1px 9px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-reward); color: var(--gz-reward-text); font-size: 12.5px; font-weight: 800; }
  .gz-ach .gz-ach__when { color: var(--gz-text-muted); font-size: 13px; font-weight: 700; }

  /* unlock toast (achievementToast) */
  .gz-toast--achievement { --tone: color-mix(in srgb, var(--gz-reward) 22%, var(--gz-surface-top)); }
  .gz-toast--achievement [data-icon] { width: 52px; height: 52px; }
  .gz-ach-toast { display: grid; gap: 1px; }
  .gz-ach-toast__kicker { color: var(--gz-text); font-size: 12px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }
  .gz-ach-toast__medal {
    display: grid; place-items: center; width: 100%; height: 100%; padding: 8px; border: 3px solid var(--rarity, var(--gz-outline)); border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, color-mix(in srgb, #fff 55%, transparent), transparent 55%), color-mix(in srgb, var(--rarity, var(--gz-reward)) 35%, var(--gz-surface-top));
    box-shadow: 0 0 0 2px var(--gz-outline), 0 3px 0 2px var(--gz-outline); color: var(--gz-text); font-weight: 800;
    animation: gz-ach-pop 700ms var(--gz-motion-ease-out) 120ms both;
  }
  .gz-ach-toast__medal > svg, .gz-ach-toast__medal > img { width: 100%; height: 100%; object-fit: contain; }
  @keyframes gz-ach-pop { 0% { opacity: 0; scale: 0.2; rotate: -40deg; } 55% { opacity: 1; scale: 1.28; rotate: 12deg; } 78% { scale: 0.94; rotate: -4deg; } 100% { scale: 1; rotate: 0deg; } }

  @media (prefers-reduced-motion: reduce) {
    .gz-ach__badge, .gz-ach__meter > span { transition-duration: 1ms !important; }
    .gz-ach__badge:hover { translate: none; }
    .gz-ach__detail-body, .gz-ach-toast__medal { animation: none !important; }
  }

  /* ---------- Daily Reward (v0.7) ---------- */
  .gz-daily { container: gz-daily / inline-size; display: grid; gap: 14px; width: 100%; min-width: 0; padding: 16px; border: 3px solid var(--gz-outline); border-radius: var(--gz-radius-xl); background: var(--gz-shadow-plastic), var(--gz-surface-top); color: var(--gz-text); box-shadow: 0 4px 0 var(--gz-outline), 0 14px 20px -12px var(--gz-contact); }
  .gz-daily[data-bare] { padding: 0; border: 0; background: none; box-shadow: none; }
  .gz-daily__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; }
  .gz-daily__title { margin: 0; font-size: 20px; font-weight: 800; line-height: 1.2; }
  .gz-daily__streak { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; padding: 3px 12px 3px 8px; border: 2px solid var(--gz-outline); border-radius: 99px; background: color-mix(in srgb, var(--gz-reward) 35%, var(--gz-surface-top)); color: var(--gz-text); font-size: 14px; font-weight: 800; }
  .gz-daily__streak svg { width: 20px; height: 20px; }
  .gz-daily__grid { display: grid; grid-template-columns: repeat(var(--dr-cols, 4), minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0 0 4px; list-style: none; }
  .gz-daily__cell { display: grid; margin: 0; padding: 0; }
  .gz-daily__cell[data-big] { grid-column: span 2; }
  .gz-daily__tile {
    --rwd-icon: 36px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-height: 108px; padding: 8px 6px;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-shadow-plastic), var(--gz-surface-top); color: var(--gz-text);
    font: inherit; text-align: center; box-shadow: 0 3px 0 var(--gz-outline); -webkit-tap-highlight-color: transparent;
  }
  .gz-daily__tile[data-big] { --rwd-icon: 52px; background: var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-reward) 16%, var(--gz-surface-top)); }
  button.gz-daily__tile { cursor: pointer; transition: box-shadow var(--gz-motion-fast) ease-out; }
  button.gz-daily__tile:active { translate: 0 2px; box-shadow: 0 1px 0 var(--gz-outline); }
  .gz-daily__tile:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-daily__day { color: var(--gz-text-muted); font-size: 12.5px; font-weight: 800; line-height: 1.2; }
  .gz-daily__icon { display: grid; place-items: center; width: var(--rwd-icon); height: var(--rwd-icon); }
  .gz-daily__icon > svg, .gz-daily__icon > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-daily__rewards { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center; gap: 4px 8px; }
  .gz-daily__foot { display: grid; place-items: center; min-height: 24px; }
  .gz-daily__done { display: grid; place-items: center; width: 24px; height: 24px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-success); color: var(--gz-success-text); }
  .gz-daily__done svg { width: 14px; height: 14px; }
  .gz-daily__pill { padding: 1px 12px; border: 2px solid var(--gz-outline); border-radius: 99px; background: var(--gz-reward); color: var(--gz-reward-text); font-size: 12.5px; font-weight: 800; }
  .gz-daily__miss { color: var(--gz-text-muted); font-size: 12px; font-weight: 800; }
  .gz-daily__tile[data-state="claimed"] { background: var(--gz-surface-sunken); box-shadow: 0 2px 0 color-mix(in srgb, var(--gz-outline) 55%, transparent); }
  /* A claimed day dims its pictures, not its text: the amounts keep the muted text colour, which meets 4.5:1. */
  .gz-daily__tile[data-state="claimed"] :is(.gz-daily__icon, .gz-daily__rewards .gz-rwd__icon) { opacity: 0.6; }
  .gz-daily__tile[data-state="claimed"] .gz-daily__rewards { color: var(--gz-text-muted); }
  .gz-daily__tile[data-state="missed"] { border-style: dashed; border-color: color-mix(in srgb, var(--gz-outline) 55%, transparent); background: var(--gz-surface-sunken); box-shadow: none; }
  .gz-daily__tile[data-state="missed"] :is(.gz-daily__icon, .gz-daily__rewards) { opacity: 0.5; filter: grayscale(1); }
  .gz-daily__tile[data-state="today"] { background: var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-reward) 38%, var(--gz-surface-top)); box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--gz-reward) 55%, transparent); }
  .gz-daily__tile[data-state="today"] .gz-daily__day { color: var(--gz-text); }
  button.gz-daily__tile[data-state="today"] { animation: gz-daily-bounce 1.6s ease-in-out infinite; }
  button.gz-daily__tile[data-state="today"]:hover { animation-play-state: paused; }
  @keyframes gz-daily-bounce { 0%, 100% { translate: 0 0; } 40% { translate: 0 -5px; } 60% { translate: 0 -5px; } 80% { translate: 0 0; } }
  .gz-daily__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 14px; }
  .gz-daily__bar:empty { display: none; }
  .gz-daily__status { font-size: 15px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .gz-daily__bar .gz-button { min-height: 44px; margin-left: auto; }
  @container gz-daily (min-width: 560px) {
    .gz-daily:not([data-columns]) .gz-daily__grid { grid-template-columns: repeat(var(--dr-slots), minmax(0, 1fr)); }
    .gz-daily__tile { min-height: 132px; }
  }
  @media (prefers-reduced-motion: reduce) {
    button.gz-daily__tile[data-state="today"] { animation: none !important; }
  }

  .gz-skeleton { border-radius: var(--gz-radius-md); background: linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--gz-surface-top) 70%, transparent) 50%, transparent 70%) 0 0 / 300% 100%, var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); animation: gz-sheen 1.6s ease-in-out infinite; }

  /* ---------- Pagination ---------- */
  .gz-pagination { display: flex; justify-content: center; }
  .gz-pagination__list { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gz-space-2); margin: 0; padding: 0; list-style: none; }
  .gz-pagination__ellipsis { display: inline-grid; place-items: center; width: 36px; height: 36px; color: var(--gz-text-muted); }

  /* ---------- Motion utilities ---------- */
  .gz-motion-pop { animation: gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out) both; }
  .gz-motion-bounce-in { animation: gz-bounce-in-up var(--gz-motion-slow) var(--gz-motion-ease-out) both; }
  .gz-motion-rise { animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out) both; }
  .gz-motion-jelly { animation: gz-jelly 520ms var(--gz-motion-ease-out) both; }
  .gz-motion-wiggle { animation: gz-wiggle 520ms ease-in-out both; }
  .gz-motion-shake { animation: gz-shake 360ms var(--gz-motion-ease-out) both; }
  .gz-motion-swing { transform-origin: top center; animation: gz-swing 600ms var(--gz-motion-ease-out) both; }
  .gz-motion-float { animation: gz-bob 2.4s ease-in-out infinite; }
  .gz-motion-spin { animation: gz-spin 0.9s linear infinite; }

  /* ---------- Dialogue Box (v0.7) ---------- */
  .gz-dialogue {
    --speaker: var(--gz-reward);
    --pad: 16px;
    position: relative; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 16px; width: 100%; max-width: 960px; margin-inline: auto; min-width: 0;
    padding: calc(var(--pad) + 8px) calc(var(--pad) + 4px) calc(var(--pad) + 4px);
    border: var(--gz-border-frame) solid var(--gz-outline); border-radius: var(--gz-radius-xl);
    background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 60%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow: inset 0 0 0 3px var(--gz-outline-soft), inset 0 6px 0 3px rgb(255 255 255 / 0.22), 0 8px 0 var(--gz-outline), 0 20px 24px -8px var(--gz-contact);
    font-family: var(--gz-font-family); line-height: 1.5; font-size: 1.05rem;
    animation: gz-bounce-in-up var(--gz-motion-slow) var(--gz-motion-ease-out) both;
    -webkit-tap-highlight-color: transparent; cursor: pointer;
  }
  .gz-dialogue[data-size="sm"] { font-size: 0.95rem; --pad: 12px; }
  .gz-dialogue[data-size="lg"] { font-size: 1.25rem; --pad: 20px; }
  .gz-dialogue[data-side="right"] { flex-direction: row-reverse; }
  .gz-dialogue[data-position="bottom"] { position: absolute; z-index: 5; left: 12px; right: 12px; bottom: 16px; width: auto; max-width: 760px; margin-inline: auto; }
  .gz-dialogue:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 4px; }
  .gz-dialogue__portrait {
    display: grid; place-items: center; flex-shrink: 0; width: 96px; height: 96px; margin-top: 4px; overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--speaker) 40%, var(--gz-surface-top)), color-mix(in srgb, var(--speaker) 16%, var(--gz-surface-sunken)) 80%);
    box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--speaker) 55%, transparent);
  }
  .gz-dialogue[data-size="sm"] .gz-dialogue__portrait { width: 72px; height: 72px; }
  .gz-dialogue[data-size="lg"] .gz-dialogue__portrait { width: 120px; height: 120px; }
  .gz-dialogue__portrait > * { width: 86%; height: 86%; object-fit: contain; }
  .gz-dialogue__main { display: grid; flex: 1 1 15rem; align-content: start; gap: 8px; min-width: 0; min-height: 4.5em; padding-right: 4px; }
  .gz-dialogue__name {
    position: absolute; top: calc(-1 * var(--gz-border-frame) - 16px); left: 28px; max-width: calc(100% - 56px); padding: 3px 16px 4px;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-full);
    background: var(--gz-shadow-plastic), color-mix(in srgb, var(--speaker) 45%, var(--gz-surface-top));
    color: var(--gz-text); font-size: 0.9em; font-weight: 700; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-outline);
  }
  .gz-dialogue[data-side="right"] .gz-dialogue__name { left: auto; right: 28px; }
  .gz-dialogue__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
  .gz-dialogue__text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; padding-right: 36px; }
  .gz-dialogue__rest { visibility: hidden; }
  .gz-dialogue__choices { display: grid; gap: 10px; margin: 6px 0 0; padding: 0 0 4px; list-style: none; }
  .gz-dialogue__choices li { display: contents; margin: 0; }
  .gz-dialogue__choice {
    display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 6px 14px 6px 8px; text-align: left;
    border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); font: inherit; font-size: 0.95em; cursor: pointer;
    box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline); translate: 0 -2px;
    animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out) both;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-dialogue__choices li:nth-child(2) .gz-dialogue__choice { animation-delay: 60ms; }
  .gz-dialogue__choices li:nth-child(3) .gz-dialogue__choice { animation-delay: 120ms; }
  .gz-dialogue__choices li:nth-child(n+4) .gz-dialogue__choice { animation-delay: 180ms; }
  .gz-dialogue__choice:hover:not([aria-disabled]) { translate: 0 -3px; box-shadow: var(--gz-shadow-rim), 0 5px 0 var(--gz-outline); }
  .gz-dialogue__choice:active:not([aria-disabled]) { translate: 0 1px; box-shadow: var(--gz-shadow-well), 0 1px 0 var(--gz-outline); }
  .gz-dialogue__choice:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-dialogue__choice[aria-disabled] { opacity: 0.6; border-style: dashed; cursor: not-allowed; box-shadow: var(--gz-shadow-well); translate: 0 0; }
  .gz-dialogue__key {
    display: grid; place-items: center; flex-shrink: 0; width: 30px; height: 30px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: 50%;
    background: var(--gz-reward); color: var(--gz-reward-text); font-size: 0.85em; font-weight: 800; font-variant-numeric: tabular-nums;
  }
  .gz-dialogue__choice[aria-disabled] .gz-dialogue__key { background: var(--gz-surface-sunken); color: var(--gz-text); }
  .gz-dialogue__label { display: grid; min-width: 0; }
  .gz-dialogue__label small { color: var(--gz-text-muted); font-size: 0.8em; }
  .gz-dialogue__next {
    position: absolute; right: 10px; bottom: 6px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0;
    border: 0; border-radius: 50%; background: transparent; color: var(--gz-outline); cursor: pointer;
    animation: gz-bob 1s ease-in-out infinite;
  }
  .gz-dialogue__next svg { width: 28px; height: 28px; }
  .gz-dialogue__next:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 0; }
  .gz-dialogue__skip.gz-button { position: absolute; top: 6px; right: 8px; min-height: 36px; }
  .gz-dialogue[data-side="right"] .gz-dialogue__skip.gz-button { right: auto; left: 8px; }
  .gz-dialogue:has(.gz-dialogue__skip) .gz-dialogue__main { padding-top: 22px; }
  .gz-dialogue[data-narration] .gz-dialogue__text { font-style: italic; }
  @media (max-width: 520px) {
    .gz-dialogue { gap: 12px; }
    .gz-dialogue__portrait { width: 64px; height: 64px; }
    .gz-dialogue[data-size="lg"] .gz-dialogue__portrait { width: 80px; height: 80px; }
    .gz-dialogue[data-position="bottom"] { left: 8px; right: 8px; bottom: 12px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .gz-dialogue, .gz-dialogue__choice, .gz-dialogue__next { animation: none !important; }
  }

  /* ---------- Reward Reveal (v0.7) ---------- */
  .gz-reward__overlay { background: radial-gradient(60% 50% at 50% 38%, color-mix(in srgb, var(--gz-reward) 28%, transparent), transparent 70%), var(--gz-overlay); -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); }
  .gz-reward { max-width: 520px; gap: var(--gz-space-3); padding-top: var(--gz-space-4); text-align: center; overflow-x: hidden; }
  .gz-reward__hero { position: relative; display: grid; place-items: center; height: 168px; margin: 0 -8px; }
  .gz-reward__rays {
    position: absolute; left: 50%; top: 50%; width: 320px; height: 320px; margin: -160px 0 0 -160px; border-radius: 50%; pointer-events: none;
    background: repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--gz-reward) 55%, transparent) 0 9deg, transparent 9deg 24deg);
    -webkit-mask-image: radial-gradient(circle, #000 0 22%, transparent 68%); mask-image: radial-gradient(circle, #000 0 22%, transparent 68%);
    animation: gz-spin 22s linear infinite, gz-fade-in 700ms ease-out both;
  }
  .gz-reward__chest { position: relative; width: 168px; height: 144px; overflow: visible; animation: gz-bounce-in-up var(--gz-motion-slow) var(--gz-motion-ease-out) both; }
  .gz-reward__lid { transform-box: fill-box; transform-origin: 50% 100%; animation: gz-reward-lid 620ms var(--gz-motion-ease-bounce) 380ms both; }
  .gz-reward__chest-glow { opacity: 0; animation: gz-fade-in 400ms ease-out 520ms both; filter: blur(3px); }
  .gz-reward__bigstar { width: 110px; height: 110px; animation: gz-bounce-in var(--gz-motion-slow) var(--gz-motion-ease-out) both, gz-bob 2.4s ease-in-out 400ms infinite; filter: drop-shadow(0 6px 0 var(--gz-outline)); }
  .gz-reward__badge { position: relative; display: grid; place-items: center; width: 132px; height: 132px; animation: gz-reward-badge 700ms var(--gz-motion-ease-bounce) both; }
  .gz-reward__badge-star { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 6px 0 var(--gz-outline)); }
  .gz-reward__badge-level { position: relative; margin-top: 6px; color: var(--gz-reward-text); font-size: 40px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .gz-reward__badge-arrow { position: relative; width: 44px; height: 44px; margin-top: 6px; }
  .gz-reward__spark { position: absolute; width: 22px; height: 22px; animation: gz-reward-twinkle 1.8s ease-in-out infinite; }
  .gz-reward__spark--a { left: 22%; top: 14%; }
  .gz-reward__spark--b { right: 20%; top: 26%; width: 16px; height: 16px; animation-delay: 500ms; }
  .gz-reward__spark--c { left: 30%; bottom: 8%; width: 14px; height: 14px; animation-delay: 1000ms; }
  .gz-reward__head { display: grid; gap: 4px; }
  .gz-reward__title { font-family: var(--gz-font-family-display); font-size: var(--gz-font-size-2xl); line-height: 1.15; animation: gz-rise var(--gz-motion-slow) var(--gz-motion-ease-out) 200ms both; }
  .gz-reward__subtitle { animation: gz-rise var(--gz-motion-slow) var(--gz-motion-ease-out) 280ms both; }
  .gz-reward__list { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 120px)); justify-content: center; gap: 14px 12px; margin: 4px 0 0; padding: 0; list-style: none; }
  .gz-reward__item {
    --rarity: var(--gz-outline-soft);
    position: relative; display: grid; justify-items: center; align-content: start; gap: 4px; margin: 0; padding: 12px 6px 8px;
    border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity) 80%, var(--gz-outline)); border-radius: var(--gz-radius-lg);
    background: radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--rarity) 30%, transparent), transparent 72%), var(--gz-surface-top);
    box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline);
    animation: gz-reward-pop 560ms var(--gz-motion-ease-bounce) calc(520ms + var(--i, 0) * var(--stagger, 140ms)) both;
  }
  .gz-reward__item[data-rarity="rare"] { box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 14px color-mix(in srgb, var(--rarity) 45%, transparent); }
  .gz-reward__item:is([data-rarity="epic"], [data-rarity="legendary"]) {
    animation: gz-reward-pop 560ms var(--gz-motion-ease-bounce) calc(520ms + var(--i, 0) * var(--stagger, 140ms)) both, gz-reward-glow 2.2s ease-in-out calc(1080ms + var(--i, 0) * var(--stagger, 140ms)) infinite;
  }
  .gz-reward__icon { display: grid; place-items: center; width: 60px; height: 60px; }
  .gz-reward__icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-reward__amount {
    position: absolute; top: -10px; right: -8px; min-width: 32px; padding: 1px 8px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full);
    background: var(--gz-reward); color: var(--gz-reward-text); font-size: 14px; font-weight: 800; line-height: 1.5; font-variant-numeric: tabular-nums; box-shadow: 0 2px 0 var(--gz-outline);
  }
  .gz-reward__name { font-size: var(--gz-font-size-sm); font-weight: 700; line-height: 1.25; overflow-wrap: anywhere; }
  .gz-reward__rarity { color: var(--gz-text-muted); font-size: var(--gz-font-size-xs); line-height: 1.2; }
  .gz-reward__actions { display: flex; flex-direction: column; gap: 12px; margin-top: 4px; animation: gz-rise var(--gz-motion-slow) var(--gz-motion-ease-out) 400ms both; }
  .gz-reward__actions > .gz-button { width: 100%; }
  @media (min-width: 480px) { .gz-reward__actions { flex-direction: row-reverse; } .gz-reward__actions > .gz-button { flex: 1 1 0; width: auto; } }
  @media (max-width: 520px) { .gz-reward__hero { height: 148px; } .gz-reward__title { font-size: var(--gz-font-size-xl); } }
  @keyframes gz-reward-lid { 0% { translate: 0 0; rotate: 0deg; } 100% { translate: 0 -22px; rotate: -16deg; } }
  @keyframes gz-reward-pop { 0% { opacity: 0; scale: 0.3; translate: 0 18px; rotate: -8deg; } 60% { opacity: 1; scale: 1.12; rotate: 3deg; translate: 0 0; } 100% { opacity: 1; scale: 1; rotate: 0deg; translate: 0 0; } }
  @keyframes gz-reward-glow { 0%, 100% { box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent); } 50% { box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent); } }
  @keyframes gz-reward-badge { 0% { opacity: 0; scale: 0.2; rotate: -40deg; } 60% { opacity: 1; scale: 1.15; rotate: 8deg; } 100% { scale: 1; rotate: 0deg; } }
  @keyframes gz-reward-twinkle { 0%, 100% { opacity: 0.2; scale: 0.5; rotate: 0deg; } 50% { opacity: 1; scale: 1.1; rotate: 20deg; } }
  @media (prefers-reduced-motion: reduce) {
    .gz-reward__item, .gz-reward__item:is([data-rarity="epic"], [data-rarity="legendary"]), .gz-reward__rays, .gz-reward__chest, .gz-reward__bigstar, .gz-reward__badge,
    .gz-reward__title, .gz-reward__subtitle, .gz-reward__actions, .gz-reward__chest-glow { animation: none !important; }
    .gz-reward__lid { animation: none !important; translate: 0 -22px; rotate: -16deg; }
    .gz-reward__chest-glow { opacity: 1; }
    .gz-reward__spark { animation: none !important; opacity: 0.8; }
    .gz-reward__item:is([data-rarity="epic"], [data-rarity="legendary"]) { box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 20px 3px color-mix(in srgb, var(--rarity) 60%, transparent); }
  }

  /* ---------- Game Menu (v0.7) ---------- */
  .gz-gamemenu__overlay { background: radial-gradient(70% 60% at 50% 40%, rgb(0 0 0 / 0.12), transparent), var(--gz-overlay); -webkit-backdrop-filter: blur(8px) saturate(0.85); backdrop-filter: blur(8px) saturate(0.85); }
  .gz-gamemenu { max-width: 420px; gap: var(--gz-space-4); padding-top: var(--gz-space-5); }
  .gz-gamemenu[data-view="settings"] { max-width: 680px; }
  .gz-gamemenu__head { display: grid; gap: 4px; text-align: center; }
  .gz-gamemenu__title { margin: 0; font-family: var(--gz-font-family-display); font-size: var(--gz-font-size-2xl); line-height: 1.15; }
  .gz-gamemenu__subtitle { margin: 0; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-gamemenu__list { display: grid; gap: 14px; padding-bottom: 6px; }
  .gz-gamemenu__item.gz-button { width: 100%; justify-content: flex-start; min-height: 56px; height: auto; padding-block: 8px; text-align: left; }
  .gz-gamemenu__item[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; }
  .gz-gamemenu__icon { display: grid; flex-shrink: 0; width: 30px; height: 30px; }
  .gz-gamemenu__icon > * { width: 100%; height: 100%; object-fit: contain; }
  .gz-gamemenu__text { display: grid; min-width: 0; line-height: 1.2; }
  .gz-gamemenu__text small { font-size: var(--gz-font-size-sm); font-weight: 400; opacity: 0.85; }
  .gz-gamemenu__confirm { display: grid; gap: var(--gz-space-5); padding: var(--gz-space-3) 0 var(--gz-space-1); text-align: center; }
  .gz-gamemenu__buttons { display: flex; flex-direction: column-reverse; gap: 14px; }
  .gz-gamemenu__buttons > .gz-button { width: 100%; }
  @media (min-width: 480px) { .gz-gamemenu__buttons { flex-direction: row; } .gz-gamemenu__buttons > .gz-button { flex: 1 1 0; width: auto; } }
  .gz-gamemenu__settings { display: grid; gap: var(--gz-space-4); min-width: 0; }
  .gz-gamemenu__bar { display: flex; align-items: center; gap: 12px; padding-bottom: 4px; }
  .gz-gamemenu__bar .gz-gamemenu__title { font-size: var(--gz-font-size-xl); }
  .gz-gamemenu__tabs { gap: var(--gz-space-4); min-width: 0; }
  .gz-gamemenu__sections { display: grid; gap: var(--gz-space-5); max-height: min(68dvh, 560px); overflow-y: auto; padding: 2px 2px 8px; }
  .gz-gamemenu__tabs .gz-gamemenu__panel { max-height: min(52dvh, 440px); overflow-y: auto; padding: 2px 4px 8px; }
  .gz-gamemenu__heading { margin: 0 0 6px; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
  .gz-gamemenu__panel { display: grid; gap: 2px; }
  .gz-gamemenu__row { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 8px 20px; padding: 12px 4px; border-bottom: 2px dotted var(--gz-outline-soft); }
  .gz-gamemenu__row:last-child { border-bottom: 0; }
  .gz-gamemenu__row[data-type="switch"] { grid-template-columns: minmax(0, 1fr) auto; }
  @media (min-width: 640px) { .gz-gamemenu__row { grid-template-columns: minmax(0, 1fr) minmax(200px, 270px); } .gz-gamemenu__row[data-type="switch"] { grid-template-columns: minmax(0, 1fr) auto; } }
  .gz-gamemenu__info { display: grid; gap: 2px; min-width: 0; }
  .gz-gamemenu__label { font-weight: 700; }
  .gz-gamemenu__desc { color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-gamemenu__control { min-width: 0; }
  .gz-gamemenu__row[data-type="switch"] .gz-gamemenu__control { display: flex; justify-content: flex-end; }
  .gz-gamemenu__slider { display: flex; align-items: center; gap: 12px; }
  .gz-gamemenu__value { flex-shrink: 0; min-width: 3.2em; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
  .gz-gamemenu__select { width: 100%; }
  .gz-gamemenu__segments { display: flex; width: 100%; }
  .gz-gamemenu__segments .gz-toggle { flex: 1 1 0; }
  @media (prefers-reduced-motion: reduce) { .gz-gamemenu { animation: none !important; } }

  /* ---------- Plot Grid (v0.7) ---------- */
  .gz-plot { --tile: 72px; --cols: 4; width: 100%; min-width: 0; }
  .gz-plot__grid {
    display: grid; grid-template-columns: repeat(var(--cols), minmax(0, var(--tile))); gap: 12px 8px; justify-content: start;
    width: fit-content; max-width: 100%; box-sizing: border-box; padding: 12px 12px 16px;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg);
    background: color-mix(in srgb, var(--gz-success) 30%, var(--gz-surface-sunken)); box-shadow: var(--gz-shadow-well);
  }
  .gz-plot[data-paint] .gz-plot__grid { touch-action: none; }
  .gz-plot__tile {
    --face: color-mix(in srgb, var(--gz-success) 62%, var(--gz-surface-top)); --wall: color-mix(in srgb, var(--gz-success) 55%, var(--gz-outline)); --lift: 4px;
    position: relative; isolation: isolate; width: 100%; aspect-ratio: 1; padding: 0; box-sizing: border-box;
    border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-md);
    background: var(--gz-shadow-plastic), var(--face); color: var(--gz-text); font: inherit; cursor: pointer;
    user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
    box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 var(--lift) 0 var(--wall), 0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline), 0 calc(var(--lift) + 6px) 10px -5px var(--gz-contact);
    translate: 0 0; scale: 1;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), scale var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) var(--gz-motion-ease-out), filter var(--gz-motion-fast) ease-out;
  }
  .gz-plot__tile:is([data-state="tilled"], [data-state="planted"], [data-state="growing"], [data-state="ready"]) { --face: #8A5B3C; --wall: #4F3322; }
  .gz-plot__tile[data-state="tilled"] { --face: #94623F; }
  .gz-plot__tile:is([data-state="tilled"], [data-state="planted"], [data-state="growing"], [data-state="ready"])[data-watered] { --face: #5E3B27; --wall: #35210F; }
  .gz-plot__tile[data-state="withered"] { --face: #8C7A66; --wall: #5A4D3F; }
  .gz-plot__tile[data-state="locked"] { --face: var(--gz-surface-sunken); --wall: transparent; --lift: 0px; border-style: dashed; box-shadow: var(--gz-shadow-well); color: var(--gz-text-muted); }
  .gz-plot__tile:hover:not([data-state="locked"]) { translate: 0 -2px; }
  .gz-plot__tile:active:not([data-state="locked"]), .gz-plot__tile[data-painting] { translate: 0 3px; box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 1px 0 var(--wall), 0 0 0 var(--gz-border-thick) var(--gz-outline); filter: brightness(1.06); }
  .gz-plot__tile[data-selected] { box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 var(--lift) 0 var(--wall), 0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline), 0 0 0 4px var(--gz-reward); }
  .gz-plot__tile[data-drop] { scale: 1.08; outline: 3px dashed var(--gz-reward); outline-offset: 3px; }
  .gz-plot__tile:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 3px; }
  .gz-plot__tile[data-state="ready"] { box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 var(--lift) 0 var(--wall), 0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline), 0 0 14px 2px color-mix(in srgb, var(--gz-reward) 70%, transparent); }
  .gz-plot__lock { position: absolute; inset: 0; display: block; width: 36%; height: 36%; margin: auto; }
  .gz-plot__furrows { position: absolute; inset: 14% 10%; border-radius: 6px; background: repeating-linear-gradient(180deg, rgb(0 0 0 / 0.28) 0 4px, transparent 4px 11px); opacity: 0.8; }
  .gz-plot__seed { position: absolute; inset: 24%; width: 52%; height: 52%; }
  .gz-plot__crop { position: absolute; inset: 12%; z-index: 1; display: grid; place-items: center; scale: var(--grow, 1); transform-origin: 50% 88%; transition: scale 600ms var(--gz-motion-ease-out); }
  .gz-plot__crop > svg, .gz-plot__crop > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-plot__crop--ready { animation: gz-plot-bounce 1.7s ease-in-out infinite; }
  .gz-plot__crop--withered { filter: grayscale(0.85) brightness(0.8); rotate: 14deg; translate: 0 6%; }
  .gz-plot__ring { position: absolute; z-index: 2; top: -9px; right: -9px; width: 26px; height: 26px; box-sizing: border-box; padding: 2px; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-top); rotate: -90deg; }
  .gz-plot__ring circle { fill: none; stroke-width: 4.5; }
  .gz-plot__ring-bg { stroke: color-mix(in srgb, var(--gz-text) 16%, transparent); }
  .gz-plot__ring-fg { stroke: var(--gz-success); stroke-linecap: round; transition: stroke-dashoffset 500ms linear; }
  .gz-plot__drops { position: absolute; inset: 6%; z-index: 0; width: 88%; height: 88%; opacity: 0.85; pointer-events: none; }
  .gz-plot__spark { position: absolute; z-index: 2; left: -7px; bottom: -4px; width: 22px; height: 22px; animation: gz-plot-twinkle 2.4s ease-in-out infinite; }
  .gz-plot__pop { position: absolute; inset: 12%; z-index: 3; display: grid; place-items: center; pointer-events: none; animation: gz-plot-pop 700ms var(--gz-motion-ease-out) both; }
  .gz-plot__pop > svg, .gz-plot__pop > img { width: 100%; height: 100%; object-fit: contain; }
  @keyframes gz-plot-bounce { 0%, 100% { translate: 0 0; scale: 1 1; } 45% { translate: 0 -9%; scale: 0.96 1.06; } 70% { translate: 0 0; scale: 1.06 0.94; } }
  @keyframes gz-plot-pop { 0% { opacity: 1; scale: 1; translate: 0 0; } 35% { opacity: 1; scale: 1.5; translate: 0 -30%; } 100% { opacity: 0; scale: 1.1; translate: 0 -120%; } }
  @keyframes gz-plot-twinkle { 0%, 100% { scale: 1; rotate: 0deg; } 50% { scale: 1.2; rotate: 20deg; } }
  @media (prefers-reduced-motion: reduce) {
    .gz-plot__tile, .gz-plot__crop, .gz-plot__ring-fg { transition-duration: 1ms !important; }
    .gz-plot__crop--ready, .gz-plot__spark { animation: none !important; }
    .gz-plot__pop { animation-duration: 1ms !important; }
    .gz-plot__tile:hover:not([data-state="locked"]) { translate: none; }
  }

  /* ---------- Growth Timer (v0.7) ---------- */
  .gz-timer { --ring: 72px; display: inline-flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; color: var(--gz-text); font-family: var(--gz-font-family); }
  .gz-timer[data-size="sm"] { --ring: 56px; }
  .gz-timer[data-size="lg"] { --ring: 104px; }
  .gz-timer__time { font-variant-numeric: tabular-nums; font-weight: 800; line-height: 1.1; white-space: nowrap; }
  .gz-timer__label { color: var(--gz-text); font-size: var(--gz-font-size-sm); font-weight: 800; line-height: 1.2; text-align: center; }
  .gz-timer__icon { display: inline-grid; place-items: center; width: 22px; height: 22px; flex-shrink: 0; }
  .gz-timer__icon > svg, .gz-timer__icon > img, .gz-timer__mini > svg:not(.gz-timer__ring), .gz-timer__mini > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-timer__ring { position: absolute; inset: 0; width: 100%; height: 100%; rotate: -90deg; overflow: visible; pointer-events: none; }
  .gz-timer__ring circle { fill: none; stroke-width: 5; }
  .gz-timer__track { stroke: color-mix(in srgb, var(--gz-text) 14%, transparent); }
  .gz-timer__arc { stroke: var(--gz-success); stroke-linecap: round; transition: stroke-dashoffset 250ms linear; }
  .gz-timer[data-done] .gz-timer__arc { stroke: var(--gz-reward); }
  .gz-timer[data-paused] .gz-timer__arc { stroke-dasharray: 4 3.2; }
  .gz-timer[data-paused] .gz-timer__time { opacity: 0.75; }
  /* ring */
  .gz-timer__dial { position: relative; display: grid; place-items: center; width: var(--ring); height: var(--ring); box-sizing: border-box; padding: 0; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: 50%; background: var(--gz-surface-top); box-shadow: 0 3px 0 var(--gz-outline); margin-bottom: 3px; }
  .gz-timer__center { position: absolute; inset: 14%; display: grid; place-content: center; justify-items: center; gap: 1px; }
  .gz-timer[data-variant="ring"] .gz-timer__time { font-size: calc(var(--ring) * 0.2); }
  .gz-timer[data-variant="ring"] .gz-timer__icon { width: calc(var(--ring) * 0.26); height: calc(var(--ring) * 0.26); }
  .gz-timer__ready { font-size: calc(var(--ring) * 0.2); font-weight: 800; line-height: 1; }
  /* bar */
  .gz-timer[data-variant="bar"] { display: grid; align-items: center; gap: 6px; width: 100%; min-width: 0; }
  .gz-timer__head { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .gz-timer[data-variant="bar"] .gz-timer__label { flex: 1; min-width: 0; text-align: left; overflow-wrap: anywhere; }
  .gz-timer[data-variant="bar"] .gz-timer__time { display: inline-flex; align-items: center; gap: 4px; font-size: var(--gz-font-size-sm); }
  .gz-timer__check { color: var(--gz-text); }
  .gz-timer__bar { display: block; height: 14px; overflow: hidden; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); }
  .gz-timer[data-size="sm"] .gz-timer__bar { height: 10px; }
  .gz-timer[data-size="lg"] .gz-timer__bar { height: 20px; }
  .gz-timer__fill { display: block; height: 100%; border-radius: inherit; background: var(--gz-shadow-plastic), var(--gz-success); box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.15); transition: width 250ms linear; }
  .gz-timer[data-done] .gz-timer__fill { background: var(--gz-shadow-plastic), var(--gz-reward); }
  .gz-timer[data-paused] .gz-timer__fill { background: var(--gz-shadow-plastic), repeating-linear-gradient(135deg, var(--gz-success) 0 8px, color-mix(in srgb, var(--gz-success) 70%, var(--gz-surface-top)) 8px 16px); }
  .gz-timer[data-variant="bar"] .gz-timer__speed { justify-self: end; }
  /* chip */
  .gz-timer[data-variant="chip"] { display: inline-flex; flex-direction: row; align-items: center; gap: 8px; min-height: 36px; padding: 3px 10px 3px 8px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-top); box-shadow: 0 3px 0 var(--gz-outline); margin-bottom: 3px; }
  .gz-timer[data-variant="chip"][data-size="sm"] { min-height: 30px; font-size: 0.8rem; }
  .gz-timer[data-variant="chip"][data-size="lg"] { min-height: 44px; font-size: 1.1rem; }
  .gz-timer[data-variant="chip"] .gz-timer__time { font-size: 0.95em; }
  .gz-timer[data-variant="chip"] .gz-timer__label { font-size: 0.85em; }
  .gz-timer[data-variant="chip"] .gz-timer__speed { margin: 0 0 0 2px; }
  .gz-timer[data-variant="chip"]:has(.gz-timer__speed) { padding-right: 6px; }
  .gz-timer__mini { position: relative; display: grid; place-items: center; width: 22px; height: 22px; flex-shrink: 0; }
  .gz-timer[data-variant="chip"][data-size="lg"] .gz-timer__mini { width: 28px; height: 28px; }
  /* speed-up */
  .gz-timer__speed { margin-bottom: 0; gap: 6px; }
  .gz-timer__speed[aria-disabled="true"] { opacity: 0.7; cursor: not-allowed; }
  .gz-timer__cost { font-size: 0.85em; }
  .gz-timer[data-pop] .gz-timer__dial, .gz-timer[data-pop][data-variant="chip"], .gz-timer[data-pop] .gz-timer__bar { animation: gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out) both; }
  .gz-timer[data-pop] .gz-timer__ready { animation: gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out) both; }
  @media (prefers-reduced-motion: reduce) {
    .gz-timer__arc, .gz-timer__fill { transition: none; }
    .gz-timer[data-pop] *, .gz-timer[data-pop] { animation: none !important; }
  }

  /* ---------- Day Clock and Season Calendar (v0.7) ---------- */
  .gz-clock { --w: 240px; display: grid; gap: 10px; width: min(100%, var(--w)); color: var(--gz-text); font-family: var(--gz-font-family); }
  .gz-clock[data-size="sm"] { --w: 180px; }
  .gz-clock[data-size="lg"] { --w: 320px; }
  .gz-clock__sky { position: relative; aspect-ratio: 5 / 3; overflow: hidden; border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); box-shadow: var(--gz-shadow-well), 0 3px 0 var(--gz-outline); }
  .gz-clock__sky > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .gz-clock__body { transition: translate 600ms linear, opacity 400ms ease; }
  .gz-clock__star { animation: gz-clock-twinkle 3.2s ease-in-out infinite; }
  .gz-clock__cloud { animation: gz-clock-drift 30s ease-in-out infinite alternate; }
  .gz-clock__rain { animation: gz-clock-rain 0.8s linear infinite; }
  .gz-clock__snow { animation: gz-clock-snow 4s ease-in-out infinite alternate; }
  .gz-clock__flash { opacity: 0; animation: gz-clock-flash 7s linear infinite; }
  .gz-clock__readout { display: grid; justify-items: center; gap: 4px; text-align: center; }
  .gz-clock__time { font-size: 1.9rem; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .gz-clock[data-size="sm"] .gz-clock__time { font-size: 1.5rem; }
  .gz-clock[data-size="lg"] .gz-clock__time { font-size: 2.4rem; }
  .gz-clock__line { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 10px; font-size: var(--gz-font-size-sm); font-weight: 800; }
  .gz-clock__year { color: var(--gz-text-muted); }
  .gz-clock__tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
  .gz-clock__tag { display: inline-flex; align-items: center; gap: 5px; min-height: 30px; padding: 2px 10px 2px 5px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-top); box-shadow: 0 2px 0 var(--gz-outline); font-size: 0.85rem; font-weight: 800; }
  .gz-clock__tag svg { width: 22px; height: 22px; flex-shrink: 0; }
  .gz-clock[data-variant="chip"] { display: inline-flex; align-items: center; gap: 10px; width: auto; min-height: 44px; padding: 4px 14px 4px 8px; border: var(--gz-border-thin) solid var(--gz-outline); border-radius: var(--gz-radius-full); background: var(--gz-surface-top); box-shadow: 0 3px 0 var(--gz-outline); margin-bottom: 3px; }
  .gz-clock__icon { width: 30px; height: 30px; flex-shrink: 0; }
  .gz-clock[data-variant="chip"][data-size="sm"] .gz-clock__icon { width: 24px; height: 24px; }
  .gz-clock[data-variant="chip"][data-size="lg"] .gz-clock__icon { width: 38px; height: 38px; }
  .gz-clock__chiptext { display: grid; gap: 1px; line-height: 1.1; }
  .gz-clock__chiptext .gz-clock__day { color: var(--gz-text-muted); font-size: 0.75rem; font-weight: 800; }
  .gz-clock[data-variant="chip"] .gz-clock__time { font-size: 1.05rem; }
  .gz-clock[data-variant="chip"][data-size="lg"] .gz-clock__time { font-size: 1.3rem; }
  @keyframes gz-clock-twinkle { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
  @keyframes gz-clock-drift { from { translate: -8px 0; } to { translate: 10px 0; } }
  @keyframes gz-clock-rain { from { translate: 0 -6px; } to { translate: -3px 10px; } }
  @keyframes gz-clock-snow { from { translate: -4px -6px; } to { translate: 5px 8px; } }
  @keyframes gz-clock-flash { 0%, 91% { opacity: 0; } 92% { opacity: 0.55; } 94% { opacity: 0; } 96% { opacity: 0.35; } 98%, 100% { opacity: 0; } }

  .gz-cal { display: grid; gap: 10px; width: 100%; max-width: 440px; box-sizing: border-box; padding: 12px; border: var(--gz-border-thick) solid var(--gz-outline); border-radius: var(--gz-radius-lg); background: var(--gz-shadow-plastic), var(--gz-surface); color: var(--gz-text); font-family: var(--gz-font-family); box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-surface-wall), 0 3px 0 var(--gz-border-thick) var(--gz-outline); margin-bottom: 6px; }
  .gz-cal__head { display: flex; align-items: center; gap: 8px; }
  .gz-cal__season { width: 32px; height: 32px; flex-shrink: 0; }
  .gz-cal__title { font-size: var(--gz-font-size-lg); line-height: 1.2; }
  .gz-cal__grid { display: grid; gap: 4px; }
  .gz-cal__row { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
  .gz-cal__weekday { padding: 2px 0; color: var(--gz-text-muted); font-size: 0.72rem; font-weight: 800; letter-spacing: 0.04em; text-align: center; text-transform: uppercase; }
  .gz-cal__cell { display: block; min-width: 0; }
  .gz-cal__blank { display: block; }
  .gz-cal__day {
    position: relative; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 1px; width: 100%; min-height: 48px; aspect-ratio: 1 / 1.05; box-sizing: border-box; padding: 4px 2px 3px;
    border: var(--gz-border-thin) solid color-mix(in srgb, var(--gz-outline) 45%, transparent); border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); color: var(--gz-text);
    font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out;
  }
  .gz-cal__day:hover { translate: 0 -2px; box-shadow: 0 2px 0 var(--gz-outline-soft); }
  .gz-cal__day:active { translate: 0 1px; }
  .gz-cal__day:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-cal__num { font-size: 0.9rem; font-weight: 800; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .gz-cal__day[data-past] { background: transparent; color: var(--gz-text-muted); border-style: dashed; }
  .gz-cal__day[data-today] { border-color: var(--gz-outline); border-width: var(--gz-border-thick); background: color-mix(in srgb, var(--gz-reward) 38%, var(--gz-surface-top)); color: var(--gz-text); box-shadow: 0 3px 0 var(--gz-outline); }
  .gz-cal__day[data-selected] { box-shadow: 0 0 0 3px var(--gz-ring); }
  .gz-cal__day[data-today][data-selected] { box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 3px var(--gz-ring); }
  .gz-cal__marks { display: flex; align-items: center; justify-content: center; gap: 2px; min-height: 16px; }
  .gz-cal__mark { --k: var(--gz-success); display: grid; place-items: center; width: 16px; height: 16px; box-sizing: border-box; border: 2px solid var(--gz-outline); border-radius: 50%; background: var(--k); overflow: hidden; }
  .gz-cal__mark[data-kind="festival"], .gz-cal__item[data-kind="festival"] { --k: var(--gz-reward); }
  .gz-cal__mark[data-kind="birthday"], .gz-cal__item[data-kind="birthday"] { --k: var(--gz-primary); }
  .gz-cal__mark[data-kind="market"], .gz-cal__item[data-kind="market"] { --k: var(--gz-info); }
  .gz-cal__mark > svg, .gz-cal__mark > img { width: 100%; height: 100%; object-fit: contain; }
  .gz-cal__more { font-size: 0.65rem; font-weight: 800; color: var(--gz-text); }
  .gz-cal__list { display: grid; gap: 6px; padding: 8px 10px; border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); box-shadow: var(--gz-shadow-well); font-size: var(--gz-font-size-sm); }
  .gz-cal__listhead { font-size: var(--gz-font-size-sm); }
  .gz-cal__empty { color: var(--gz-text-muted); }
  .gz-cal__items { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
  .gz-cal__item { --k: var(--gz-success); display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-left: 4px solid var(--k); border-radius: 4px 10px 10px 4px; background: var(--gz-surface-top); font-weight: 700; }
  .gz-cal__itemicon { display: grid; place-items: center; width: 22px; height: 22px; flex-shrink: 0; }
  .gz-cal__itemicon:empty { width: 10px; height: 10px; border-radius: 50%; background: var(--k); border: 2px solid var(--gz-outline); box-sizing: border-box; }
  .gz-cal__itemicon > svg, .gz-cal__itemicon > img { width: 100%; height: 100%; object-fit: contain; }
  @media (prefers-reduced-motion: reduce) {
    .gz-clock__body { transition: none; }
    .gz-clock__star, .gz-clock__cloud, .gz-clock__rain, .gz-clock__snow, .gz-clock__flash { animation: none !important; }
    .gz-cal__day { transition: none; }
    .gz-cal__day:hover { translate: none; }
  }

  /* ---------- GameShell: stage, floating HUD, desktop dock / mobile bottom sheet & overlay stack ---------- */
  .gz-gameshell {
    position: relative;
    isolation: isolate;
    display: grid;
    width: 100%;
    min-height: 520px;
    overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-xl);
    background: var(--gz-page);
    color: var(--gz-text);
    font-family: var(--gz-font-family);
    box-shadow:
      inset 0 2px 0 color-mix(in srgb, var(--gz-surface-top) 75%, transparent),
      0 var(--gz-depth-lift) 0 var(--gz-surface-wall),
      0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--gz-depth-lift) + 14px) 28px -8px var(--gz-contact);
  }
  .gz-gameshell--viewport {
    min-height: 100dvh;
    height: 100dvh;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }
  .gz-gameshell__stage {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    min-height: inherit;
    overflow: hidden;
    outline: none;
  }
  .gz-gameshell__stage canvas,
  [data-slot="spatial-stage"] canvas {
    outline: none;
  }
  .gz-gameshell[data-focus-modality="keyboard"] .gz-gameshell__stage:focus-visible {
    box-shadow: inset 0 0 0 1px var(--gz-text);
  }
  .gz-gameshell__hud {
    position: absolute;
    z-index: 20;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gz-space-2);
    padding: var(--gz-space-3);
    pointer-events: none;
  }
  .gz-gameshell__hud > * { pointer-events: auto; }
  .gz-gameshell__hud--top { inset: 0 0 auto 0; justify-content: space-between; }
  .gz-gameshell__hud--bottom { inset: auto 0 0 0; justify-content: space-between; padding-bottom: max(var(--gz-space-3), env(safe-area-inset-bottom)); }
  .gz-gameshell__hud--top-left { top: 0; left: 0; }
  .gz-gameshell__hud--top-right { top: 0; right: 0; justify-content: flex-end; }
  .gz-gameshell__hud--bottom-left { bottom: 0; left: 0; padding-bottom: max(var(--gz-space-3), env(safe-area-inset-bottom)); }
  .gz-gameshell__hud--bottom-right { bottom: 0; right: 0; justify-content: flex-end; padding-bottom: max(var(--gz-space-3), env(safe-area-inset-bottom)); }
  .gz-gameshell__hud--full { inset: 0; align-items: stretch; justify-content: space-between; }

  .gz-gameshell__backdrop {
    position: absolute;
    inset: 0;
    background: var(--gz-overlay);
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
    animation: gz-fade-in var(--gz-motion-fast) ease-out;
  }
  .gz-gameshell__backdrop--overlay { position: absolute; inset: 0; }

  .gz-gameshell__panel {
    position: absolute;
    display: flex;
    flex-direction: column;
    max-width: 100%;
    border: var(--gz-border-thick) solid var(--gz-outline);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 45%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 85%, #fff),
      inset 0 -5px 0 rgb(0 0 0 / 0.08),
      0 8px 0 var(--gz-surface-wall),
      0 8px 0 var(--gz-border-thick) var(--gz-outline),
      0 22px 34px -10px var(--gz-contact);
    outline: none;
  }
  .gz-gameshell[data-focus-modality="keyboard"] .gz-gameshell__panel:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -3px; }
  .gz-gameshell__panel--right {
    top: var(--gz-space-3);
    right: var(--gz-space-3);
    bottom: var(--gz-space-3);
    width: min(380px, calc(100% - var(--gz-space-6)));
    border-radius: var(--gz-radius-xl);
    animation: gz-slide-r var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-gameshell__panel--left {
    top: var(--gz-space-3);
    left: var(--gz-space-3);
    bottom: var(--gz-space-3);
    width: min(380px, calc(100% - var(--gz-space-6)));
    border-radius: var(--gz-radius-xl);
    animation: gz-slide-l var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-gameshell__panel--bottom {
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 82%;
    border-bottom: 0;
    border-left-width: var(--gz-border-thick);
    border-right-width: var(--gz-border-thick);
    border-radius: var(--gz-radius-xl) var(--gz-radius-xl) 0 0;
    padding-bottom: max(var(--gz-space-3), env(safe-area-inset-bottom));
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 85%, #fff),
      0 -12px 32px -10px var(--gz-contact);
    animation: gz-slide-b var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-gameshell__grab {
    width: 44px;
    height: 5px;
    margin: var(--gz-space-2) auto 0;
    border-radius: var(--gz-radius-full);
    background: var(--gz-outline-soft);
    flex-shrink: 0;
  }
  .gz-gameshell__panel-head,
  .gz-gameshell__overlay-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--gz-space-3);
    padding: var(--gz-space-4) var(--gz-space-4) var(--gz-space-3);
    border-bottom: 2px solid color-mix(in srgb, var(--gz-outline) 14%, transparent);
    flex-shrink: 0;
  }
  .gz-gameshell__panel-titles { display: grid; gap: 2px; min-width: 0; }
  .gz-gameshell__panel-title,
  .gz-gameshell__overlay-title { margin: 0; font-size: var(--gz-font-size-lg); line-height: 1.25; }
  .gz-gameshell__panel-desc { margin: 0; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }
  .gz-gameshell__panel-actions { display: inline-flex; align-items: center; gap: var(--gz-space-2); flex-shrink: 0; }
  .gz-gameshell__panel-body,
  .gz-gameshell__overlay-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: var(--gz-space-4);
    overscroll-behavior: contain;
  }

  .gz-gameshell__overlay-wrap {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: var(--gz-space-4);
  }
  .gz-gameshell__overlay {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: calc(100% - var(--gz-space-4));
    border: var(--gz-border-frame) solid var(--gz-outline);
    border-radius: var(--gz-radius-xl);
    background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 52%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow:
      inset 0 0 0 3px var(--gz-outline-soft),
      inset 0 7px 0 3px rgb(255 255 255 / 0.28),
      inset 0 -7px 0 3px rgb(0 0 0 / 0.12),
      0 10px 0 var(--gz-outline),
      0 26px 38px -10px var(--gz-contact);
    outline: none;
    animation: gz-bounce-in var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-gameshell[data-focus-modality="keyboard"] .gz-gameshell__overlay:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-gameshell__overlay--sm { max-width: 360px; }
  .gz-gameshell__overlay--md { max-width: 480px; }
  .gz-gameshell__overlay--lg { max-width: 660px; }

  /* Fill layout: exactly the parent's height, no frame, for a player, a fullscreen preview or a phone screen. */
  .gz-gameshell--fill {
    height: 100%;
    min-height: 0;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
  }
  /* Docked HUD rows and the action bar take their own rows around the stage instead of floating over it. */
  .gz-gameshell:has(> .gz-gameshell__hud--docked, > .gz-gameshell__actionbar) {
    display: flex;
    flex-direction: column;
  }
  .gz-gameshell:has(> .gz-gameshell__hud--docked, > .gz-gameshell__actionbar) > .gz-gameshell__stage {
    flex: 1 1 auto;
    min-height: 0;
    height: auto;
  }
  .gz-gameshell__hud--docked { position: relative; inset: auto; flex: none; }
  .gz-gameshell__hud--top.gz-gameshell__hud--docked { order: -1; }
  .gz-gameshell__hud--bottom.gz-gameshell__hud--docked { order: 1; }
  /* Compact: one row that never wraps, safe areas respected, the top-left inset kept free for system controls. */
  .gz-gameshell__hud--compact {
    flex-wrap: nowrap;
    gap: var(--gz-space-2);
    padding: max(var(--gz-space-2), env(safe-area-inset-top, 0px)) max(var(--gz-space-2), env(safe-area-inset-right, 0px)) var(--gz-space-2) max(var(--gz-space-2), env(safe-area-inset-left, 0px));
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }
  .gz-gameshell__hud--compact::-webkit-scrollbar { display: none; }
  .gz-gameshell__hud--compact > * { flex: none; }
  .gz-gameshell__hud--compact.gz-gameshell__hud--bottom,
  .gz-gameshell__hud--compact.gz-gameshell__hud--bottom-left,
  .gz-gameshell__hud--compact.gz-gameshell__hud--bottom-right {
    padding-top: var(--gz-space-2);
    padding-bottom: max(var(--gz-space-2), env(safe-area-inset-bottom, 0px));
  }
  .gz-gameshell[data-mobile][data-inset-tl] :is(.gz-gameshell__hud--top, .gz-gameshell__hud--top-left).gz-gameshell__hud--compact {
    padding-left: max(var(--gz-gameshell-inset-tl, 72px), env(safe-area-inset-left, 0px));
  }
  .gz-gameshell__menu-trigger { margin-left: auto; }

  .gz-gameshell__actionbar {
    position: relative;
    z-index: 20;
    order: 2;
    flex: none;
    display: flex;
    align-items: center;
    gap: var(--gz-space-2);
    min-width: 0;
    padding: var(--gz-space-2) max(var(--gz-space-3), env(safe-area-inset-right, 0px)) max(var(--gz-space-3), env(safe-area-inset-bottom, 0px)) max(var(--gz-space-3), env(safe-area-inset-left, 0px));
  }
  .gz-gameshell__actionbar > .gz-button { flex: none; }
  .gz-gameshell__strip {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    gap: var(--gz-space-2);
    overflow-x: auto;
    overflow-y: hidden;
    padding-block: 2px 6px;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
    -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 18px), transparent);
    mask-image: linear-gradient(90deg, #000 calc(100% - 18px), transparent);
  }
  .gz-gameshell__strip::-webkit-scrollbar { display: none; }
  .gz-gameshell__strip > * { flex: none; scroll-snap-align: start; }
  .gz-gameshell__strip > .gz-toggle-group { flex-wrap: nowrap; }
  .gz-gameshell__strip .gz-toggle-group > * { flex: none; white-space: nowrap; }

  /* The pause / overflow menu: a bottom sheet on phones, a card under the button on wider screens. */
  .gz-gameshell__backdrop--clear { background: transparent; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .gz-gameshell__menu { outline: none; }
  .gz-gameshell__menu.gz-gameshell__panel--bottom { max-height: 86%; }
  .gz-gameshell__menu--card {
    position: absolute;
    top: calc(var(--gz-size-touch) + var(--gz-space-4));
    right: var(--gz-space-3);
    display: flex;
    flex-direction: column;
    width: min(320px, calc(100% - var(--gz-space-6)));
    max-height: calc(100% - var(--gz-size-touch) - var(--gz-space-6));
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-xl);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 45%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow: 0 8px 0 var(--gz-surface-wall), 0 8px 0 var(--gz-border-thick) var(--gz-outline), 0 22px 34px -10px var(--gz-contact);
    animation: gz-bounce-in var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-gameshell[data-focus-modality="keyboard"] .gz-gameshell__menu:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -3px; }
  .gz-gameshell__menu-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gz-space-3);
    padding: var(--gz-space-3) var(--gz-space-3) var(--gz-space-2) var(--gz-space-4);
    flex-shrink: 0;
  }
  .gz-gameshell__menu-title { margin: 0; font-size: var(--gz-font-size-lg); line-height: 1.25; }
  .gz-gameshell__menu-body {
    display: grid;
    gap: var(--gz-space-3);
    min-height: 0;
    overflow-y: auto;
    padding: 0 var(--gz-space-3) var(--gz-space-3);
    overscroll-behavior: contain;
  }
  .gz-gameshell__menu-group { display: grid; gap: var(--gz-space-1); }
  .gz-gameshell__menu-group + .gz-gameshell__menu-group { padding-top: var(--gz-space-3); border-top: 2px solid color-mix(in srgb, var(--gz-outline) 14%, transparent); }
  .gz-gameshell__menu-label { padding: 0 var(--gz-space-2); color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); font-weight: 700; }
  .gz-gameshell__menu-item {
    display: flex;
    align-items: center;
    gap: var(--gz-space-3);
    width: 100%;
    min-height: 48px;
    padding: var(--gz-space-2) var(--gz-space-3);
    border: 2px solid transparent;
    border-radius: var(--gz-radius-lg);
    background: transparent;
    color: var(--gz-text);
    font: inherit;
    font-weight: 700;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .gz-gameshell__menu-item:hover, .gz-gameshell__menu-item:active { background: var(--gz-surface-sunken); }
  .gz-gameshell__menu-item:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 0; }
  .gz-gameshell__menu-item:disabled { opacity: 0.5; cursor: default; }
  .gz-gameshell__menu-icon { display: grid; place-items: center; width: 28px; height: 28px; flex: none; }
  .gz-gameshell__menu-icon > svg { width: 22px; height: 22px; }
  .gz-gameshell__menu-text { flex: 1 1 auto; min-width: 0; }
  .gz-gameshell__menu-detail { margin-left: auto; flex: none; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); font-variant-numeric: tabular-nums; }

  @media (prefers-reduced-transparency: reduce) {
    .gz-gameshell__backdrop { -webkit-backdrop-filter: none; backdrop-filter: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .gz-gameshell__panel, .gz-gameshell__overlay, .gz-gameshell__backdrop, .gz-gameshell__menu--card { animation: none !important; }
  }

  /* ---------- Knob: tactile 3D rotary dial ---------- */
  .gz-knob {
    --tone: var(--gz-reward);
    --knob-size: 86px;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gz-space-2);
    user-select: none;
    touch-action: none;
  }
  .gz-knob--sm { --knob-size: 68px; }
  .gz-knob--lg { --knob-size: 108px; }
  .gz-knob--primary { --tone: var(--gz-primary); }
  .gz-knob--reward { --tone: var(--gz-reward); }
  .gz-knob--success { --tone: var(--gz-success-bright); }
  .gz-knob--info { --tone: var(--gz-info); }
  .gz-knob__dial {
    position: relative;
    display: grid;
    place-items: center;
    width: var(--knob-size);
    height: var(--knob-size);
    border-radius: var(--gz-radius-full);
    cursor: grab;
    outline: none;
  }
  .gz-knob[data-dragging="true"] .gz-knob__dial { cursor: grabbing; }
  .gz-knob__dial:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 4px; }
  .gz-knob[data-selected="true"] .gz-knob__dial { box-shadow: 0 0 0 4px var(--gz-ring); }
  .gz-knob[data-disabled="true"] { opacity: 0.55; }
  .gz-knob[data-disabled="true"] .gz-knob__dial { cursor: not-allowed; }
  .gz-knob[data-pending="true"] .gz-knob__dial { cursor: progress; }
  .gz-knob[data-error="true"] .gz-knob__dial {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--gz-danger) 42%, transparent);
    animation: gz-shake 360ms var(--gz-motion-ease-out) 1;
  }
  .gz-knob__ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
  .gz-knob__track { fill: none; stroke: var(--gz-surface-sunken); stroke-width: 7; stroke-linecap: round; }
  .gz-knob__arc { fill: none; stroke: var(--tone); stroke-width: 7; stroke-linecap: round; }
  .gz-knob[data-error="true"] .gz-knob__arc { stroke: var(--gz-danger); }
  .gz-knob__tick { stroke: var(--gz-outline-soft); stroke-width: 2; stroke-linecap: round; }
  .gz-knob__tick--lit { stroke: var(--gz-outline); }
  .gz-knob__cap {
    position: relative;
    width: 64%;
    height: 64%;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background:
      radial-gradient(circle at 34% 26%, rgb(255 255 255 / 0.72) 0 18%, transparent 48%),
      var(--gz-shadow-plastic),
      var(--gz-surface);
    box-shadow:
      var(--gz-shadow-rim),
      var(--gz-shadow-bevel),
      0 5px 0 var(--gz-surface-wall),
      0 5px 0 var(--gz-border-thick) var(--gz-outline),
      0 12px 18px -6px var(--gz-contact);
    transition: scale var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-knob__dial:hover .gz-knob__cap { scale: 1.04; }
  .gz-knob[data-dragging="true"] .gz-knob__cap { scale: 0.96; }
  .gz-knob__pointer {
    position: absolute;
    top: 6px;
    left: 50%;
    width: 6px;
    height: 15px;
    translate: -50% 0;
    border: 1.5px solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--tone);
  }
  .gz-knob__spinner { position: absolute; width: 20px; height: 20px; color: var(--gz-text); }
  .gz-knob__meta { display: grid; justify-items: center; gap: 1px; line-height: 1.25; }
  .gz-knob__value { font-size: var(--gz-font-size-sm); font-weight: 700; font-variant-numeric: tabular-nums; color: var(--gz-text); }
  .gz-knob__label { font-size: var(--gz-font-size-xs); color: var(--gz-text-muted); }

  /* ---------- Gauge: radial, semi-circle & linear simulation meter ---------- */
  .gz-gauge {
    --gauge-tone: var(--gz-primary);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gz-space-2);
    padding: var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 45%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 86%, #fff),
      inset 0 -5px 0 rgb(0 0 0 / 0.06),
      0 var(--gz-depth-lift-sm) 0 var(--gz-surface-wall),
      0 var(--gz-depth-lift-sm) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--gz-depth-lift-sm) + 10px) 20px -8px var(--gz-contact);
    transition: box-shadow var(--gz-motion-fast) ease-out, translate var(--gz-motion-fast) var(--gz-motion-ease-bounce);
  }
  .gz-gauge[data-tone="success"] { --gauge-tone: var(--gz-success-bright); }
  .gz-gauge[data-tone="warning"] { --gauge-tone: var(--gz-reward); }
  .gz-gauge[data-tone="danger"] { --gauge-tone: var(--gz-danger); }
  .gz-gauge[data-tone="info"] { --gauge-tone: var(--gz-info); }
  .gz-gauge[data-tone="primary"] { --gauge-tone: var(--gz-primary); }
  .gz-gauge[data-selected="true"] {
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 86%, #fff),
      0 var(--gz-depth-lift-sm) 0 var(--gz-surface-wall),
      0 var(--gz-depth-lift-sm) 0 var(--gz-border-thick) var(--gz-outline),
      0 0 0 4px var(--gz-ring);
  }
  .gz-gauge[data-error="true"] { border-color: var(--gz-danger); }
  .gz-gauge__svg { width: 100%; max-width: 210px; height: auto; overflow: visible; }
  .gz-gauge__track { fill: none; stroke: var(--gz-surface-sunken); stroke-width: 14; stroke-linecap: round; }
  .gz-gauge__zone { fill: none; stroke-width: 14; stroke-linecap: butt; opacity: 0.42; }
  .gz-gauge__tone--success { stroke: var(--gz-success-bright); background: var(--gz-success-bright); }
  .gz-gauge__tone--warning { stroke: var(--gz-reward); background: var(--gz-reward); }
  .gz-gauge__tone--danger { stroke: var(--gz-danger); background: var(--gz-danger); }
  .gz-gauge__tone--info { stroke: var(--gz-info); background: var(--gz-info); }
  .gz-gauge__tone--primary { stroke: var(--gz-primary); background: var(--gz-primary); }
  .gz-gauge__value-arc { fill: none; stroke: var(--gauge-tone); stroke-width: 8; stroke-linecap: round; }
  .gz-gauge__tick { stroke: var(--gz-outline); stroke-width: 2; stroke-linecap: round; }
  .gz-gauge__tick-text { fill: var(--gz-text-muted); font-size: 10px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .gz-gauge__needle { transition: rotate var(--gz-motion-slow) var(--gz-motion-ease-bounce); }
  .gz-gauge__needle-blade { fill: var(--gz-danger); stroke: var(--gz-outline); stroke-width: 1.5; stroke-linejoin: round; }
  .gz-gauge__hub { fill: var(--gz-surface-top); stroke: var(--gz-outline); stroke-width: 2.5; }
  .gz-gauge__hub-dot { fill: var(--gz-outline); }
  .gz-gauge__foot { display: grid; justify-items: center; gap: 2px; margin-top: -6px; }
  .gz-gauge__readout { display: inline-flex; align-items: baseline; gap: 4px; font-size: var(--gz-font-size-xl); font-variant-numeric: tabular-nums; line-height: 1.1; }
  .gz-gauge__unit { font-size: var(--gz-font-size-xs); color: var(--gz-text-muted); }
  .gz-gauge__label { font-size: var(--gz-font-size-sm); color: var(--gz-text-muted); }
  .gz-gauge__spinner { width: 16px; height: 16px; }

  .gz-gauge--linear { align-items: stretch; width: 100%; }
  .gz-gauge__head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--gz-space-2); }
  .gz-gauge__bar {
    position: relative;
    height: 20px;
    overflow: hidden;
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
  }
  .gz-gauge__zone-bar { position: absolute; top: 0; bottom: 0; opacity: 0.34; }
  .gz-gauge__bar-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    background: var(--gz-shadow-plastic), var(--gauge-tone);
    transition: width var(--gz-motion-base) var(--gz-motion-ease-out);
  }
  .gz-gauge__bar-marker {
    position: absolute;
    top: -2px;
    bottom: -2px;
    width: 4px;
    translate: -50% 0;
    background: var(--gz-outline);
  }
  .gz-gauge__bounds { display: flex; justify-content: space-between; font-size: var(--gz-font-size-xs); color: var(--gz-text-muted); font-variant-numeric: tabular-nums; }

  /* ---------- StatusIndicator: jewel lamp + pill ---------- */
  .gz-status {
    --lamp: var(--gz-success-bright);
    display: inline-flex;
    align-items: center;
    align-self: start;
    justify-self: start;
    width: fit-content;
    gap: var(--gz-space-2);
    font-size: var(--gz-font-size-sm);
    line-height: 1.25;
    color: var(--gz-text);
  }
  .gz-status--online { --lamp: var(--gz-success-bright); }
  .gz-status--idle { --lamp: var(--gz-info); }
  .gz-status--pending { --lamp: var(--gz-reward); }
  .gz-status--warning { --lamp: var(--gz-reward); }
  .gz-status--error { --lamp: var(--gz-danger); }
  .gz-status--offline { --lamp: var(--gz-outline-soft); }
  .gz-status--pill {
    padding: 4px var(--gz-space-3);
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: var(--gz-shadow-plastic), var(--gz-surface);
    box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-surface-wall), 0 3px 0 1.5px var(--gz-outline);
  }
  .gz-status[data-selected="true"] { box-shadow: 0 0 0 3px var(--gz-ring); }
  .gz-status__lamp {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    border: 2px solid var(--gz-outline);
    border-radius: var(--gz-radius-full);
    background: radial-gradient(circle at 35% 30%, #fff 0 18%, var(--lamp) 55%);
    box-shadow: 0 0 8px color-mix(in srgb, var(--lamp) 65%, transparent);
  }
  .gz-status--warning .gz-status__lamp { border-radius: 3px; rotate: 45deg; }
  .gz-status--error .gz-status__lamp { border-radius: 3px; }
  .gz-status--offline .gz-status__lamp { box-shadow: none; background: var(--gz-surface-sunken); }
  .gz-status[data-pulse="true"] .gz-status__lamp::after {
    content: "";
    position: absolute;
    inset: -4px;
    border-radius: inherit;
    border: 2px solid var(--lamp);
    opacity: 0;
    animation: gz-status-ring 1.8s ease-out infinite;
  }
  .gz-status__spin {
    width: 8px;
    height: 8px;
    border: 2px solid var(--gz-outline);
    border-right-color: transparent;
    border-radius: 50%;
    animation: gz-spin 0.8s linear infinite;
  }
  .gz-status__label { font-weight: 600; white-space: nowrap; }

  /* ---------- TimeSeriesChart: native SVG telemetry board ---------- */
  .gz-chart {
    display: grid;
    gap: var(--gz-space-3);
    width: 100%;
    padding: var(--gz-space-4);
    border: var(--gz-border-thick) solid var(--gz-outline);
    border-radius: var(--gz-radius-lg);
    background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 45%, var(--gz-surface-bottom) 100%);
    color: var(--gz-text);
    box-shadow:
      inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 86%, #fff),
      inset 0 -5px 0 rgb(0 0 0 / 0.06),
      0 var(--gz-depth-lift-sm) 0 var(--gz-surface-wall),
      0 var(--gz-depth-lift-sm) 0 var(--gz-border-thick) var(--gz-outline),
      0 calc(var(--gz-depth-lift-sm) + 10px) 20px -8px var(--gz-contact);
  }
  .gz-chart[data-error="true"] { border-color: var(--gz-danger); }
  .gz-chart__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--gz-space-2); }
  .gz-chart__titles { display: inline-flex; align-items: center; gap: var(--gz-space-2); }
  .gz-chart__title { margin: 0; font-size: var(--gz-font-size-md); line-height: 1.3; }
  .gz-chart__spinner { width: 16px; height: 16px; }
  .gz-chart__legend { display: flex; flex-wrap: wrap; gap: 6px; }
  .gz-chart__pill {
    --line: var(--gz-primary);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 2px 10px;
    border: var(--gz-border-thin) solid var(--gz-outline-soft);
    border-radius: var(--gz-radius-full);
    background: var(--gz-surface-top);
    color: var(--gz-text);
    font: inherit;
    font-size: var(--gz-font-size-xs);
    cursor: pointer;
    transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), border-color var(--gz-motion-fast);
  }
  .gz-chart__pill:hover { translate: 0 -1px; border-color: var(--gz-outline); }
  .gz-chart__pill[data-selected="true"] { border-color: var(--gz-outline); box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 3px var(--gz-ring); }
  .gz-chart__pill-val { font-variant-numeric: tabular-nums; }
  .gz-chart__swatch { width: 10px; height: 10px; border-radius: var(--gz-radius-full); border: 1.5px solid var(--gz-outline); background: var(--line); flex-shrink: 0; }

  .gz-chart__tone--primary { --line: var(--gz-primary); }
  .gz-chart__tone--success { --line: var(--gz-success-bright); }
  .gz-chart__tone--reward { --line: var(--gz-reward); }
  .gz-chart__tone--warning { --line: var(--gz-reward); }
  .gz-chart__tone--danger { --line: var(--gz-danger); }
  .gz-chart__tone--info { --line: var(--gz-info); }

  .gz-chart__plot {
    position: relative;
    width: 100%;
    padding: var(--gz-space-2);
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-md);
    background: var(--gz-surface-sunken);
    box-shadow: var(--gz-shadow-well);
    outline: none;
  }
  .gz-chart__plot:focus-visible { outline: 1px solid var(--gz-text); outline-offset: 2px; }
  .gz-chart__svg { width: 100%; height: 100%; display: block; overflow: visible; touch-action: none; }
  .gz-chart__grid { stroke: color-mix(in srgb, var(--gz-outline) 14%, transparent); stroke-width: 1; }
  .gz-chart__axis { fill: var(--gz-text-muted); font-size: 10px; font-variant-numeric: tabular-nums; }
  .gz-chart__threshold-line { stroke: var(--line); stroke-width: 1.8; stroke-dasharray: 5 4; }
  .gz-chart__threshold-label { fill: var(--gz-text); font-size: 10px; font-weight: 700; }
  .gz-chart__series { cursor: pointer; transition: opacity var(--gz-motion-fast) ease-out; }
  .gz-chart__series[data-dimmed="true"] { opacity: 0.32; }
  .gz-chart__line { fill: none; stroke: var(--line); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  .gz-chart__series[data-selected="true"] .gz-chart__line { stroke-width: 4; }
  .gz-chart__area { fill: var(--line); opacity: 0.16; }
  .gz-chart__dot { fill: var(--line); stroke: var(--gz-outline); stroke-width: 2; vector-effect: non-scaling-stroke; }
  .gz-chart__cursor-line { stroke: var(--gz-outline); stroke-width: 1.5; stroke-dasharray: 3 3; }
  .gz-chart__tooltip {
    position: absolute;
    top: var(--gz-space-2);
    right: var(--gz-space-2);
    display: grid;
    gap: 3px;
    padding: 6px 10px;
    border: var(--gz-border-thin) solid var(--gz-outline);
    border-radius: var(--gz-radius-sm);
    background: var(--gz-surface-top);
    color: var(--gz-text);
    font-size: var(--gz-font-size-xs);
    box-shadow: 0 4px 0 var(--gz-outline), 0 10px 14px -6px var(--gz-contact);
    pointer-events: none;
  }
  .gz-chart__tooltip-time { color: var(--gz-text-muted); font-variant-numeric: tabular-nums; }
  .gz-chart__tooltip-row { display: flex; align-items: center; gap: 6px; font-variant-numeric: tabular-nums; }
  .gz-chart__state {
    display: grid;
    place-items: center;
    min-height: 150px;
    padding: var(--gz-space-4);
    border: var(--gz-border-thin) dashed var(--gz-outline-soft);
    border-radius: var(--gz-radius-md);
    color: var(--gz-text-muted);
    font-size: var(--gz-font-size-sm);
    text-align: center;
  }
  .gz-chart__state--error { border-color: var(--gz-danger); color: var(--gz-danger-ink); }

  @media (prefers-reduced-motion: reduce) {
    .gz-gauge__needle, .gz-knob__cap, .gz-chart__pill { transition: none; }
    .gz-status__lamp::after, .gz-status__spin { animation: none !important; }
  }
}

/* Goozz Icons: a loader turns by class (SpinnerGlyph, LoaderCircle), so reduced motion can hold it still. */
.gz-icon-spin { animation: gz-spin 0.9s linear infinite; }
@media (prefers-reduced-motion: reduce) { .gz-icon-spin { animation: none; } }

/* Keyframes animate the individual translate / scale / rotate properties so they
   never fight a component's own transform (Radix and sonner position with transform). */
@keyframes gz-spin { to { rotate: 360deg; } }
@keyframes gz-fade-in { from { opacity: 0; } }
@keyframes gz-fade-out { to { opacity: 0; } }
@keyframes gz-pop { 0% { opacity: 0; scale: 0.6; } 60% { opacity: 1; scale: 1.08; } 100% { scale: 1; } }
@keyframes gz-toast-in { 0% { opacity: 0; scale: 0.6 1; } 60% { opacity: 1; scale: 1.08 1; } 100% { scale: 1; } }
@keyframes gz-stamp { 0% { opacity: 0; scale: 1.8; rotate: -12deg; } 100% { opacity: 1; scale: 1; rotate: 0deg; } }
@keyframes gz-jelly { 0% { scale: 1; } 30% { scale: 1.18 0.86; } 50% { scale: 0.9 1.1; } 70% { scale: 1.05 0.96; } 100% { scale: 1; } }
@keyframes gz-wiggle { 0%, 100% { rotate: 0deg; } 20% { rotate: -9deg; } 40% { rotate: 7deg; } 60% { rotate: -4deg; } 80% { rotate: 2deg; } }
@keyframes gz-shake { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }
@keyframes gz-swing { 0% { opacity: 0; rotate: 14deg; } 35% { opacity: 1; rotate: -8deg; } 60% { rotate: 4deg; } 80% { rotate: -2deg; } 100% { rotate: 0deg; } }
@keyframes gz-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }
@keyframes gz-rise { from { opacity: 0; translate: 0 8px; } }
@keyframes gz-bounce-in { 0% { opacity: 0; scale: 0.7; } 55% { opacity: 1; scale: 1.05; } 75% { scale: 0.98; } 100% { scale: 1; } }
@keyframes gz-bounce-in-up { 0% { opacity: 0; scale: 0.7; translate: 0 12px; } 55% { opacity: 1; scale: 1.05; translate: 0 0; } 75% { scale: 0.98; } 100% { scale: 1; } }
@keyframes gz-drop-out { to { opacity: 0; scale: 0.9; } }
@keyframes gz-squish { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }
@keyframes gz-squish-2 { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }
@keyframes gz-stripes { to { background-position: 0 0, 22.63px 0, 0 0; } }
@keyframes gz-glint { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.18); } }

@keyframes gz-unfold { from { height: 0; opacity: 0; } to { height: var(--radix-accordion-content-height); opacity: 1; } }
@keyframes gz-fold { from { height: var(--radix-accordion-content-height); } to { height: 0; opacity: 0; } }
@keyframes gz-slide-r { from { translate: 110% 0; } }
@keyframes gz-slide-l { from { translate: -110% 0; } }
@keyframes gz-slide-t { from { translate: 0 -110%; } }
@keyframes gz-slide-b { from { translate: 0 110%; } }
@keyframes gz-slide-r-out { to { translate: 110% 0; } }
@keyframes gz-slide-l-out { to { translate: -110% 0; } }
@keyframes gz-slide-t-out { to { translate: 0 -110%; } }
@keyframes gz-slide-b-out { to { translate: 0 110%; } }
@keyframes gz-sheen { from { background-position: 100% 0, 0 0; } to { background-position: -50% 0, 0 0; } }
@keyframes gz-indeterminate { 0% { translate: -110% 0; } 100% { translate: 240% 0; } }
@keyframes gz-pulse-soft { 0%, 100% { scale: 1; } 50% { scale: 0.92; } }
@keyframes gz-status-ring { 0% { scale: 0.85; opacity: 0.75; } 100% { scale: 1.9; opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .gz-button, .gz-card, .gz-switch__thumb, .gz-slider__thumb, .gz-tabs__indicator, .gz-avatar, .gz-progress__fill, .gz-toggle, .gz-select, .gz-menu__item, .gz-slot, .gz-gallery__card, .gz-statbar__fill, .gz-tcard, .gz-tcard__inner, .gz-tcard__glare, .gz-tcard__face, .gz-hand__slot, .gz-map__world, .gz-minimap__world, .gz-minimap__north, .gz-map__pin, .gz-map__panel, .gz-map__controls, .gz-map__scale-wrap { transition-duration: 1ms !important; }
  .gz-map__panel { animation: none !important; }
  .gz-map__player-ring, .gz-map__path { animation: none !important; }
  .gz-tcard__foil { animation: none !important; }
  [class*="gz-"], [class*="gz-"]::before { animation-duration: 1ms !important; animation-iteration-count: 1 !important; }
}

/* Tabs on a phone: icon above label, triggers share the width instead of scrolling. */
@media (max-width: 520px) {
  .gz-tabs__list { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; width: 100%; }
  .gz-tabs__trigger { flex-direction: column; gap: 2px; padding: var(--gz-space-1); font-size: var(--gz-font-size-xs); }
}
.gz-dialog:focus, .gz-sheet:focus { outline: none; }

@layer components {
  /* App kit. Respond to the host panel, including embedded previews. */
  .gz-app-shell {
    container: gz-app / inline-size;
    inline-size: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    overflow-wrap: anywhere;
    padding: clamp(var(--gz-space-3), 2vw, var(--gz-space-5));
  }
  .gz-app-shell__bar, .gz-onboarding > div:last-child, .gz-inbox li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--gz-space-3);
  }
  .gz-app-shell__bar > * { min-inline-size: 0; }
  .gz-app-shell__bar { border-bottom: 1px solid var(--gz-outline-soft); padding-bottom: var(--gz-space-4); }
  .gz-app-shell__layout { display: flex; gap: var(--gz-space-4); }
  .gz-app-shell__nav { flex: 0 0 clamp(8rem, 21%, 15rem); }
  .gz-app-shell__body { flex: 1; min-width: 0; }
  .gz-app-shell .gz-app-shell__toggle { display: none; }
  .gz-sidebar, .gz-workspace, .gz-inspector, .gz-onboarding, .gz-onboarding > div:first-child {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: var(--gz-space-4);
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .gz-sidebar { gap: var(--gz-space-3); }
  .gz-sidebar > .gz-button { justify-content: start; white-space: normal; height: auto; min-height: var(--gz-space-10); }
  .gz-inspector, .gz-empty-state {
    padding: var(--gz-space-4);
    background: var(--gz-surface-sunken);
    color: var(--gz-text);
    box-shadow: var(--gz-shadow-well);
    border-radius: var(--gz-radius-md);
  }
  .gz-property-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: var(--gz-space-3); margin: 0; align-items: center; overflow-wrap: anywhere; }
  .gz-property-grid dd { margin: 0; }
  .gz-property-grid dd > * { max-inline-size: 100%; }
  @container gz-app (max-width: 40rem) {
    .gz-app-shell__layout { flex-direction: column; }
    .gz-app-shell__nav { flex: none; }
    .gz-app-shell__nav[data-open="false"] { display: none; }
    .gz-app-shell .gz-app-shell__toggle { display: inline-flex; }
  }
  .gz-split-pane { container: gz-split / inline-size; min-width: 0; width: 100%; }
  .gz-split-pane__row { display: flex; }
  .gz-split-pane__row > div { min-width: 0; flex-basis: 0; overflow-wrap: anywhere; }
  .gz-split-pane__row > .gz-split-pane__handle {
    flex: 0 0 var(--gz-space-8);
    cursor: col-resize;
    touch-action: none;
    user-select: none;
    display: grid;
    place-items: center;
    border-radius: var(--gz-radius-md);
  }
  .gz-split-pane__handle::after { content: ""; width: var(--gz-space-1); height: var(--gz-space-12); background: var(--gz-outline-soft); border-radius: var(--gz-radius-md); }
  .gz-split-pane__handle:focus-visible { outline: 1px solid var(--gz-text); outline-offset: -3px; }
  .gz-split-pane__handle:hover::after, .gz-split-pane__handle:active::after { background: var(--gz-primary); }
  @container gz-split (max-width: 32rem) {
    .gz-split-pane__row { display: grid; gap: var(--gz-space-4); grid-template-columns: minmax(0, 1fr); }
    .gz-split-pane__row > .gz-split-pane__handle { display: none; }
  }
  .gz-command-palette { max-height: 90dvh; overflow: auto; overflow-wrap: anywhere; }
  .gz-command-palette .gz-dialog__title { padding-inline-end: var(--gz-space-12); }
  .gz-command-palette [role="listbox"] { max-height: 45dvh; overflow: auto; overscroll-behavior: contain; }
  .gz-command-palette [role="option"] { cursor: pointer; display: flex; gap: var(--gz-space-2); align-items: center; border-radius: var(--gz-radius-md); padding: var(--gz-space-3); }
  .gz-command-palette [role="option"]:hover { background: var(--gz-surface-sunken); }
  .gz-command-palette [role="option"][aria-selected="true"] { background: var(--gz-primary); color: var(--gz-primary-text); }
  .gz-dashboard { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: var(--gz-space-5); }
  .gz-dashboard > * { min-width: 0; }
  .gz-metric-card { gap: var(--gz-space-2); padding: var(--gz-space-3); font-size: var(--gz-font-size-sm); overflow-wrap: anywhere; }
  .gz-metric-card > span { align-self: start; height: var(--gz-space-10); }
  .gz-metric-card strong { display: block; font-size: var(--gz-font-size-xl); font-variant-numeric: tabular-nums; }
  .gz-empty-state { display: grid; justify-items: center; text-align: center; gap: var(--gz-space-3); overflow-wrap: anywhere; }
  @container gz-app (max-width: 23rem) {
    .gz-dashboard > .gz-metric-card { flex-direction: row; align-items: center; gap: var(--gz-space-4); }
    .gz-dashboard > .gz-metric-card > span { align-self: center; }
  }
  .gz-bar-chart { container: gz-bars / inline-size; }
  .gz-bar-chart, .gz-inbox { margin: 0; overflow-wrap: anywhere; }
  .gz-bar-chart figcaption { font-weight: var(--gz-font-weight-strong); }
  .gz-bar-chart ul, .gz-inbox ul { display: grid; gap: var(--gz-space-2); padding: 0; margin: var(--gz-space-3) 0 0; list-style: none; }
  .gz-bar-chart li { display: grid; gap: var(--gz-space-2); align-items: center; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr); }
  .gz-bar-chart b { text-align: end; font-variant-numeric: tabular-nums; }
  .gz-bar-chart__track { position: relative; height: var(--gz-space-4); background: var(--gz-surface-sunken); border-radius: var(--gz-radius-md); box-shadow: var(--gz-shadow-well); }
  .gz-bar-chart__track i { position: absolute; height: 100%; border-radius: inherit; }
  @container gz-bars (max-width: 20rem) {
    .gz-bar-chart li { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--gz-space-1); }
    .gz-bar-chart__track { grid-area: 2 / 1 / 3 / -1; height: var(--gz-space-3); }
  }
  .gz-inbox li > div { flex: 1; }
  .gz-inbox li > [role="img"] { width: var(--gz-space-3); height: var(--gz-space-3); background: var(--gz-primary); border-radius: 50%; }
}

@layer components {
  /* Scene kit. Keep visual overlays outside pointer and keyboard routing. */
  .gz-scene {
    position: relative;
    isolation: isolate;
    container-type: inline-size;
    width: 100%;
    overflow: hidden;
    border-radius: var(--gz-radius-lg);
    background: var(--gz-page-sky);
  }
  .gz-scene > .gz-parallax, .gz-backdrop, .gz-scene__bleed, .gz-light-rig,
  .gz-atmosphere, .gz-emitter, .gz-scene__hud { position: absolute; inset: 0; }
  .gz-scene > .gz-parallax { height: 100%; aspect-ratio: auto; border-radius: inherit; }
  .gz-scene__bleed > :is(img, svg, video, canvas) { display: block; width: 100%; height: 100%; object-fit: cover; }
  .gz-scene__hud, .gz-light-rig, .gz-atmosphere, .gz-emitter { pointer-events: none; }
  .gz-parallax__layer > :is(.gz-emitter,.gz-atmosphere,.gz-light-rig) { pointer-events: none; }
  .gz-scene__hud > * { pointer-events: auto; }
  .gz-backdrop { background: linear-gradient(var(--gz-page-sky),var(--gz-surface-top)); }
  .gz-light-rig {
    background:
      radial-gradient(ellipse at var(--gz-scene-x) var(--gz-scene-y), var(--gz-scene-glow),transparent 62%),
      linear-gradient(to top,var(--gz-contact),transparent var(--gz-scene-fill));
  }
  .gz-light-rig[data-light="moonlight"] { background-color: color-mix(in srgb, var(--gz-outline) 42%, var(--gz-accent)); mix-blend-mode: multiply; }
  .gz-atmosphere { background: linear-gradient(transparent 10%, var(--gz-surface-top) 55%, transparent 90%); }
  .gz-contact-shadow { display: inline-grid; position: relative; isolation: isolate; }
  .gz-contact-shadow::before { content: ""; position: absolute; inset: 86% 3% -5%; z-index: -1; background: radial-gradient(ellipse,var(--gz-contact),transparent 70%); pointer-events: none; }
  .gz-emitter { color: var(--gz-reward); overflow: hidden; }
  .gz-emitter i { position: absolute; width: clamp(3px, 1cqw, 14px); aspect-ratio: 1; background-color: currentColor; border-radius: 50%; translate: -50% -50%; }
  .gz-emitter[data-kind="fireflies"] i { box-shadow: 0 0 14px var(--gz-reward); background: var(--gz-surface-top); }
  .gz-emitter[data-kind="leaves"] i { aspect-ratio: 1.6; border-radius: 100% 0; }
  .gz-emitter[data-kind="leaves"] i:nth-child(3n) { color: var(--gz-success-bright); }
  .gz-emitter[data-kind="leaves"] i:nth-child(3n+1) { color: var(--gz-primary); }
  .gz-emitter[data-kind="snow"] { color: var(--gz-surface-top); }
  .gz-emitter[data-kind="rain"] { color: var(--gz-accent); }
  .gz-emitter[data-kind="rain"] i { width: clamp(1px, .23cqw, 4px); aspect-ratio: .08; }
  .gz-emitter[data-kind="burst"] i { border-radius: 0; clip-path: polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%); width: clamp(6px, 2cqw, 32px); }
  .gz-scene-transition { display: grid; grid-template-columns: minmax(0,1fr); isolation: isolate; }
  .gz-scene-transition > div { grid-area: 1 / 1; }
}

/* ==========================================================================
   Goozz UI: Liquid Glass material, after Apple's guidance:
   - Glass is a functional layer that floats over content: buttons, toggles,
     tabs, thumbs, menus, popovers, dialogs, sheets and toasts. The content
     layer (cards, inputs, tables, calendar) keeps the Goozz UI plastic look.
   - Controls use "clear" glass: almost no tint, light blur, a bright thin rim,
     a soft floating shadow and capsule shapes. Prominent actions (primary,
     success, destructive, reward) are tinted glass.
   - Boards use "regular" glass: stronger blur and luminosity so text reads.
   - prefers-reduced-transparency and prefers-contrast: more fill, less blur.
   Turn on with data-material="glass" on <html> or a section;
   data-material="plastic" switches a nested area back.
   ========================================================================== */

@layer components {
  [data-material="glass"] {
    /* The numbers behind Liquid Glass live in tokens.json (base.glass) so Goozz Spatial paints the same ones. */
    --gz-glass-fill: light-dark(rgb(255 255 255 / var(--gz-glass-fill-alpha)), rgb(12 10 20 / var(--gz-glass-fill-alpha-dark))); /* dark palettes dim instead (Apple: dimming layer) */
    --gz-glass-fill-hover: light-dark(rgb(255 255 255 / var(--gz-glass-fill-hover-alpha)), rgb(255 255 255 / var(--gz-glass-fill-hover-alpha-dark)));
    --gz-glass-control-filter: blur(3px) saturate(1.8) brightness(1.06);
    --gz-glass-board-filter: blur(22px) saturate(1.8) brightness(1.04);
    --gz-glass-sheen: linear-gradient(180deg, rgb(255 255 255 / var(--gz-glass-sheen-alpha)), rgb(255 255 255 / 0) var(--gz-glass-sheen-fade));
    --gz-glass-rim:
      inset 0 1px 0 rgb(255 255 255 / 0.85),
      inset 0 -1px 0 rgb(255 255 255 / 0.3),
      inset 1px 0 0 rgb(255 255 255 / 0.35),
      inset -1px 0 0 rgb(255 255 255 / 0.35),
      0 0 0 1px color-mix(in srgb, var(--gz-outline) 18%, transparent);
    --gz-glass-float: 0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08);
  }

  @scope ([data-material="glass"]) to ([data-material="plastic"], [data-material="business"]) {
    /* ---------- Controls: clear glass capsules ---------- */
    .gz-button:where(:not(.gz-button--ghost, :disabled, [aria-disabled="true"])) {
      --face-glass: var(--gz-glass-fill);
      border-width: 0;
      border-radius: var(--gz-radius-full);
      background: var(--gz-glass-sheen), var(--face-glass);
      color: var(--gz-text);
      text-shadow: none;
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
      transition:
        scale var(--gz-motion-base) var(--gz-motion-ease-bounce),
        translate var(--gz-motion-base) var(--gz-motion-ease-bounce),
        box-shadow var(--gz-motion-fast) ease-out,
        filter var(--gz-motion-fast) ease-out;
    }
    .gz-button::before { display: none; }
    /* disabled: the same capsule, sunk into the surface: no variant tint, no sheen, muted text and only glass's own rim */
    .gz-button:is(:disabled, [aria-disabled="true"]):not([data-loading="true"]):not([data-pending="true"]):not(.gz-button--ghost) {
      border-width: 0;
      border-radius: var(--gz-radius-full);
      background: color-mix(in srgb, var(--gz-surface-sunken) 62%, transparent);
      color: var(--gz-text-muted);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim);
    }
    /* prominent actions are tinted glass; light text gets a deeper tint so it stays AA */
    .gz-button--primary, .gz-button--success, .gz-button--destructive {
      --face-glass: color-mix(in srgb, color-mix(in srgb, var(--face) var(--gz-glass-deepen), var(--gz-text)) var(--gz-glass-tint), transparent);
      color: var(--fg);
    }
    .gz-button--reward, .gz-button--secondary {
      --face-glass: color-mix(in srgb, var(--face) var(--gz-glass-tint-soft), transparent);
      color: var(--fg);
    }
    /* liquid feel: hover brightens, press swells like a drop instead of sinking */
    /* box-shadow is restated: the plastic hover draws a wall and an outline under the face, which glass has none of */
    .gz-button:hover:not(:disabled), .gz-button[data-force="hover"] { translate: 0 0; filter: brightness(var(--gz-glass-hover-brightness)) saturate(var(--gz-glass-hover-saturate)); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-button:hover:not(:disabled, .gz-button--primary, .gz-button--success, .gz-button--destructive, .gz-button--reward, .gz-button--secondary, .gz-button--ghost) { --face-glass: var(--gz-glass-fill-hover); }
    .gz-button:active:not(:disabled), .gz-button[data-force="active"] {
      translate: 0 0;
      scale: var(--gz-glass-press-scale);
      filter: brightness(var(--gz-glass-press-brightness)) saturate(var(--gz-glass-press-saturate));
      box-shadow: var(--gz-glass-rim), 0 12px 28px -8px rgb(0 0 0 / 0.3), 0 2px 5px rgb(0 0 0 / 0.08);
    }
    .gz-button--ghost:hover:not(:disabled) { background: var(--gz-glass-fill); box-shadow: var(--gz-glass-rim); border-radius: var(--gz-radius-full); }

    /* tabs and toggles: the active pill is glass floating in the track */
    .gz-tabs__indicator, .gz-toggle[data-state="on"] {
      border-width: 0;
      border-radius: var(--gz-radius-full);
      background: var(--gz-glass-sheen), var(--gz-glass-fill-hover);
      color: var(--gz-text);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), 0 4px 12px -4px rgb(0 0 0 / 0.25);
      translate: 0 0;
    }
    /* the track is a glass capsule too (a segmented control) */
    .gz-tabs__list, .gz-toggle-group {
      border-width: 0;
      border-radius: var(--gz-radius-full);
      background: color-mix(in srgb, var(--gz-surface-sunken) var(--gz-glass-track), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.1);
    }
    .gz-toggle { border-radius: var(--gz-radius-full); }

    /* thumbs: clear glass marbles that bend the track behind them */
    .gz-switch__thumb, .gz-slider__thumb {
      border-width: 0;
      background: radial-gradient(circle at 35% 28%, rgb(255 255 255 / 0.9) 0 14%, rgb(255 255 255 / 0) 42%), var(--gz-glass-fill-hover);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), 0 4px 10px -2px rgb(0 0 0 / 0.3);
    }

    /* ---------- Boards: regular glass ---------- */
    .gz-dialog, .gz-sheet, .gz-popover, .gz-menu, .gz-toast {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 24px 48px -16px rgb(0 0 0 / 0.35), 0 4px 10px rgb(0 0 0 / 0.08);
    }
    .gz-menu__item[data-highlighted] { border-width: 0; border-radius: var(--gz-radius-full); background: var(--gz-glass-fill-hover); color: var(--gz-text); box-shadow: none; }
    .gz-menu__item--danger[data-highlighted] { color: var(--gz-danger); }
    .gz-overlay { background: color-mix(in srgb, var(--gz-overlay) 70%, transparent); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
    .gz-tooltip { border-width: 0; border-radius: var(--gz-radius-full); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-popover__arrow, .gz-tooltip__arrow { opacity: 0; }

    /* ---------- Panels: cards, alerts, accordions, tables, calendar (regular glass) ---------- */
    .gz-card, .gz-alert, .gz-accordion__item, .gz-table-wrap, .gz-dt__board, .gz-calendar {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06);
    }
    .gz-card { border-radius: calc(var(--gz-radius-lg) + var(--gz-glass-board-radius-extra)); }
    .gz-card--interactive:hover { translate: 0 -2px; filter: brightness(1.03); box-shadow: var(--gz-glass-rim), 0 22px 40px -16px rgb(0 0 0 / 0.32), 0 3px 8px rgb(0 0 0 / 0.07); }
    .gz-card--interactive:active { translate: 0 0; scale: 1.015; }
    .gz-accordion__trigger, .gz-accordion__trigger:hover { background: transparent; }
    .gz-accordion__trigger:hover { background: var(--gz-glass-fill); }
    .gz-table__header, .gz-table__head { background: transparent; }
    .gz-table__head { border-bottom-color: color-mix(in srgb, var(--gz-outline) 25%, transparent); }
    .gz-table__footer { background: var(--gz-glass-fill); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--gz-outline) 20%, transparent); }
    .gz-separator { background: color-mix(in srgb, var(--gz-outline) 18%, transparent); box-shadow: 0 1px 0 rgb(255 255 255 / 0.45); }

    /* ---------- Fields: inputs, selects, search, facets ---------- */
    .gz-input:where(:not(:disabled)), .gz-menu__search, .gz-dt__facet {
      border-color: transparent;
      background: color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08);
    }
    /* disabled: the same glass well, faded (not plastic's dashed sunken box, which read as a dark hole on dark palettes) */
    .gz-input:disabled {
      border-style: solid;
      border-color: transparent;
      background: color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim);
      opacity: 0.6;
    }
    .gz-input:where(:focus-visible, [data-force="focus"]), .gz-menu__search:focus-within { border-color: var(--gz-text); background: color-mix(in srgb, var(--gz-surface-top) 88%, transparent); }
    .gz-select {
      border-width: 0;
      border-radius: var(--gz-radius-full);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
      translate: 0 0;
    }
    .gz-menu__search-wrap { background: transparent; }

    /* ---------- Choice controls: checkbox, radio, radio cards, switch, slider ---------- */
    .gz-checkbox, .gz-radio {
      border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent);
      background: var(--gz-glass-sheen), var(--gz-glass-fill);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25);
    }
    .gz-checkbox[data-state="checked"] { border-color: transparent; background: var(--gz-glass-sheen), color-mix(in srgb, color-mix(in srgb, var(--gz-success) var(--gz-glass-deepen), var(--gz-text)) var(--gz-glass-tint), transparent); box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25); }
    .gz-radio__dot { box-shadow: var(--gz-glass-rim), 0 2px 4px rgb(0 0 0 / 0.25); }
    .gz-radio-card {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-radio-card:has([data-state="checked"]) { box-shadow: var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--gz-reward) 70%, transparent), var(--gz-glass-float); }
    .gz-switch, .gz-slider__track, .gz-progress { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.12); }
    .gz-switch[data-state="checked"] { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-success) 80%, transparent); }
    .gz-slider__range, .gz-progress__fill { box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.6); }

    /* ---------- Small pieces: badges, avatars, toggles, skeletons, calendar days ---------- */
    .gz-badge:where(:not(.gz-badge--outline)) {
      border-width: 0;
      border-radius: var(--gz-radius-full);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--face) var(--gz-glass-tint-soft), transparent);
      color: var(--fg);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25);
    }
    .gz-badge--primary, .gz-badge--success, .gz-badge--info, .gz-badge--destructive {
      background: var(--gz-glass-sheen), color-mix(in srgb, color-mix(in srgb, var(--face) var(--gz-glass-deepen), var(--gz-text)) var(--gz-glass-tint), transparent);
    }
    .gz-badge--info { --gz-glass-tint: var(--gz-glass-tint-info); } /* the info hue needs more colour to keep AA */
    .gz-badge--outline { border-width: 0; border-radius: var(--gz-radius-full); background: var(--gz-glass-fill); box-shadow: var(--gz-glass-rim); }
    .gz-avatar { border-color: rgb(255 255 255 / 0.7); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-toggle { border-width: 0; background: transparent; box-shadow: none; }
    .gz-toggle:hover:not([data-state="on"]) { background: var(--gz-glass-fill); }
    .gz-skeleton { background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.45) 50%, transparent 70%) 0 0 / 300% 100%, var(--gz-glass-fill); box-shadow: var(--gz-glass-rim); }
    .gz-calendar__nav { border-width: 0; border-radius: var(--gz-radius-full); background: var(--gz-glass-sheen), var(--gz-glass-fill-hover); box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25); margin-bottom: 0; }
    .gz-calendar__day:hover:not(:disabled) { border-color: transparent; border-radius: var(--gz-radius-full); background: var(--gz-glass-fill-hover); box-shadow: var(--gz-glass-rim); translate: 0 0; }
    .gz-calendar__day[data-selected] { border-width: 0; border-radius: var(--gz-radius-full); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 62%, transparent); box-shadow: var(--gz-glass-rim), 0 4px 10px -3px color-mix(in srgb, var(--gz-reward) 60%, transparent); translate: 0 0; }
    .gz-calendar__day[data-today] { border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent); box-shadow: none; }
    .gz-calendar__cell[data-in-range], .gz-calendar__cell[data-range-start], .gz-calendar__cell[data-range-end] { background: color-mix(in srgb, var(--gz-reward) 22%, transparent); }
    .gz-breadcrumb__link:hover { background: var(--gz-glass-fill); border-radius: var(--gz-radius-full); }
    .gz-dt__select-bar { background: color-mix(in srgb, var(--gz-reward) 24%, transparent); }

    /* ---------- Game components ---------- */
    .gz-inventory, .gz-character, .gz-gallery, .gz-iteminfo:not([data-variant="compact"]) {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06);
    }
    .gz-iteminfo { box-shadow: var(--gz-glass-rim), inset 0 4px 0 color-mix(in srgb, var(--rarity, transparent) 60%, transparent), 0 18px 36px -16px rgb(0 0 0 / 0.3); }
    .gz-iteminfo[data-variant="compact"] { border-width: 0; background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent); -webkit-backdrop-filter: var(--gz-glass-board-filter); backdrop-filter: var(--gz-glass-board-filter); }
    .gz-slot {
      border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent);
      border-radius: calc(var(--gz-radius-md) + 4px);
      background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 26%, transparent), transparent 70%), var(--gz-glass-fill);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08);
    }
    .gz-slot[data-selected] { border-color: var(--gz-reward); box-shadow: var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--gz-reward) 55%, transparent), var(--gz-glass-float); }
    .gz-gallery__card:where(:not([data-locked])) {
      border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 50%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-surface)) 12%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-inventory__tabs { border-radius: var(--gz-radius-full); background: color-mix(in srgb, var(--gz-surface-sunken) var(--gz-glass-track), transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.1); }
    .gz-inventory__tab[aria-selected="true"], .gz-inventory__sort { border-color: transparent; border-radius: var(--gz-radius-full); background: var(--gz-glass-sheen), var(--gz-glass-fill-hover); box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25); }
    .gz-statbar__track { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 46%, transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.12); }
    .gz-character__portrait { border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 60%, transparent); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-character__attr, .gz-iteminfo__stats, .gz-inventory__cap { background: color-mix(in srgb, var(--gz-surface-sunken) 50%, transparent); box-shadow: var(--gz-glass-rim); }

    /* ---------- Item cards: a glass frame with a rarity rim, frosted panels ---------- */
    .gz-tcard__front {
      border-color: color-mix(in srgb, var(--rarity, var(--gz-outline)) 55%, transparent);
      background:
        var(--gz-glass-sheen),
        linear-gradient(160deg, color-mix(in srgb, var(--element) 42%, transparent), color-mix(in srgb, var(--element) 22%, transparent)),
        color-mix(in srgb, var(--gz-surface) 62%, transparent);
      /* no backdrop-filter on the faces: it flattens the 3D flip in every engine and the back would show */
      box-shadow: var(--gz-glass-rim), inset 0 0 0 1.2cqw color-mix(in srgb, var(--rarity, transparent) 45%, transparent), 0 6cqw 12cqw -5cqw rgb(0 0 0 / 0.35);
    }
    .gz-tcard__head, .gz-tcard__body, .gz-tcard__type {
      border-color: color-mix(in srgb, var(--gz-outline) 22%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      box-shadow: var(--gz-glass-rim);
    }
    .gz-tcard__art { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); box-shadow: var(--gz-glass-rim), inset 0 -1.6cqw 0 color-mix(in srgb, var(--element) 20%, transparent); }
    .gz-tcard__element, .gz-tcard__cost, .gz-tcard__badge { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-tcard__back { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-primary) var(--gz-glass-tint), transparent); box-shadow: var(--gz-glass-rim), 0 6cqw 12cqw -5cqw rgb(0 0 0 / 0.35); }
    .gz-tcard[data-unowned] .gz-tcard__front { border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent); background: var(--gz-glass-fill); box-shadow: var(--gz-glass-rim); }
    .gz-tcard[data-selected] .gz-tcard__front { box-shadow: var(--gz-glass-rim), 0 0 0 1.6cqw color-mix(in srgb, var(--gz-reward) 70%, transparent), 0 6cqw 12cqw -5cqw rgb(0 0 0 / 0.35); }

    /* ---------- Game map: the map is content; search, chips, buttons and the panel float as glass ---------- */
    .gz-map { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3); }
    .gz-map__search input, .gz-map__chip, .gz-map__fab, .gz-map__zoom, .gz-map__panel-close {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-map__chip[aria-pressed="false"] { background: var(--gz-glass-fill); }
    .gz-map__search input:focus-visible { box-shadow: var(--gz-glass-rim), 0 0 0 1px var(--gz-text); }
    .gz-map__results, .gz-map__panel {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.35);
    }
    .gz-map__panel-icon, .gz-map__results-icon, .gz-map__chip-icon { border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-map__cluster { border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--kc) 70%, transparent); -webkit-backdrop-filter: var(--gz-glass-control-filter); backdrop-filter: var(--gz-glass-control-filter); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-map__region-name[data-fog] { border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-map-cloud) 80%, transparent); }

    /* ---------- MiniMap: a glass lens ---------- */
    .gz-minimap__view { border-color: color-mix(in srgb, #fff 55%, transparent); box-shadow: var(--gz-glass-rim), inset 0 0 0 3px color-mix(in srgb, #fff 35%, transparent), 0 14px 26px -10px rgb(0 0 0 / 0.4); }
    .gz-minimap__zoom button, .gz-minimap__region {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-minimap__arrow-icon { border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }

    /* ---------- Economy: wallet chips float as glass; shop cards and the purchase panels are frosted ---------- */
    .gz-currency:where(:not([data-alert])) {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-shop__item:where(:not([data-sold-out], [data-disabled])) {
      border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 50%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-surface)) 10%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-shop__item:is([data-sold-out], [data-disabled]) { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 70%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-shop__tabs { border-radius: var(--gz-radius-full); background: color-mix(in srgb, var(--gz-surface-sunken) var(--gz-glass-track), transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.1); }
    .gz-shop__tab[aria-selected="true"] { border-color: transparent; border-radius: var(--gz-radius-full); background: var(--gz-glass-sheen), var(--gz-glass-fill-hover); box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25); }
    .gz-shop__state, .gz-shop__ribbon, .gz-shop__badge { box-shadow: var(--gz-glass-rim); }
    .gz-purchase__item, .gz-purchase__total {
      border-color: color-mix(in srgb, var(--rarity, var(--gz-outline)) 40%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      box-shadow: var(--gz-glass-rim);
    }
    .gz-purchase__need { border-color: color-mix(in srgb, var(--gz-danger) 55%, transparent); background: color-mix(in srgb, var(--gz-danger) 14%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); box-shadow: var(--gz-glass-rim); }

    /* ---------- Progression: perk cards are glass tiles with a rarity rim; buffs are little glass lenses ---------- */
    .gz-perks__card:where(:not([data-locked])) {
      border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-surface)) 12%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-perks__card[data-selected] { box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--gz-reward) 75%, transparent), 0 16px 30px -12px rgb(0 0 0 / 0.35); }
    .gz-perks__card[data-locked] { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 70%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-buffs__buff {
      border-color: color-mix(in srgb, var(--tone, var(--gz-outline)) 45%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-buffs__buff[data-kind="debuff"] { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-danger) 22%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); }
    /* skill tree: glass nodes and panel over the tree */
    .gz-skill__stage { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3); }
    .gz-skill__node[data-state="locked"] .gz-skill__face, .gz-skill__node[data-state="available"] .gz-skill__face {
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
    }
    /* available keeps its ring and glow (it says "you can take this"); the plastic outline under the face is dropped */
    .gz-skill__node[data-state="available"] .gz-skill__face { box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--sk) 38%, transparent); }
    .gz-skill__node[data-state="available"][data-learnable] .gz-skill__face { box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--sk) 55%, transparent), 0 0 18px 4px color-mix(in srgb, var(--sk) 55%, transparent); }
    .gz-skill__panel, .gz-skill__sheet {
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
    }

    /* ---------- Crafting (v0.7) ---------- */
    .gz-craft__bench:where(:not([data-empty])), .gz-craft__job {
      border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-craft__recipe:where(:not([data-state="locked"])) {
      border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-craft__recipe[aria-selected="true"] { border-color: color-mix(in srgb, var(--gz-primary) 70%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-primary) 18%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); box-shadow: var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--gz-primary) 55%, transparent), var(--gz-glass-float); }
    .gz-craft__recipe[data-state="locked"] { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 70%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-craft__tabs, .gz-ranks__tabs { border-radius: var(--gz-radius-full); background: color-mix(in srgb, var(--gz-surface-sunken) var(--gz-glass-track), transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.1); }
    .gz-craft__tab[aria-selected="true"], .gz-ranks__tab[aria-selected="true"] { border-color: transparent; border-radius: var(--gz-radius-full); background: var(--gz-glass-sheen), var(--gz-glass-fill-hover); box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25); }
    .gz-craft__tab, .gz-ranks__tab { border-radius: var(--gz-radius-full); }
    .gz-craft__ready, .gz-craft__time { box-shadow: var(--gz-glass-rim); }
    .gz-craft__job-bar { border-color: transparent; box-shadow: var(--gz-glass-rim), inset 0 2px 5px rgb(0 0 0 / 0.15); }

    /* ---------- Order Board (v0.7) ---------- */
    .gz-orders__note:where(:not([data-status="delivered"], [data-status="expired"])) {
      border-color: color-mix(in srgb, var(--gz-reward) 55%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 12%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-orders__note[data-ready]:where(:not([data-status="delivered"], [data-status="expired"])) { border-color: color-mix(in srgb, var(--gz-success) 65%, transparent); }
    .gz-orders__note:is([data-status="delivered"], [data-status="expired"]) { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 70%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-orders__pin { box-shadow: var(--gz-glass-rim), 0 3px 6px rgb(0 0 0 / 0.3); }
    .gz-orders__portrait { border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-orders__refresh { border-color: transparent; background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent); -webkit-backdrop-filter: var(--gz-glass-control-filter); backdrop-filter: var(--gz-glass-control-filter); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-orders__stamp > span { border-color: color-mix(in srgb, var(--gz-success) 80%, transparent); background: color-mix(in srgb, var(--gz-surface-top) 75%, transparent); -webkit-backdrop-filter: var(--gz-glass-control-filter); backdrop-filter: var(--gz-glass-control-filter); box-shadow: var(--gz-glass-rim); }
    .gz-orders__stamp[data-status="expired"] > span { border-color: color-mix(in srgb, var(--gz-danger) 80%, transparent); }

    /* ---------- Leaderboard (v0.7) ---------- */
    .gz-ranks__step {
      border-color: color-mix(in srgb, var(--medal) 60%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--medal) 22%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-ranks__spot[data-mine] .gz-ranks__step { box-shadow: var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--gz-primary) 75%, transparent), var(--gz-glass-float); }
    .gz-ranks__crown { border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-ranks__avatar { border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-ranks__row, .gz-ranks__skeleton {
      border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim);
    }
    .gz-ranks__row[data-mine] { border-color: color-mix(in srgb, var(--gz-primary) 65%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-primary) 16%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); }
    .gz-ranks__pin .gz-ranks__row { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-primary) 16%, color-mix(in srgb, var(--gz-surface-top) 94%, transparent)); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-ranks__you { border-color: transparent; box-shadow: var(--gz-glass-rim); }

    /* ---------- Dialogue Box (v0.7) ---------- */
    .gz-dialogue {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, color-mix(in srgb, var(--speaker) 8%, var(--gz-surface)) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 24px 48px -16px rgb(0 0 0 / 0.35), 0 4px 10px rgb(0 0 0 / 0.08);
    }
    .gz-dialogue__portrait {
      border-width: 0; border-radius: var(--gz-radius-lg);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--speaker) 30%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--speaker) 45%, transparent), var(--gz-glass-float);
    }
    .gz-dialogue__name {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, color-mix(in srgb, var(--speaker) 45%, var(--gz-surface-top)) var(--gz-glass-tint), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-dialogue__choice {
      border-width: 0; border-radius: var(--gz-radius-full); translate: 0 0;
      background: var(--gz-glass-sheen), var(--gz-glass-fill);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-dialogue__choice:hover:not([aria-disabled]) { translate: 0 0; background: var(--gz-glass-sheen), var(--gz-glass-fill-hover); filter: brightness(1.06) saturate(1.1); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-dialogue__choice:active:not([aria-disabled]) { translate: 0 0; scale: 1.02; box-shadow: var(--gz-glass-rim), 0 12px 28px -8px rgb(0 0 0 / 0.3); }
    .gz-dialogue__choice[aria-disabled] { background: color-mix(in srgb, var(--gz-surface-sunken) 55%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-dialogue__key { border-width: 0; background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 82%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-dialogue__next { color: var(--gz-text); filter: drop-shadow(0 2px 3px rgb(0 0 0 / 0.25)); }

    /* ---------- Reward Reveal (v0.7) ---------- */
    .gz-reward__overlay { background: radial-gradient(60% 50% at 50% 38%, color-mix(in srgb, var(--gz-reward) 34%, transparent), transparent 70%), color-mix(in srgb, var(--gz-overlay) 70%, transparent); -webkit-backdrop-filter: blur(10px) saturate(1.3); backdrop-filter: blur(10px) saturate(1.3); }
    .gz-reward__item {
      border-width: 1.5px; border-color: color-mix(in srgb, var(--rarity) 65%, rgb(255 255 255 / 0.6));
      background: var(--gz-glass-sheen), radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--rarity) 34%, transparent), transparent 72%), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-reward__item[data-rarity="rare"] { box-shadow: var(--gz-glass-rim), var(--gz-glass-float), 0 0 14px color-mix(in srgb, var(--rarity) 45%, transparent); }
    .gz-reward__amount { border-width: 0; background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 82%, transparent); box-shadow: var(--gz-glass-rim), 0 2px 6px rgb(0 0 0 / 0.25); }
    @keyframes gz-reward-glow { 0%, 100% { box-shadow: var(--gz-glass-rim), var(--gz-glass-float), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent); } 50% { box-shadow: var(--gz-glass-rim), var(--gz-glass-float), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent); } }

    /* ---------- Game Menu (v0.7) ---------- */
    .gz-gamemenu__overlay { background: radial-gradient(70% 60% at 50% 40%, rgb(0 0 0 / 0.1), transparent), color-mix(in srgb, var(--gz-overlay) 60%, transparent); -webkit-backdrop-filter: blur(12px) saturate(1.3); backdrop-filter: blur(12px) saturate(1.3); }
    .gz-gamemenu__panel { padding: 4px 14px; border-radius: var(--gz-radius-lg); background: color-mix(in srgb, var(--gz-surface-sunken) 38%, transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08); }
    .gz-gamemenu__tabs .gz-gamemenu__panel { padding: 4px 14px 8px; }
    .gz-gamemenu__row { border-bottom-color: color-mix(in srgb, var(--gz-outline) 22%, transparent); }
    .gz-gamemenu__value { padding: 2px 10px; border-radius: var(--gz-radius-full); background: var(--gz-glass-fill-hover); box-shadow: var(--gz-glass-rim); }

    /* ---------- Plot Grid (v0.7) ---------- */
    .gz-plot__grid {
      border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-success) 18%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-plot__tile[data-state="locked"] { border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 55%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-plot__ring { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent); -webkit-backdrop-filter: var(--gz-glass-control-filter); backdrop-filter: var(--gz-glass-control-filter); box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.3); }

    /* ---------- Growth Timer (v0.7) ---------- */
    .gz-timer__dial, .gz-timer[data-variant="chip"] {
      border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-timer__bar { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 55%, transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 5px rgb(0 0 0 / 0.18); }
    .gz-timer__fill { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-success) var(--gz-glass-tint), transparent); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.6); }
    .gz-timer[data-done] .gz-timer__fill { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) var(--gz-glass-tint), transparent); }

    /* ---------- Day Clock and Season Calendar (v0.7) ---------- */
    .gz-clock__sky { border-color: color-mix(in srgb, var(--gz-outline) 25%, transparent); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-clock__tag, .gz-clock[data-variant="chip"] {
      border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-cal {
      border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-cal__day { border-color: color-mix(in srgb, var(--gz-outline) 25%, transparent); background: var(--gz-glass-sheen), var(--gz-glass-fill); box-shadow: var(--gz-glass-rim); -webkit-backdrop-filter: var(--gz-glass-control-filter); backdrop-filter: var(--gz-glass-control-filter); }
    .gz-cal__day:hover { box-shadow: var(--gz-glass-rim), 0 4px 10px -4px rgb(0 0 0 / 0.3); }
    .gz-cal__day[data-past] { background: color-mix(in srgb, var(--gz-surface-sunken) 35%, transparent); box-shadow: none; }
    .gz-cal__day[data-today] { border-color: color-mix(in srgb, var(--gz-reward) 70%, transparent); background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 40%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-cal__day[data-selected] { box-shadow: var(--gz-glass-rim), 0 0 0 3px var(--gz-ring); }
    .gz-cal__list { background: color-mix(in srgb, var(--gz-surface-sunken) 50%, transparent); box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.12); }
    .gz-cal__item { background: color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent); box-shadow: var(--gz-glass-rim); }

    /* ---------- Quest Log (v0.7): glass quest cards, a frosted details board, a floating tracker ---------- */
    .gz-quests__row:where(:not([data-status="claimed"], [data-status="failed"])) {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-quests__row[data-selected]:where(:not([data-status="claimed"], [data-status="failed"])) { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 28%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); }
    .gz-quests__row:is([data-status="claimed"], [data-status="failed"]) { border-color: transparent; background: color-mix(in srgb, var(--gz-surface-sunken) 70%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-quests__detail:where(:not([data-empty])), .gz-qtrack {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3);
    }
    .gz-qtrack { box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }
    .gz-quests__detail[data-empty] { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 55%, transparent); }
    .gz-quests__giver, .gz-quests__tag, .gz-rwd { border-color: transparent; box-shadow: var(--gz-glass-rim); }
    .gz-quests__tag[data-status="complete"], .gz-qtrack__ready { border-color: transparent; background: color-mix(in srgb, var(--gz-reward) var(--gz-glass-tint), transparent); box-shadow: var(--gz-glass-rim); }
    .gz-quests__tag[data-status="failed"] { background: color-mix(in srgb, var(--gz-danger) var(--gz-glass-tint), transparent); }
    .gz-rwd { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-sunken) 60%, transparent); }
    .gz-rwd[data-layout="stack"] { background: none; box-shadow: none; }
    .gz-quests__bar, .gz-ach__meter, .gz-ach__prog { border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 55%, transparent); box-shadow: inset 0 2px 5px rgb(0 0 0 / 0.14); }
    .gz-quests__check { border-color: color-mix(in srgb, var(--gz-outline) 55%, transparent); }
    .gz-quests__back:hover { background: var(--gz-glass-fill-hover); }

    /* ---------- Achievements (v0.7): glass medals on frosted tiles ---------- */
    .gz-ach__badge[data-state="unlocked"] {
      border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-surface)) 10%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent));
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-ach__badge[data-state="unlocked"][data-selected] { box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--rarity, var(--gz-reward)) 70%, transparent), 0 16px 30px -12px rgb(0 0 0 / 0.35); }
    .gz-ach__badge[data-state="locked"] { border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 65%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-ach__badge[data-state="locked"][data-selected] { box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--gz-text-muted) 55%, transparent); }
    .gz-ach__medal, .gz-ach-toast__medal {
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-reward)) 32%, color-mix(in srgb, var(--gz-surface-top) 55%, transparent));
      box-shadow: var(--gz-glass-rim), 0 4px 10px -3px rgb(0 0 0 / 0.3);
    }
    .gz-ach__badge[data-state="locked"] .gz-ach__medal { border-color: color-mix(in srgb, var(--gz-text-muted) 45%, transparent); background: color-mix(in srgb, var(--gz-surface) 40%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-ach__detail:where(:not([data-empty])) {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-ach__detail[data-empty] { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 55%, transparent); }
    .gz-ach__pts { border-color: transparent; background: color-mix(in srgb, var(--gz-reward) var(--gz-glass-tint), transparent); box-shadow: var(--gz-glass-rim); }
    .gz-ach__meter > span { box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55); }

    /* ---------- Daily Reward (v0.7): a glass board, tinted glass for today ---------- */
    .gz-daily:where(:not([data-bare])) {
      border-color: transparent;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3);
    }
    .gz-daily__streak, .gz-daily__pill, .gz-daily__done { border-color: transparent; box-shadow: var(--gz-glass-rim); }
    .gz-daily__streak { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 32%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)); }
    .gz-daily__pill { background: color-mix(in srgb, var(--gz-reward) var(--gz-glass-tint), transparent); }
    .gz-daily__tile:where(:not([data-state="claimed"], [data-state="missed"])) {
      border-color: color-mix(in srgb, var(--gz-outline) 20%, transparent);
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
    .gz-daily__tile[data-big]:where(:not([data-state="claimed"], [data-state="missed"])) { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 18%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)); }
    .gz-daily__tile[data-state="today"] { background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 40%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)); border-color: color-mix(in srgb, var(--gz-reward) 70%, transparent); box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--gz-reward) 55%, transparent), 0 14px 26px -12px rgb(0 0 0 / 0.35); }
    .gz-daily__tile[data-state="claimed"] { border-color: transparent; background: color-mix(in srgb, var(--gz-surface-sunken) 65%, transparent); box-shadow: var(--gz-glass-rim); }
    .gz-daily__tile[data-state="missed"] { border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent); background: color-mix(in srgb, var(--gz-surface-sunken) 50%, transparent); box-shadow: none; }

    /* ---------- GameShell: glass panels and overlays float over the stage ---------- */
    .gz-gameshell__panel, .gz-gameshell__overlay, .gz-gameshell__menu--card {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-board-filter);
      backdrop-filter: var(--gz-glass-board-filter);
      box-shadow: var(--gz-glass-rim), 0 22px 44px -14px rgb(0 0 0 / 0.34);
    }

    /* ---------- Simulation controls: glass status pill & chart tooltip ---------- */
    .gz-status--pill, .gz-chart__tooltip {
      border-width: 0;
      background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent);
      -webkit-backdrop-filter: var(--gz-glass-control-filter);
      backdrop-filter: var(--gz-glass-control-filter);
      box-shadow: var(--gz-glass-rim), var(--gz-glass-float);
    }
  }

  /* ---------- A soft colour backdrop, so the glass has something to show ---------- */
  :root, [data-palette], [data-material], [data-theme] {
    --gz-glass-backdrop:
      radial-gradient(30% 40% at 12% 16%, color-mix(in srgb, var(--gz-reward) 40%, transparent), transparent 70%),
      radial-gradient(28% 38% at 88% 22%, color-mix(in srgb, var(--gz-primary) 40%, transparent), transparent 70%),
      radial-gradient(34% 44% at 72% 90%, color-mix(in srgb, var(--gz-success) 40%, transparent), transparent 70%),
      radial-gradient(26% 36% at 24% 86%, color-mix(in srgb, var(--gz-info) 36%, transparent), transparent 70%);
  }
  .gz-glass-backdrop { background: var(--gz-glass-backdrop), var(--gz-page); }

  /* ---------- Accessibility ---------- */
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    [data-material="glass"] {
      --gz-glass-fill: var(--gz-surface);
      --gz-glass-fill-hover: var(--gz-surface-top);
      --gz-glass-tint: 100%;
      --gz-glass-board: 100%;
      --gz-glass-control-filter: none;
      --gz-glass-board-filter: none;
    }
  }
}

/* ==========================================================================
   Goozz UI — Paper material (prototype v3): every component is drawn in coloured pencil on paper
   <html data-material="paper">  (or any section; nested data-material="plastic" or "glass" switches back)
   Per component (not an overlay):
   - outline: coloured pencil in the component's own hue, doubled, and hand-wobbled (SVG displacement, ~1px)
   - fill: crayon strokes in the SAME hue (a neutral-grey layer multiplied onto the component colour), paper tooth on pale ones
   - shading: pencil hatching along the bottom edge, like the illustrations
   - wall: smooth clay under the sheet (no hatching)
   Works alone (CSS-only look). The painter (@goozz-ui/ui/paper) upgrades it: each component gets its own canvas
   drawing in [data-paper-art].
   ========================================================================== */

[data-material="paper"]:not(#_) {
  --paper-line: color-mix(in srgb, var(--gz-surface-wall) 50%, var(--gz-outline));   /* the pencil of plain parts */
  --gz-paper-sheen: linear-gradient(180deg, rgb(255 255 255 / .34), rgb(255 255 255 / .06) 38%, rgb(255 255 255 / 0) 60%);
  /* three hand-wobble variants: neighbours cycle through them so repeated tiles never share one outline */
  --gz-paper-wobble-a: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='w' x='-4%25' y='-12%25' width='108%25' height='160%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.017' numOctaves='2' seed='3' result='n'/%3E%3CfeDisplacementMap in='SourceGraphic' in2='n' scale='2.2' xChannelSelector='R' yChannelSelector='G'/%3E%3C/filter%3E%3C/svg%3E#w");
  --gz-paper-wobble-b: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='w' x='-4%25' y='-12%25' width='108%25' height='160%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02' numOctaves='2' seed='11' result='n'/%3E%3CfeDisplacementMap in='SourceGraphic' in2='n' scale='2.2' xChannelSelector='R' yChannelSelector='G'/%3E%3C/filter%3E%3C/svg%3E#w");
  --gz-paper-wobble-c: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='w' x='-4%25' y='-12%25' width='108%25' height='160%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.014' numOctaves='2' seed='23' result='n'/%3E%3CfeDisplacementMap in='SourceGraphic' in2='n' scale='2.2' xChannelSelector='R' yChannelSelector='G'/%3E%3C/filter%3E%3C/svg%3E#w");
  /* pencil outline colour: same family as the palette, never black (hex per palette below, for Goozz Spatial) */
  --gz-outline: color-mix(in srgb, var(--gz-outline-soft) 80%, var(--gz-surface-wall));
  --gz-depth-lift: 6px;
  --gz-depth-lift-hover: 8px;
  /* paper has no gloss: no satin dome, no glint, no rim light, no bevel lip (2D and Goozz Spatial both read these) */
  --gz-shadow-plastic: none;
  --gz-shadow-specular: none;
  --gz-shadow-rim: inset 0 0 0 transparent;
  --gz-shadow-bevel: inset 0 0 0 transparent;
}

/* Static hex pencil colour per palette (= outline-soft 80% + surface-wall 20%). Needed because Goozz Spatial parses token values with THREE.Color, which cannot read color-mix(). */
:is([data-palette="village"] [data-material="paper"], [data-material="paper"][data-palette="village"]):not(#_) { --gz-outline: #976B48; }
:is([data-palette="meadow"] [data-material="paper"], [data-material="paper"][data-palette="meadow"]):not(#_) { --gz-outline: #778750; }
:is([data-palette="lotus"] [data-material="paper"], [data-material="paper"][data-palette="lotus"]):not(#_) { --gz-outline: #9D6975; }
:is([data-palette="river"] [data-material="paper"], [data-material="paper"][data-palette="river"]):not(#_) { --gz-outline: #678292; }
:is([data-palette="lantern"] [data-material="paper"], [data-material="paper"][data-palette="lantern"]):not(#_) { --gz-outline: #3F3858; }
/* Dark palettes: nothing to lift here. The painter draws dark sheets on a dark paper (sheetFor in src/paper/contrast.ts), so
   the grain never lights up under the text: --gz-text-muted keeps the palette's own value (checked by scripts/check-paper-pixels.mjs). */

/* A section switched back to plastic or glass inside paper: the paper tokens above are custom properties and inherit, so the
   kit's own values are written again here. Zero specificity (:where): a palette or material rule on the element itself still
   wins; only the inherited paper value loses. The values are tokens.css's :root and per-palette blocks (tests/paper-css.test.mjs). */
:where([data-material="paper"] :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) {
  --gz-depth-lift: 7px;
  --gz-depth-lift-hover: 9px;
  --gz-shadow-plastic: linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%, rgb(255 255 255 / 0.02) 56%, rgb(0 0 0 / 0.11) 100%);
  --gz-shadow-rim: inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px rgb(255 255 255 / 0.24);
  --gz-shadow-bevel: inset 0 -4px 0 rgb(0 0 0 / 0.18), inset 0 -10px 12px -8px rgb(0 0 0 / 0.14);
  --gz-shadow-specular: linear-gradient(90deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.36) 72%, transparent 100%);
  --gz-outline: #5A3A28;
}
@media (prefers-color-scheme: dark) { :where(:root:not([data-theme]):not([data-palette]) [data-material="paper"] :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #0C0A14; } }
:where(:root[data-theme="dark"]:not([data-palette]) [data-material="paper"] :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #0C0A14; }
:where(:is([data-palette="village"] [data-material="paper"], [data-material="paper"][data-palette="village"]) :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #5A3A28; }
:where(:is([data-palette="meadow"] [data-material="paper"], [data-material="paper"][data-palette="meadow"]) :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #3B4724; }
:where(:is([data-palette="lotus"] [data-material="paper"], [data-material="paper"][data-palette="lotus"]) :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #5B2E3C; }
:where(:is([data-palette="river"] [data-material="paper"], [data-material="paper"][data-palette="river"]) :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #2B4150; }
:where(:is([data-palette="lantern"] [data-material="paper"], [data-material="paper"][data-palette="lantern"]) :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) { --gz-outline: #0C0A14; }

@layer components {
  @scope ([data-material="paper"]) to ([data-material="plastic"], [data-material="glass"], [data-material="business"]) {

    /* Every component is drawn by the painter (src/paper/painter.ts: dense pencil fill, a hand-drawn outline, a clay wall) and
       its drawing replaces the face, the border and the wall (see [data-paper-art] below). What is written here is what the
       drawing does not cover: the shape the painter traces (radius), the wobble of an undrawn component, plain paper for the
       small parts that are not components, and the states (hover, press) that move a drawn piece. No crayon tile is laid over a
       component: a tiled PNG repeats and reads as rain. */

    /* ---- wobble: components the painter has not drawn (yet, or without the script) ---- */
    :is(.gz-button:not(.gz-button--ghost), .gz-card, .gz-dialog, .gz-popover, .gz-toast, .gz-menu, .gz-sheet, .gz-alert, .gz-badge,
        .gz-input, .gz-textarea, .gz-select, .gz-iteminfo, .gz-orders__note, .gz-slot, .gz-reward__item, .gz-currency, .gz-daily, .gz-daily__tile,
        .gz-craft__recipe, .gz-quests__row, .gz-ach__badge, .gz-dialogue__choice, .gz-plot__tile, .gz-cal, .gz-qtrack, .gz-gameshell__panel, .gz-gauge) { filter: var(--gz-paper-wobble-a); }
    :is(.gz-button, .gz-card, .gz-slot, .gz-daily__tile, .gz-craft__recipe, .gz-quests__row, .gz-ach__badge, .gz-reward__item, .gz-badge, .gz-plot__tile):nth-child(3n+2) { filter: var(--gz-paper-wobble-b); }
    :is(.gz-button, .gz-card, .gz-slot, .gz-daily__tile, .gz-craft__recipe, .gz-quests__row, .gz-ach__badge, .gz-reward__item, .gz-badge, .gz-plot__tile):nth-child(3n) { filter: var(--gz-paper-wobble-c); }

    /* ---- Button: the painter draws it; undrawn, a pastel sheet with a pencil line and a clay wall ---- */
    .gz-button:where(:not(.gz-button--ghost)) {
      --paper-face: color-mix(in srgb, var(--face) 93%, rgb(255 255 255));
      --paper-line: color-mix(in srgb, var(--face) 56%, var(--gz-outline));
      --paper-wall: color-mix(in srgb, var(--wall) 62%, var(--face));
      border: 2.5px solid var(--paper-line);
      border-radius: 15px;
      background-color: var(--paper-face);
      text-shadow: none;
      box-shadow:
        0 0 0 1.5px color-mix(in srgb, var(--paper-line) 30%, transparent),   /* second pencil line */
        0 var(--lift) 0 var(--paper-wall),
        0 calc(var(--lift) + 10px) 18px -7px var(--gz-contact);
    }
    .gz-button::before { display: none; }
    .gz-button:hover:not(:disabled), .gz-button[data-force="hover"] { translate: 0 -2px; rotate: -.5deg; }
    .gz-button:active:not(:disabled), .gz-button[data-force="active"] {
      rotate: 0deg;
      box-shadow: inset 0 3px 6px -2px rgb(120 40 60 / .3), 0 1px 0 var(--paper-wall);
    }

    /* ---- Ghost button: no sheet at rest; hover and press colour a pencil patch under the label, not plastic's flat
       pill with a sunken well (components.css restyles both states, so both are drawn here) ---- */
    .gz-button--ghost:hover:not(:disabled), .gz-button--ghost[data-force="hover"] {
      border-radius: 15px;
      background-color: color-mix(in srgb, var(--gz-secondary) 32%, transparent);
      background-image: none;
      box-shadow: none;
      rotate: -.5deg;
    }
    .gz-button--ghost:active:not(:disabled), .gz-button--ghost[data-force="active"] {
      border-radius: 15px;
      background-color: color-mix(in srgb, var(--gz-secondary) 58%, transparent);
      background-image: none;
      box-shadow: inset 0 2px 5px -2px rgb(120 40 60 / .28);
      translate: 0 1px;
      rotate: 0deg;
    }

    /* ---- The shapes the painter traces: its outline follows the element's own radius ---- */
    :is(.gz-card, .gz-dialog, .gz-popover, .gz-toast, .gz-menu, .gz-sheet, .gz-alert, .gz-select, .gz-iteminfo, .gz-daily, .gz-gauge, .gz-accordion__item) { border-width: 2.5px; border-radius: 19px; }
    :is(.gz-input, .gz-textarea) { border-width: 2px 2px 3px 2px; border-radius: 13px; }
    /* the drawing has no state: focus, invalid and disabled are told by the outline around it */
    .gz-input:focus-visible, .gz-input[data-force="focus"], .gz-textarea:focus-visible { outline: 1px dashed var(--gz-text); outline-offset: -4px; }
    /* invalid: one frame. The painter draws the field's pencil line in the danger colour (src/paper/painter.ts), so no
       outline is added around it (that read as a double border); undrawn, components.css already turns the border red.
       Focus on an invalid field keeps the one dashed ring, in the danger colour, so the states never stack. */
    :is(.gz-input, .gz-textarea)[aria-invalid="true"]:is(:focus-visible, [data-force="focus"]) { outline-color: var(--gz-danger); }
    /* disabled: the drawing is the same as an enabled field's, so the field fades and loses its caret cursor */
    :is(.gz-input, .gz-textarea):disabled { opacity: 0.6; cursor: not-allowed; }
    /* a number field: Goozz Paper's figures are all one width, and its narrow 1 sits in the middle of a wide cell, so "12"
       read as "1 2". The field's figures are set in Goozz Sans, whose figures are proportional (it holds only digits, a sign and a point). */
    .gz-input[type="number"] { font-family: "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif; }
    /* a switch that is on: the painter takes a gradient's stops' average, and plastic's track runs from a near-black green, so
       on a dark palette the drawn track came out olive. Its one colour is the bright success green, as a ticked box's is. */
    .gz-switch[data-state="checked"] { background: var(--gz-success-bright); }
    .gz-orders__note { border-radius: 7px; }
    :is(.gz-slot, .gz-reward__item, .gz-skill__node, .gz-skill__face, .gz-tcard__art) { border-radius: 14px; }
    .gz-badge { border-width: 2px; border-radius: 10px; }
    /* a collectible card's frame is its element's colour (plastic paints it as a gradient into the outline colour: the painter would average that to grey) */
    .gz-tcard__front { background: var(--frame); }
    .gz-tcard__back { background: var(--gz-primary); }
    .gz-tcard__foil, .gz-tcard__glare { display: none; }   /* foil and glare are plastic gloss and specular */
    .gz-avatar__fallback { background-image: none; }

    /* ---- Plain paper: the small parts of a drawn component are not components. They sit flat on its sheet: no wall, no gloss,
       no well, no tile; only a state (hover, selected, open) is a flat pencil patch. ---- */
    :is(.gz-table__header, .gz-table__head, .gz-table__footer, .gz-table__row, .gz-table--data .gz-table__cell) { background: transparent; box-shadow: none; }
    .gz-table__head, .gz-table__header { border-bottom-color: var(--paper-line); }
    .gz-table__footer { box-shadow: none; border-top: 2px solid var(--paper-line); }
    .gz-table--data :is(.is-pinned-edge-start, .is-pinned-edge-end) { box-shadow: none; }
    .gz-table__body .gz-table__row:hover, .gz-table--data .gz-table__body .gz-table__row:hover .gz-table__cell { background: color-mix(in srgb, var(--gz-secondary) 30%, transparent); }
    .gz-table__row[data-state="selected"], .gz-table--data .gz-table__row[data-state="selected"] .gz-table__cell { background: color-mix(in srgb, var(--gz-reward) 28%, transparent); }
    .gz-calendar__day:hover:not(:disabled) { border-color: transparent; translate: 0 -1px; box-shadow: none; background-color: color-mix(in srgb, var(--gz-secondary) 34%, transparent); }
    .gz-calendar__day[data-today], .gz-calendar__day[data-selected] { border-color: transparent; box-shadow: none; translate: none; }
    .gz-select:hover:not(:disabled) { translate: 0 -1px; }
    .gz-menu__item { background: none; box-shadow: none; }
    .gz-menu__item[data-highlighted], .gz-menu__item:hover:not([data-disabled]) {
      border-color: transparent; border-radius: 10px; translate: none; box-shadow: none; color: var(--gz-text);
      background-color: color-mix(in srgb, var(--gz-text) 10%, transparent);
    }
    .gz-menu__item--danger { color: var(--gz-danger-ink); }
    .gz-menu__item--danger[data-highlighted], .gz-menu__item--danger:hover:not([data-disabled]) {
      color: var(--gz-danger-ink); background-color: color-mix(in srgb, var(--gz-danger) 22%, transparent);
    }
    .gz-accordion__trigger { background: transparent; box-shadow: none; }
    .gz-accordion__trigger:hover, .gz-accordion__trigger[data-state="open"] { background-image: none; background-color: color-mix(in srgb, var(--gz-secondary) 30%, transparent); }
    .gz-accordion__trigger[data-state="open"] { box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--gz-outline) 35%, transparent); }
    .gz-gauge[data-selected="true"] { outline: 3px solid var(--gz-ring); outline-offset: 3px; }
    /* the stages a game or a map draws in are plain frames: a pencil line, no wall */
    :is(.gz-map, .gz-gameshell) { border-color: var(--paper-line); box-shadow: none; }
    .gz-plot__crop--withered { filter: grayscale(.85); }
    .gz-gameshell__panel, .gz-gameshell__menu--card { background-image: linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface)); }
  }
}

@media (prefers-reduced-motion: reduce) { [data-material="paper"] .gz-button { transition: none; } }

/* ==========================================================================
   JS-painted mode (the painter, @goozz-ui/ui/paper). Without the script everything above still works as a CSS-only look.
   With it, each component's own canvas drawing (wash + crayon strokes + pencil outline + clay wall) becomes its ::before.
   ========================================================================== */
[data-paper-raw] { transition: none !important; }
[data-material="paper"] [data-paper-art]:not([data-paper-raw]) {
  background: none !important; box-shadow: none !important; border-color: transparent !important; filter: none !important; text-shadow: none !important; isolation: isolate;
}
/* An input or a textarea cannot hold a ::before: its drawing is its own background (no pad, no lift: the outline sits inside the box) */
[data-material="paper"] [data-paper-art][data-pp-bg]:not([data-paper-raw]) { background: var(--pp-art, none) 0 0 / 100% 100% no-repeat !important; }
[data-material="paper"] [data-paper-art][data-pp-bg]::before { display: none !important; }
/* A drawn piece's pencil line and wall lie outside its box: nothing may clip them */
[data-material="paper"] [data-paper-art]:is(.gz-tcard__face, .gz-gallery__card, .gz-accordion__item, .gz-calendar, .gz-inventory, .gz-character) { overflow: visible; }
/* A track keeps its overflow (its fill slides inside it, out of sight): the drawing then stops at its padding box, so the track's border gives way to the drawn outline */
[data-material="paper"] [data-paper-art]:is(.gz-progress, .gz-statbar__track, .gz-timer__bar) { border-width: 0; }
[data-material="paper"] [data-paper-art]::before {
  content: "" !important; display: block !important; position: absolute; z-index: -1; pointer-events: none; width: auto; height: auto; transform: none; border-radius: 0;
  left: calc(var(--pp-pad) * -1); top: calc(var(--pp-pad) * -1); right: calc(var(--pp-pad) * -1); bottom: calc((var(--pp-pad) + var(--pp-lift)) * -1);
  background: var(--pp-art, none) 0 0 / 100% 100% no-repeat !important;   /* the drawing itself: a rule the painter adds (data-pp-a), or --pp-art */
}

/* ---- per-component randomness from repetition (no CSS random() needed) -------------------------
   Each element gets its position in four co-prime cycles. Together they only repeat every 2*3*5*7 = 210
   siblings, so neighbours never look alike (the "cicada principle"). The painter turns the combination into
   its own pencil: slightly different hue/chroma, hand pressure and stroke angle.
   Not inherited, so a child never copies its parent's pick.
   Knobs: --pp-ink (0.1-1, how hard the pencil presses; lower = lighter, content stands out)
          --pp-random (0 = identical components, 1 = default, 2 = wilder), --pp-seed (any integer, reshuffle) */
@property --pp-r2 { syntax: "<number>"; inherits: false; initial-value: 0; }
@property --pp-r3 { syntax: "<number>"; inherits: false; initial-value: 0; }
@property --pp-r5 { syntax: "<number>"; inherits: false; initial-value: 0; }
@property --pp-r7 { syntax: "<number>"; inherits: false; initial-value: 0; }
[data-material="paper"] :nth-child(2n)   { --pp-r2: 1; }
[data-material="paper"] :nth-child(3n+1) { --pp-r3: 1; }
[data-material="paper"] :nth-child(3n+2) { --pp-r3: 2; }
[data-material="paper"] :nth-child(5n+1) { --pp-r5: 1; }
[data-material="paper"] :nth-child(5n+2) { --pp-r5: 2; }
[data-material="paper"] :nth-child(5n+3) { --pp-r5: 3; }
[data-material="paper"] :nth-child(5n+4) { --pp-r5: 4; }
[data-material="paper"] :nth-child(7n+1) { --pp-r7: 1; }
[data-material="paper"] :nth-child(7n+2) { --pp-r7: 2; }
[data-material="paper"] :nth-child(7n+3) { --pp-r7: 3; }
[data-material="paper"] :nth-child(7n+4) { --pp-r7: 4; }
[data-material="paper"] :nth-child(7n+5) { --pp-r7: 5; }
[data-material="paper"] :nth-child(7n+6) { --pp-r7: 6; }

/* ---- motion: components are drawn in front of you (the painter plays the drawing back, see MOTION in src/paper/grain.ts) -----------
   Off by default (initPaperPencil draws everything at once); opt in with initPaperPencil(root, { motion }) or per area (most specific wins):
     data-pp-motion="cartoon | draw | none"   on the element or any ancestor
     --pp-motion: cartoon | draw | none        in CSS (inherited)
     initPaperPencil(root, { motion: 'cartoon' | 'draw' | 'none' })   the page default
   cartoon = on twos (12 steps a second), a pencil draws, line boil, lands with squash & stretch
   The pencil (cartoon) can be toggled on its own: data-pp-pencil="show | none", --pp-pencil: show | none,
     initPaperPencil(root, { pencil: true | false }); without it the drawing plays the same.
   draw    = same drawing order, smooth, no pencil, no landing
   Works with the kit's own motion: never sets \`animation\`, \`transition\` or \`scale\` on the component (Web Animations,
   composited); follows the kit's --gz-motion-base (slower kit = slower drawing, 0ms = off); off with prefers-reduced-motion.
   --pp-speed: 4 slows it down for review.
   States: data-pp-wait = painted, waiting for its turn (in view, its container mostly drawn); data-pp-drawing = drawing. */
@property --pp-c { syntax: "<number>"; inherits: true; initial-value: 1; }
[data-material="paper"] [data-pp-wait] { visibility: hidden; }
[data-material="paper"] :is([data-pp-wait], [data-pp-snap]) { transition: none !important; }   /* one frame: the kit's plastic shadow must not fade out in front of the drawing */
[data-material="paper"] [data-pp-drawing="enter"] { color: color-mix(in srgb, currentColor calc(var(--pp-c, 1) * 100%), transparent); }
[data-material="paper"] [data-pp-drawing="enter"] > :not([data-paper-art]):not([data-pp-wait]) {
  clip-path: inset(-30% calc((1 - var(--pp-c, 1)) * 130% - 30%) -30% -30%);
}
@media (prefers-reduced-motion: reduce) { [data-material="paper"] [data-pp-wait] { visibility: visible; } }

/* No flash of the plain look before the painter runs: put this in <head> (the second half is the fail-safe: if the painter
   never starts, everything shows up after 2.5 s anyway):
     <script>document.documentElement.classList.add('pp-motion');setTimeout(function(){if(!window.__ppReady)document.documentElement.classList.remove('pp-motion')},2500)<\/script>
   A section switched back to plastic or glass inside a paper page is never held.
   Only visibility is touched here: the kit's own entrance animations stay as they are (the painter holds them while a piece
   waits, and plays them together with its drawing). */
:is(.pp-motion[data-material="paper"], .pp-motion [data-material="paper"]) :is(.gz-button:not(.gz-button--ghost), .gz-card, .gz-gauge, .gz-dialog, .gz-popover, .gz-toast, .gz-iteminfo, .gz-daily, .gz-menu, .gz-sheet, .gz-alert, .gz-craft__recipe, .gz-quests__row, .gz-ach__badge, .gz-daily__tile, .gz-dialogue__choice, .gz-orders__note, .gz-reward__item, .gz-slot, .gz-currency, .gz-badge, .gz-status--pill, .gz-character__level, .gz-dialogue__name, .gz-timer__fill, .gz-gauge__bar-fill):not([data-paper-art]):not([data-pp-wait]):not(:is([data-material="plastic"], [data-material="glass"], [data-material="business"]) *) { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { :is(.pp-motion[data-material="paper"], .pp-motion [data-material="paper"]) :is(.gz-button:not(.gz-button--ghost), .gz-card, .gz-gauge, .gz-dialog, .gz-popover, .gz-toast, .gz-iteminfo, .gz-daily, .gz-menu, .gz-sheet, .gz-alert, .gz-craft__recipe, .gz-quests__row, .gz-ach__badge, .gz-daily__tile, .gz-dialogue__choice, .gz-orders__note, .gz-reward__item, .gz-slot, .gz-currency, .gz-badge, .gz-status--pill, .gz-character__level, .gz-dialogue__name, .gz-timer__fill, .gz-gauge__bar-fill):not([data-paper-art]) { visibility: visible; } }

/* Keep density and elevation local so a nested material gets its own defaults. */
@layer components {
  @scope ([data-material="business"]) to ([data-material]:not([data-material="business"])) {
    .gz-icon[data-gz-glyph] { stroke-width: 2; }
    .gz-select > .gz-icon { width: 16px; height: 16px; }

    /* A portalled panel can itself be the scope root. */
    :where(:scope, *):where([class^="gz-"], [class*=" gz-"]) {
      --gz-radius-sm: 4px;
      --gz-radius-md: 6px;
      --gz-radius-lg: 10px;
      --gz-radius-xl: 12px;
      --gz-border-frame: 1px;
      --gz-depth-lift: 0px;
      --gz-depth-lift-sm: 0px;
      --gz-depth-lift-hover: 0px;
      --gz-depth-press: 0px;
      --gz-feedback-hover-rise: 0px;
      --gz-feedback-press-squash-x: 1;
      --gz-feedback-press-squash-y: 1;
      --gz-motion-ease-spring: ease-out;
      --gz-shadow-plastic: none;
      --gz-shadow-specular: none;
      --gz-shadow-rim: 0 0 transparent;
      --gz-shadow-bevel: 0 0 transparent;
      --gz-shadow-well: 0 0 transparent;
      --gz-border-thick: 1px;
      --gz-border-thin: 1px;
      --gz-motion-ease-bounce: ease-out;
      --gz-business-line: color-mix(in srgb, var(--gz-text) 18%, var(--gz-surface));
      --gz-business-hover: color-mix(in srgb, var(--gz-text) 7%, var(--gz-surface));
      --gz-business-selected: color-mix(in srgb, var(--gz-primary) 12%, var(--gz-surface));
      --gz-business-edge: color-mix(in srgb, var(--gz-text) 48%, var(--gz-surface));
      font-variant-numeric: tabular-nums;
    }

    /* Panels share their edge, with extra elevation reserved for overlays. */
    :where(:scope, *):is(.gz-card, .gz-table-wrap, .gz-dt__board, .gz-dialog, .gz-menu, .gz-sheet, .gz-popover,
        .gz-toast, .gz-alert, .gz-calendar, .gz-gauge, .gz-chart, .gz-inventory, .gz-character,
        .gz-gallery, .gz-iteminfo, .gz-shop, .gz-perks, .gz-skill, .gz-craft, .gz-orders, .gz-ranks,
        .gz-quests, .gz-qtrack, .gz-ach, .gz-daily, .gz-dialogue, .gz-cal, .gz-map__panel,
        .gz-gameshell__panel, .gz-gameshell__menu, .gz-scoreboard) {
      margin-bottom: 0;
      border: 1px solid var(--gz-business-line);
      border-radius: 10px;
      background-color: var(--gz-surface);
      background-image: none;
      box-shadow: 0 1px 3px color-mix(in srgb, var(--gz-text) 8%, transparent);
    }
    :where(:scope, *):is(.gz-dialog, .gz-menu, .gz-sheet, .gz-popover, .gz-toast) {
      box-shadow: 0 8px 24px color-mix(in srgb, var(--gz-text) 15%, transparent);
    }
    .gz-card--interactive:is(:hover, :active) {
      translate: none;
      border-color: var(--gz-business-edge);
      box-shadow: 0 2px 6px color-mix(in srgb, var(--gz-text) 8%, transparent);
    }
    .gz-card__title, .gz-dialog__title { font-size: 18px; font-weight: 600; }
    .gz-label, .gz-alert__title, .gz-toast [data-title] { font-size: 14px; font-weight: 600; }
    .gz-hint, .gz-breadcrumb { font-size: 13px; }
    .gz-alert, .gz-toast { background-color: var(--tone, var(--gz-surface)); }
    .gz-alert > :is(svg, img), .gz-toast [data-icon] { width: 18px; height: 18px; }
    :where(:scope, *).gz-tooltip {
      border: 0;
      background: var(--gz-tooltip);
      padding: 6px 10px;
      box-shadow: none;
      font-size: 13px;
      animation: none;
    }
    .gz-popover__arrow { fill: var(--gz-surface); }
    .gz-menu__item, .gz-dt__pop-item { min-height: 34px; font-size: 14px; }
    .gz-menu__search { height: 36px; border-color: var(--gz-business-line); background: var(--gz-surface); }
    .gz-menu__separator, .gz-separator[data-orientation] { background: var(--gz-business-line); box-shadow: none; }
    .gz-menu__separator, .gz-separator[data-orientation="horizontal"] { height: 1px; }
    .gz-separator[data-orientation="vertical"] { width: 1px; }
    .gz-avatar { border-color: var(--gz-business-line); box-shadow: none; }
    .gz-avatar__fallback { background: var(--gz-secondary); }
    .gz-avatar:hover { rotate: none; translate: none; }
    .gz-skeleton { box-shadow: none; border: 0; }

    /* Inputs and buttons */
    :is(.gz-button, .gz-input, .gz-textarea, .gz-select, .gz-dt__facet) {
      margin-bottom: 0;
      border-radius: 6px;
      border: 1px solid var(--gz-business-edge);
      font-size: 14px;
      line-height: 1.4;
      padding-inline: 12px;
      min-height: 36px;
      transition-property: background-color, border-color, filter;
    }
    .gz-button--sm { min-height: 32px; padding-inline: 10px; font-size: 13px; }
    .gz-button--lg { min-height: 44px; padding-inline: 18px; font-size: 16px; }
    .gz-button { border-color: transparent; min-width: 36px; }
    .gz-button--outline, .gz-badge.gz-badge--outline { border-color: var(--gz-business-line); }
    .gz-button--icon { width: 36px; padding: 0; }
    .gz-button--icon.gz-button--sm { width: 32px; min-width: 32px; min-height: 32px; }
    .gz-button--icon.gz-button--lg { width: 44px; }
    .gz-button--ghost:is(:hover, :active):not(:disabled) { background: var(--gz-business-hover); border-radius: 6px; }
    .gz-button:is(:disabled, [aria-disabled="true"]):not([data-loading="true"], [data-pending="true"]) {
      border: 1px solid var(--gz-business-line);
      background: var(--gz-surface-sunken);
      color: var(--gz-text-muted);
      filter: none;
    }
    :scope[data-material] .gz-button:is(:disabled, [aria-disabled="true"]) { box-shadow: none; }
    .gz-button--ghost { border-color: transparent; }
    .gz-button::before, .gz-card::before, .gz-select::before { display: none; }
    :is(.gz-button, .gz-badge) { text-shadow: none; font-weight: 600; }
    .gz-badge { padding: 2px 8px; font-size: 12px; border-color: transparent; }
    .gz-input, .gz-textarea { padding-block: 7px; background-color: var(--gz-surface); }
    .gz-input::placeholder { color: var(--gz-text-muted); }
    :scope[data-material] :is(.gz-button, .gz-select, .gz-dt__facet, .gz-badge, .gz-input, .gz-textarea, .gz-checkbox, .gz-toggle) {
      background-image: none;
      box-shadow: none;
      translate: none;
      scale: none;
    }
    .gz-button:not(:disabled, [aria-disabled="true"], .gz-button--ghost) { background: var(--face); }
    .gz-button:hover:not(:disabled, [aria-disabled="true"]) { filter: brightness(.96); }
    .gz-button:active:not(:disabled, [aria-disabled="true"]) { filter: brightness(.9); }
    :is(.gz-input, .gz-textarea, .gz-select, .gz-dt__facet):hover:not(:disabled) { border-color: var(--gz-text); }
    :scope :is(.gz-input, .gz-textarea, .gz-select):focus {
      outline: none;
      border-color: var(--gz-text);
      background-color: var(--gz-surface-top);
    }
    :scope :is(.gz-input, .gz-textarea, .gz-select)[aria-invalid="true"] { border-color: var(--gz-danger); }
    :is(.gz-button, .gz-checkbox, .gz-dt__facet):focus-visible {
      outline: 1px solid var(--gz-text);
      outline-offset: 2px;
    }
    /* Choice controls */
    .gz-checkbox, .gz-radio {
      width: 20px;
      height: 20px;
      padding: 0;
      background: var(--gz-surface);
      border-color: var(--gz-business-edge);
      box-shadow: none;
    }
    .gz-checkbox[data-state="checked"], .gz-switch[data-state="checked"] {
      color: var(--gz-primary-text);
      border-color: var(--gz-primary);
      background: var(--gz-primary);
      animation: none;
    }
    .gz-checkbox svg { width: 14px; height: 14px; animation: none; }
    .gz-radio__dot { width: 10px; height: 10px; background: var(--gz-primary); border: 0; box-shadow: none; animation: none; }
    .gz-radio-card { border-color: var(--gz-business-line); box-shadow: none; }
    .gz-radio-card:hover { translate: none; background: var(--gz-business-hover); }
    .gz-radio-card:has([data-state="checked"]) { background: var(--gz-business-selected); border-color: var(--gz-business-edge); }
    .gz-switch { width: 38px; height: 22px; padding: 0 2px; box-shadow: none; border-color: var(--gz-business-edge); }
    .gz-switch__thumb { width: 16px; height: 16px; border: 0; background: var(--gz-text); box-shadow: none; translate: none; }
    .gz-switch[data-state="checked"] .gz-switch__thumb { translate: 16px 0; background: var(--gz-primary-text); }
    .gz-switch[data-state]:not([data-pending="true"]) .gz-switch__thumb { animation: none; }
    .gz-switch[data-error="true"], .gz-slider[data-error="true"] .gz-slider__track,
    .gz-progress[data-error="true"] { border: 1px solid var(--gz-danger); box-shadow: none; animation: none; }
    .gz-progress, .gz-slider__track, .gz-gauge__bar, .gz-statbar__track, .gz-timer__bar, .gz-bar-chart__track {
      height: 8px;
      background: var(--gz-surface-sunken);
      border: 0;
      box-shadow: none;
    }
    .gz-progress--sm, .gz-slider__track { height: 6px; }
    .gz-progress__fill, .gz-statbar__fill, .gz-timer__fill, .gz-gauge__bar-fill {
      background-image: none;
      box-shadow: none;
    }
    .gz-progress:not([data-pending="true"]) .gz-progress__fill { animation: none; }
    .gz-slider__range { background: var(--gz-primary); }
    .gz-slider__thumb {
      width: 18px;
      height: 18px;
      border: 2px solid var(--gz-primary);
      background: var(--gz-surface);
      box-shadow: none;
    }
    .gz-slider__thumb:is(:hover, :active) { scale: none; translate: none; border-color: var(--gz-text); }

    /* Segments and navigation */
    .gz-tabs__list, .gz-toggle-group {
      padding: 4px;
      border: 0;
      background: var(--gz-business-hover);
      box-shadow: none;
    }
    .gz-tabs__trigger, .gz-toggle {
      min-height: 32px;
      min-width: 32px;
      background: transparent;
      border: 0;
      padding-inline: 12px;
      font-size: 14px;
      color: var(--gz-text-muted);
    }
    .gz-tabs__trigger :is(img, svg), .gz-toggle :is(img, svg) { width: 16px; height: 16px; }
    .gz-tabs__trigger[data-state="active"] { translate: none; }
    .gz-tabs__indicator { margin-top: 3px; }
    .gz-tabs__indicator, .gz-tabs__list:not([data-measured]) .gz-tabs__trigger[data-state="active"],
    .gz-toggle[data-state="on"] {
      background: var(--gz-surface);
      border: 0;
      box-shadow: 0 1px 2px color-mix(in srgb, var(--gz-text) 12%, transparent);
      color: var(--gz-text);
    }
    .gz-toggle:hover { color: var(--gz-text); }
    .gz-accordion { gap: 0; }
    .gz-accordion__item { border: 0; border-bottom: 1px solid var(--gz-business-line); border-radius: 0; background: transparent; box-shadow: none; }
    .gz-accordion__trigger { background: transparent; min-height: 44px; padding: 12px 0; font-size: 14px; font-weight: 600; }
    .gz-accordion__trigger:is(:hover, [data-state="open"]) { background: transparent; box-shadow: none; }
    .gz-accordion__trigger:hover { text-decoration: underline; text-underline-offset: 3px; }
    .gz-accordion__inner { padding: 0 0 16px; }
    .gz-sidebar { gap: 4px; }
    .gz-sidebar > .gz-button { min-height: 36px; }
    .gz-sidebar > .gz-button[aria-current="page"], .gz-command-palette [role="option"][aria-selected="true"] {
      background: var(--gz-business-selected);
      color: var(--gz-text);
    }
    .gz-inspector, .gz-empty-state { background: var(--gz-business-hover); box-shadow: none; }
    .gz-app-shell__bar { border-color: var(--gz-business-line); }
    .gz-split-pane__handle::after { width: 2px; background: var(--gz-business-line); }
    .gz-dashboard, .gz-workspace, .gz-property-grid, .gz-inbox, .gz-onboarding, .gz-bar-chart { font-size: 14px; }
    .gz-metric-card strong { font-weight: 600; }
    .gz-inbox li + li { border-top: 1px solid var(--gz-business-line); padding-top: 8px; }

    /* Calendar and data grids */
    .gz-calendar { padding: 12px; }
    .gz-calendar__row { grid-template-columns: repeat(7, minmax(0, 36px)); }
    .gz-calendar__cell { height: 34px; }
    .gz-calendar__day, .gz-calendar__nav { width: 32px; max-width: 100%; height: 32px; border-radius: 6px; }
    .gz-calendar__nav { margin: 0; border-color: var(--gz-business-line); }
    :scope[data-material] :is(.gz-calendar__day, .gz-calendar__nav) {
      translate: none;
      scale: none;
      animation: none;
      box-shadow: none;
    }
    .gz-calendar__cell:is([data-in-range], [data-range-start], [data-range-end]) { background: var(--gz-business-selected); }
    .gz-calendar__day:hover:not(:disabled), .gz-calendar__nav:hover { background: var(--gz-business-hover); border-color: transparent; }
    .gz-calendar__day[data-selected]:not(:disabled) { background: var(--gz-primary); color: var(--gz-primary-text); border-color: transparent; }
    .gz-dt__toolbar .gz-button, .gz-dt__size-trigger.gz-select { margin-bottom: 0; }
    .gz-dt__search .gz-input, .gz-dt__size-trigger.gz-select { min-height: 36px; }
    .gz-dt__select-bar { border-bottom: 1px solid var(--gz-business-line); background: var(--gz-business-selected); }
    .gz-dt__pop-item:hover, .gz-table--data .gz-table__body .gz-table__row:hover .gz-table__cell { background: var(--gz-business-hover); }
    .gz-table { font-size: 14px; }
    .gz-table__head { height: 38px; font-weight: 600; background: var(--gz-business-hover); }
    .gz-table__cell, .gz-table--data .gz-table__cell { height: 40px; padding-block: 6px; }
    .gz-table :is(.gz-table__head, .gz-table__row, .gz-table__cell) {
      border-bottom: 1px solid var(--gz-business-line);
    }
    .gz-table--data .gz-table__body .gz-table__row[data-state="selected"] .gz-table__cell {
      background: var(--gz-business-selected);
    }
    .gz-display {
      max-width: 100%;
      white-space: normal;
      overflow-wrap: anywhere;
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -.02em;
      color: var(--gz-text);
      -webkit-text-stroke-width: 0;
      text-shadow: none;
    }
    .gz-display--md { font-size: 1.5rem; }
    .gz-display--lg { font-size: 2rem; }
    .gz-display--xl { font-size: clamp(2rem, 7vw, 3rem); }
    .gz-display--hero { font-size: clamp(2.5rem, 8vw, 5rem); }
    .gz-display--primary { color: var(--gz-primary); }
    .gz-display--success { color: var(--gz-success); }
    .gz-display--info { color: var(--gz-info); }
    .gz-display--reward { color: var(--gz-reward-text); background: var(--gz-reward); border-radius: 6px; padding: .1em .25em; }

    /* Telemetry, game boards and HUD controls keep their geometry and semantic colours. */
    :is(.gz-knob__cap, .gz-status--pill, .gz-chart__pill, .gz-chart__plot, .gz-timer__dial,
        .gz-clock__tag, .gz-price, .gz-rarity, .gz-currency, .gz-currency__add, .gz-scoreboard__row,
        .gz-combo__badge, .gz-slot, .gz-gallery__card, .gz-tcard__face, .gz-portrait__frame,
        .gz-character__level, .gz-map__controls, .gz-map__fab, .gz-map__zoom, .gz-map__chip,
        .gz-minimap, .gz-inventory__tabs, .gz-inventory__sort, .gz-shop__tabs, .gz-shop__item,
        .gz-perks__card, .gz-buffs__buff, .gz-skill__face, .gz-skill__side, .gz-craft__tabs,
        .gz-craft__recipe, .gz-orders__note, .gz-ranks__tabs, .gz-ranks__row, .gz-quests__row,
        .gz-ach__badge, .gz-daily__tile, .gz-dialogue__choice, .gz-reward__item, .gz-plot__tile,
        .gz-cal__day, .gz-gameshell__strip) {
      box-shadow: none;
      border-color: var(--gz-business-line);
      text-shadow: none;
    }
    :is(.gz-ach__medal, .gz-character__portrait, .gz-craft__bench, .gz-clock__sky, .gz-dialogue__portrait,
        .gz-dialogue__name, .gz-map, .gz-map__pin, .gz-minimap__view, .gz-orders__pin, .gz-perks__check,
        .gz-quests__giver, .gz-ranks__step, .gz-shop__ribbon, .gz-skill__points, .gz-skill__stage,
        .gz-skill__badge, .gz-skill__zoom, .gz-tcard__head, .gz-tcard__art, .gz-tcard__back-mark) {
      box-shadow: none;
    }
    :is(.gz-gallery__card, .gz-shop__item, .gz-perks__card, .gz-tcard__front, .gz-orders__note) {
      background: var(--gz-surface);
      border-color: color-mix(in srgb, var(--rarity, var(--gz-text)) 26%, var(--gz-surface));
    }
    .gz-slot:not([data-locked]) {
      background: color-mix(in srgb, var(--rarity, var(--gz-text)) 7%, var(--gz-surface));
      border-color: var(--edge);
    }
    .gz-map__pin { background: var(--kc); }
    :scope[data-material] :is(.gz-gallery__card, .gz-shop__item, .gz-perks__card, .gz-quests__row,
        .gz-ach__badge, .gz-daily__tile, .gz-buffs__buff, .gz-dialogue__choice, .gz-cal__day,
        .gz-inventory__tab, .gz-ranks__tab, .gz-shop__tab, .gz-craft__tab, .gz-craft__recipe):is(:hover, :active) {
      translate: none;
      box-shadow: none;
      border-color: var(--gz-business-edge);
    }
    :is(.gz-inventory__tab, .gz-shop__tab, .gz-ranks__tab, .gz-craft__tab)[aria-selected="true"] {
      background: var(--gz-business-selected);
      color: var(--gz-text);
      translate: none;
    }
    .gz-perks__card[data-selected], .gz-cal__day[data-selected] { translate: none; }
    .gz-skill__node[data-state] .gz-skill__face { box-shadow: none; }
    .gz-skill__node[data-learnable] .gz-skill__face { border-color: var(--sk); }
    .gz-skill__node[data-state="maxed"] .gz-skill__face { border-color: var(--gz-reward); }
    .gz-knob__cap { background: var(--gz-surface); border-color: var(--gz-business-edge); }
    .gz-status__lamp { background: var(--lamp); box-shadow: none; border-width: 1px; }
    .gz-status--offline .gz-status__lamp { background: var(--gz-surface-sunken); }
    :is(.gz-inventory__tab, .gz-shop__tab, .gz-ranks__tab, .gz-craft__tab, .gz-craft__recipe)[aria-selected="true"],
    :is(.gz-quests__row, .gz-ach__badge, .gz-perks__card, .gz-cal__day, .gz-plot__tile, .gz-slot)[data-selected],
    :is(.gz-status, .gz-gauge, .gz-chart__pill)[data-selected="true"], .gz-knob[data-selected="true"] .gz-knob__dial {
      border-color: var(--gz-business-edge);
      box-shadow: inset 0 0 0 1px var(--gz-text);
    }
    @media (pointer: coarse) {
      :is(.gz-button, .gz-input, .gz-textarea, .gz-select, .gz-dt__facet) { min-height: 44px; }
      .gz-input, .gz-textarea, .gz-dt__search .gz-input { font-size: 16px; }
      .gz-button--icon, .gz-button--icon.gz-button--sm { min-width: 44px; min-height: 44px; }
      .gz-menu__item, .gz-tabs__trigger, .gz-toggle, .gz-dt__search .gz-input, .gz-dt__size-trigger.gz-select { min-height: 44px; }
      .gz-checkbox, .gz-radio { width: 24px; height: 24px; }
      .gz-switch { width: 44px; height: 28px; }
      .gz-switch__thumb { width: 22px; height: 22px; }
    }
  }
}
`;export{e as default};