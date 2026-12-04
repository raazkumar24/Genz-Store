import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { isNewArrival, onImageError } from "../../utils/product";
import { coverImage, displayName, primaryCategory, productKey, toneForProduct } from "./adapt";
import ProductView, { RoundButton } from "./ProductView";

/** Full-screen, colour-washed product view (rendered in a portal above route transitions). */
const EASE = [0.2, 0.8, 0.2, 1];

// dir: 1 = next (new piece comes in from the right), -1 = previous, 0 = first open.
const swap = {
  enter: (dir) => (dir ? { opacity: 0, x: dir * 72 } : { opacity: 0, y: 24 }),
  center: { opacity: 1, x: 0, y: 0, transition: { duration: 0.42, ease: EASE } },
  exit: (dir) => ({ opacity: 0, x: dir * -48, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }),
};

export default function QuickView({ products, index, onIndex, onClose }) {
  if (index == null || !products[index]) return null;
  return createPortal(
    <Body products={products} index={index} onIndex={onIndex} onClose={onClose} />,
    document.body,
  );
}

function Body({ products, index, onIndex, onClose }) {
  const product = products[index];
  const tone = toneForProduct(product);
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const [dir, setDir] = useState(0);
  const jump = (i, d) => {
    if (i === index) return;
    setDir(d);
    onIndex(i);
  };
  const go = (delta) => jump((index + delta + products.length) % products.length, delta);

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Similar pieces open right here in the overlay instead of on a new page.
  const select = (p) => {
    const i = products.findIndex((x) => productKey(x) === productKey(p));
    if (i >= 0) jump(i, 1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayName(product)}
      ref={dialogRef}
      className="fixed inset-0 z-[100] animate-fade overflow-y-auto overscroll-contain font-outfit text-ink transition-colors duration-500"
      style={{ backgroundColor: tone.tint }}
    >
      {/* Stays put while the pieces slide, so repeated clicks land on the same spot */}
      <div className="fixed left-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-2 md:flex lg:left-8">
        <RoundButton label="Previous piece" onClick={() => go(-1)}>
          <ChevronLeft size={18} />
        </RoundButton>
        <RoundButton label="Next piece" onClick={() => go(1)}>
          <ChevronRight size={18} />
        </RoundButton>
      </div>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-ink text-white transition-transform hover:scale-110 md:right-6 md:top-6"
      >
        <X size={18} />
      </button>

      <div className="flex min-h-full flex-col justify-center px-5 pb-8 pt-16 md:pl-20 md:pr-12 lg:px-24">
        <MotionConfig reducedMotion="user">
          {/* Scroll resets between the old piece leaving and the new one arriving, while nothing is on screen */}
          <AnimatePresence
            mode="wait"
            custom={dir}
            onExitComplete={() => dialogRef.current?.scrollTo({ top: 0 })}
          >
            <motion.div key={productKey(product)} custom={dir} variants={swap} initial="enter" animate="center" exit="exit">
              <ProductView
                product={product}
                products={products}
                onSelect={select}
                animateIn={false}
                eyebrow={
                  <>
                    <span className="font-semibold tabular-nums text-ink">{String(index + 1).padStart(2, "0")}</span> /{" "}
                    {String(products.length).padStart(2, "0")} · {primaryCategory(product)}
                    {isNewArrival(product) ? " · New this week" : ""}
                  </>
                }
              />
            </motion.div>
          </AnimatePresence>
        </MotionConfig>

        {/* Every piece in the drop: tap to flip through without leaving */}
        <div className="mx-auto mt-12 flex max-w-6xl flex-wrap justify-center gap-2 md:mt-16">
          {products.map((p, i) => (
            <button
              key={productKey(p)}
              type="button"
              onClick={() => jump(i, Math.sign(i - index))}
              aria-label={displayName(p)}
              aria-current={i === index}
              className={`h-12 w-9 overflow-hidden rounded-lg transition-[transform,opacity] md:h-14 md:w-11 ${
                i === index ? "-translate-y-1 ring-2 ring-ink" : "opacity-60 hover:opacity-100"
              }`}
              style={{ backgroundColor: toneForProduct(p).backdrop }}
            >
              <img src={coverImage(p, 120)} alt="" loading="lazy" decoding="async" onError={onImageError} className="size-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
