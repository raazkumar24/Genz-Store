import { useEffect } from "react";
import { resolveImage } from "../utils/product";
import { optimiseImage } from "./drop/adapt";

const SIZE = 64;

/** Wobble the bag icon so the new count gets noticed. */
const bump = (bag) =>
  bag.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.28) rotate(-10deg)" },
      { transform: "scale(0.94) rotate(5deg)" },
      { transform: "scale(1)" },
    ],
    { duration: 520, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
  );

/**
 * When something is added to the bag, its photo arcs from where you tapped
 * into the navbar bag icon, which then wobbles.
 */
export default function FlyToBag() {
  useEffect(() => {
    let lastPress = null;
    const onPress = (e) => {
      lastPress = { x: e.clientX, y: e.clientY, t: performance.now() };
    };

    const onAdd = (e) => {
      const bag = document.querySelector("[data-bag-target]");
      if (!bag) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fresh = lastPress && performance.now() - lastPress.t < 1500;
      if (reduce || !fresh) {
        bump(bag);
        return;
      }

      // The navbar may be sliding back in; aim where the bag will rest, not where it is now.
      const header = bag.closest("header");
      const shift = header ? Math.max(0, -header.getBoundingClientRect().top) : 0;
      const target = bag.getBoundingClientRect();
      const dx = target.left + target.width / 2 - lastPress.x;
      const dy = target.top + shift + target.height / 2 - lastPress.y;

      // Outer layer travels sideways at a steady pace, inner layer rises then drops: together an arc.
      const outer = document.createElement("div");
      outer.setAttribute("aria-hidden", "true");
      Object.assign(outer.style, {
        position: "fixed",
        left: `${lastPress.x - SIZE / 2}px`,
        top: `${lastPress.y - SIZE / 2}px`,
        width: `${SIZE}px`,
        height: `${SIZE}px`,
        zIndex: "200",
        pointerEvents: "none",
      });
      const inner = document.createElement("div");
      Object.assign(inner.style, {
        width: "100%",
        height: "100%",
        borderRadius: "9999px",
        overflow: "hidden",
        background: "var(--color-brand)",
        boxShadow: "0 18px 40px -12px rgba(0,0,0,0.45), 0 0 0 3px #fff",
      });
      const src = optimiseImage(resolveImage(e.detail?.image), 160);
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        Object.assign(img.style, { width: "100%", height: "100%", objectFit: "cover" });
        inner.appendChild(img);
      }
      outer.appendChild(inner);
      document.body.appendChild(outer);

      const duration = 780;
      outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], {
        duration,
        easing: "cubic-bezier(0.3, 0, 0.7, 1)",
        fill: "forwards",
      });
      const flight = inner.animate(
        [
          { transform: "translateY(0) scale(0.6)", opacity: 0 },
          { transform: "translateY(0) scale(1)", opacity: 1, offset: 0.12 },
          { transform: `translateY(${dy}px) scale(0.28)`, opacity: 0.85 },
        ],
        { duration, easing: "cubic-bezier(0.55, -0.45, 0.85, 0.6)", fill: "forwards" },
      );
      // onfinish never fires if the tab is hidden mid-flight, so a timer guarantees cleanup.
      let landed = false;
      const land = () => {
        if (landed) return;
        landed = true;
        outer.remove();
        bump(bag);
      };
      flight.onfinish = land;
      setTimeout(land, duration + 150);
    };

    window.addEventListener("pointerdown", onPress, { capture: true, passive: true });
    window.addEventListener("genz:cart-add", onAdd);
    return () => {
      window.removeEventListener("pointerdown", onPress, { capture: true });
      window.removeEventListener("genz:cart-add", onAdd);
    };
  }, []);

  return null;
}
