import * as React from "react";
import { resolveMaterial, type HomeMaterial } from "../pages/home/materials-data";

/** A small static chip drawn in each material. Pure SVG, only theme variables, so it follows the palette. */
export function MaterialGlyph({ attr, size = 22 }: { attr: HomeMaterial["attr"]; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden focusable="false">
      {attr === "plastic" && (
        <>
          <rect x="3.5" y="9" width="17" height="11" rx="4.5" fill="var(--gz-primary-wall)" stroke="var(--gz-outline)" strokeWidth="2" />
          <rect x="3.5" y="5.5" width="17" height="11" rx="4.5" fill="var(--gz-primary)" stroke="var(--gz-outline)" strokeWidth="2" />
          <path d="M7.5 9c.5-1 1.4-1.4 2.6-1.4H13" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".55" />
        </>
      )}
      {attr === "glass" && (
        <>
          <rect x="3" y="6" width="18" height="12" rx="6" fill="color-mix(in srgb, var(--gz-info) 38%, transparent)" stroke="var(--gz-outline)" strokeWidth="2" />
          <path d="M7.5 10c.6-1.3 1.7-1.9 3.2-1.9H14" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <circle cx="17" cy="14.5" r="1.1" fill="#fff" opacity=".8" />
        </>
      )}
      {attr === "business" && (
        <g stroke="var(--gz-text)" strokeWidth="1.6">
          <rect x="3" y="4" width="18" height="16" rx="2" fill="var(--gz-surface)" />
          <path d="M3 9h18M9 9v11M12 13h6m-6 3h4" />
        </g>
      )}
      {attr === "paper" && (
        <>
          <path d="M5 4.5h10l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 19V6A1.5 1.5 0 0 1 5.5 4.5Z" fill="var(--gz-surface)" stroke="var(--gz-outline)" strokeWidth="2" strokeLinejoin="round" />
          <path d="M15 4.5v4h4" fill="var(--gz-surface-sunken)" stroke="var(--gz-outline)" strokeWidth="2" strokeLinejoin="round" />
          <path d="M7.5 13c1.2-1 2.2 1 3.4 0s2.2 1 3.4 0M7.5 16.5h5" fill="none" stroke="var(--gz-outline)" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** The header's material button; its icon is the current material. Also the placeholder shown until the menu chunk loads. */
export const MaterialButton = React.forwardRef<HTMLButtonElement, { material: string } & React.ComponentProps<"button">>(
  function MaterialButton({ material, ...props }, ref) {
    const current = resolveMaterial(material);
    return (
      <button ref={ref} type="button" className="site-icon-btn" aria-label={`Material: ${current.name}`} title="Material" {...props}>
        <MaterialGlyph attr={current.attr} />
      </button>
    );
  },
);
