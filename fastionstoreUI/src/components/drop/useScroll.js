import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** 0 → 1 (eased) as `p` moves from `a` to `b`. */
export const range = (p, a, b) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const sectionProgress = (el) => {
  const total = el.offsetHeight - window.innerHeight;
  return total > 0 ? clamp(-el.getBoundingClientRect().top / total) : 0;
};

/** Subscribes to scroll/resize, throttled to one callback per animation frame. */
function useFrameScroll(ref, onProgress) {
  const cb = useRef(onProgress);
  useLayoutEffect(() => {
    cb.current = onProgress;
  });
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (ref.current) cb.current(sectionProgress(ref.current));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref]);
}

/**
 * Drives a scroll animation without React renders: `apply(progress)` runs once
 * per frame and should write styles straight to DOM nodes.
 */
export function useScrollDriver(apply) {
  const ref = useRef(null);
  const last = useRef(-1);
  useFrameScroll(ref, (p) => {
    if (p === last.current) return;
    last.current = p;
    apply(p);
  });
  // Re-apply after renders so freshly mounted nodes get the current frame.
  const reapply = useCallback(() => apply(Math.max(0, last.current)), [apply]);
  return [ref, reapply];
}

/** Re-renders only when the derived value `select(progress)` changes. */
export function useScrollValue(select, initial) {
  const ref = useRef(null);
  const [value, setValue] = useState(initial);
  useFrameScroll(ref, (p) => setValue(select(p)));
  return [ref, value];
}

/** Becomes true once the element enters the viewport. */
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen];
}

export function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}
