import { useEffect } from "react";
import Lenis from "lenis";
import { setLenis } from "../utils/smoothScroll";

// Expo-out: a quick start that glides to a soft stop.
const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Momentum scrolling for the storefront. It drives native window scroll, so the
 * existing scroll-linked heroes (letter zoom, moods) keep working unchanged.
 */
export default function SmoothScroll({ enabled = true }) {
  useEffect(() => {
    if (!enabled) return undefined;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      wheelMultiplier: 0.95,
      anchors: { duration: 1.4, easing: easeOutExpo },
      // Drawers, modals and carousels with their own scroll keep it.
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    setLenis(lenis);

    // Modals lock scroll by setting overflow on <html> or <body>; pause the glide with them.
    const root = document.documentElement;
    const syncLock = () => {
      const locked = root.style.overflow === "hidden" || document.body.style.overflow === "hidden";
      if (locked) lenis.stop();
      else lenis.start();
    };
    const observer = new MutationObserver(syncLock);
    observer.observe(root, { attributes: true, attributeFilter: ["style"] });
    observer.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    syncLock();

    return () => {
      observer.disconnect();
      lenis.destroy();
      setLenis(null);
    };
  }, [enabled]);

  return null;
}
