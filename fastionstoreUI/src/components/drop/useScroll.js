import { useEffect, useLayoutEffect, useRef, useState } from "react";

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Progress (0–1) through a tall section that contains a sticky child. */
const sectionProgress = (el) => {
  const total = el.offsetHeight - window.innerHeight;
  return total > 0 ? clamp(-el.getBoundingClientRect().top / total) : 0;
};

/**
 * Re-renders only when `select(progress)` changes; scroll is sampled once per frame.
 * Returns a ref for the tall section and the derived value.
 */
export function useScrollValue(select, initial) {
  const ref = useRef(null);
  const [value, setValue] = useState(initial);
  const selectRef = useRef(select);
  useLayoutEffect(() => {
    selectRef.current = select;
  });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (ref.current) setValue(selectRef.current(sectionProgress(ref.current)));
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
  }, []);

  return [ref, value];
}

export function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setSize(read()));
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return size;
}
