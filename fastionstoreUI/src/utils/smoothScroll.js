/**
 * Shared handle to the page-level Lenis instance, so any component can scroll
 * smoothly (or jump instantly) without fighting the momentum Lenis applies.
 */
let instance = null;

export const setLenis = (lenis) => {
  instance = lenis;
};

export const getLenis = () => instance;

/** Scroll the window to a pixel offset or element; falls back to native scrolling. */
export function smoothScrollTo(target, { immediate = false, duration = 1.2, offset = 0 } = {}) {
  if (instance) {
    instance.scrollTo(target, { immediate, duration, offset, force: true });
    return;
  }
  const top =
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + offset, behavior: immediate ? "instant" : "smooth" });
}
