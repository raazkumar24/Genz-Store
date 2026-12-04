import React, { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { coverImage } from "./adapt";

const WORDS = ["No seasons", "Cut boxy", "Small runs only", "Made in India"];
// Idle drift in % of the track per second (one copy = 50%, so ~32s per loop).
const BASE_SPEED = 1.6;

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/** Loops forever, but scroll speed pushes it faster, scrolling up reverses it, and fast flicks skew the type. */
export default function Marquee({ products }) {
  const images = products.map((p) => coverImage(p, 240));
  const row = [...WORDS, ...WORDS];
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { margin: "200px 0px" });
  const reduceMotion = useReducedMotion();

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const skewX = useTransform(smoothVelocity, [-2500, 0, 2500], [6, 0, -6]);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (!inView || reduceMotion) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    const step = direction.current * BASE_SPEED * (delta / 1000);
    baseX.set(baseX.get() - (step + step * Math.abs(b)));
  });

  return (
    <section ref={sectionRef} className="overflow-hidden py-10 font-outfit md:py-16" aria-label={WORDS.join(". ")}>
      <motion.div className="flex w-max will-change-transform" style={{ x, skewX }} aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {row.map((text, i) => (
              <span
                key={i}
                className="flex items-center whitespace-nowrap text-[14vw] font-bold uppercase leading-none tracking-[-0.03em] md:text-[7.5vw]"
              >
                <span className="px-[0.25em]">{text}</span>
                <span className="inline-block h-[0.62em] w-[1.15em] overflow-hidden rounded-full bg-ink/10">
                  {images.length > 0 && (
                    <img src={images[i % images.length]} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                  )}
                </span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
