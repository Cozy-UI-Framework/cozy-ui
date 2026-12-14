import { useSyncExternalStore } from "react";

// A rotated phone can be wider than the usual 768px breakpoint.
const query = "(pointer: coarse) and (max-width: 1024px) and (max-height: 540px) and (orientation: landscape)";
function subscribe(change: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}
export function useLandscapePhone() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
