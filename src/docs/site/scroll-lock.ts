// Holds the page still while the phone drawer is open, and gives it back exactly as it was.
// The lock sets `overflow: hidden` on <html> (the scrolling element), so the page keeps its scroll position and a
// navigation made from the drawer can still scroll it to the top; a fixed <body> would jump back on unlock. The
// scrollbar's width, when there is one, is kept as padding so nothing shifts sideways. Locks are counted: the page
// is free again when the last one is released. Dependency-free (tests/site-nav.test.mjs drives it with a fake page).

export const SCROLL_LOCK_ATTR = "data-scroll-locked";

type StyleLike = { overflow: string; paddingRight: string };
export type ScrollLockDoc = {
  documentElement: { style: StyleLike; clientWidth: number; setAttribute(n: string, v: string): void; removeAttribute(n: string): void };
};
export type ScrollLockWin = { innerWidth: number };

const held = new WeakMap<object, { count: number; overflow: string; paddingRight: string }>();

/** Locks the page's scroll; returns the release (calling it twice releases once). */
export function lockScroll(doc: ScrollLockDoc, win: ScrollLockWin): () => void {
  const root = doc.documentElement;
  const state = held.get(root);
  if (state) state.count += 1;
  else {
    const gap = Math.max(0, win.innerWidth - root.clientWidth);
    held.set(root, { count: 1, overflow: root.style.overflow, paddingRight: root.style.paddingRight });
    root.style.overflow = "hidden";
    if (gap > 0) root.style.paddingRight = `${gap}px`;
    root.setAttribute(SCROLL_LOCK_ATTR, "");
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const s = held.get(root);
    if (!s) return;
    s.count -= 1;
    if (s.count > 0) return;
    held.delete(root);
    root.style.overflow = s.overflow;
    root.style.paddingRight = s.paddingRight;
    root.removeAttribute(SCROLL_LOCK_ATTR);
  };
}

/** Whether the page's scroll is held. */
export const isScrollLocked = (doc: ScrollLockDoc) => (held.get(doc.documentElement)?.count ?? 0) > 0;

/**
 * The scrollTop that brings a row into view inside a scrolling list, centred when it was out of view, unchanged when
 * it is already fully visible. Measured in the list's own coordinates (offsets from its top edge).
 */
export function scrollTopToReveal(list: { scrollTop: number; clientHeight: number; scrollHeight: number }, row: { top: number; height: number }): number {
  const visibleTop = list.scrollTop;
  const visibleBottom = list.scrollTop + list.clientHeight;
  if (row.top >= visibleTop && row.top + row.height <= visibleBottom) return list.scrollTop;
  const centred = row.top - (list.clientHeight - row.height) / 2;
  return Math.round(Math.min(Math.max(0, centred), Math.max(0, list.scrollHeight - list.clientHeight)));
}
