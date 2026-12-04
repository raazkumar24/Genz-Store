import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";

const canUseBubble = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Desktop-only cursor that turns into a labelled bubble ("View", "Shop"...) over
 * any element with a `data-cursor` attribute, trailing the pointer on a spring.
 */
export default function CursorBubble() {
  const [enabled] = useState(canUseBubble);
  const [label, setLabel] = useState(null);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const springX = useSpring(x, { stiffness: 520, damping: 42, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 520, damping: 42, mass: 0.5 });

  useEffect(() => {
    if (!enabled) return undefined;
    const root = document.documentElement;
    root.classList.add("has-cursor-bubble");
    let last = null;

    const labelAt = (el) => el?.closest?.("[data-cursor]")?.getAttribute("data-cursor") || null;
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      last = { x: e.clientX, y: e.clientY };
      x.set(e.clientX);
      y.set(e.clientY);
      setLabel(labelAt(e.target));
    };
    // Content slides under a still cursor while scrolling, so re-check what is beneath it.
    const onScroll = () => {
      if (last) setLabel(labelAt(document.elementFromPoint(last.x, last.y)));
    };
    const hide = () => setLabel(null);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", hide);
    root.addEventListener("pointerleave", hide);
    return () => {
      root.classList.remove("has-cursor-bubble");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", hide);
      root.removeEventListener("pointerleave", hide);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[150]"
      style={{ x: springX, y: springY }}
    >
      <AnimatePresence>
        {label && (
          <motion.div
            key="bubble"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="-ml-11 -mt-11 grid size-22 place-items-center rounded-full bg-brand text-center font-outfit text-[11px] font-semibold uppercase leading-tight tracking-[0.14em] text-white shadow-[0_18px_40px_-14px_rgba(255,77,31,0.7)]"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
