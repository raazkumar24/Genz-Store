import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useVelocity,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
} from "motion/react";

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/**
 * Announcement ticker. Drifts slowly, speeds up and flips direction with scroll velocity.
 */
const Marquee = ({ items = [], baseVelocity = -2.2, tone = "dark" }) => {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const directionFactor = useRef(1);

  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionFactor.current = -1;
    else if (vf > 0) directionFactor.current = 1;
    moveBy += directionFactor.current * moveBy * vf;
    baseX.set(baseX.get() + moveBy);
  });

  const toneClass =
    tone === "volt"
      ? "bg-[var(--color-volt)] text-[var(--color-text)]"
      : "bg-[var(--color-text)] text-[var(--color-bg)]";

  return (
    <div className={`relative overflow-hidden whitespace-nowrap py-2.5 ${toneClass}`} aria-label={items.join(". ")}>
      <motion.div className="flex w-max" style={{ x }} aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="flex shrink-0 items-center">
            {items.map((item, i) => (
              <span key={`${n}-${i}`} className="flex items-center text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.04em]">
                {item}
                <span className="mx-6 inline-block h-1.5 w-1.5 bg-[var(--color-primary)]" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default Marquee;
