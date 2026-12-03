import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import OffDaysHero from "./OffDaysHero";
import { coverImage } from "./adapt";

const LETTERS = [
  { char: "G", bg: "#ee8a74", fallback: "/models/model1.png" },
  { char: "E", bg: "#6fb5e3", fallback: "/models/model3.png" },
  { char: "N", bg: "#b69bd6", fallback: "/models/model2.png" },
  { char: "Z", bg: "#e3a52f", fallback: "/collections/oversized_tees.png" },
];

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/**
 * Full-bleed GENZ letter-stencil hero that zooms through the letters on scroll
 * and triggers the "Made for Off days" entrance animations as the letters fly past.
 */
export default function LetterZoomHero({ products = [], config, onOpen }) {
  const uid = useId().replace(/:/g, "");
  const wrapperRef = useRef(null);
  const lettersRef = useRef(null);
  const glowRef = useRef(null);
  const copyRef = useRef(null);
  const overlayRef = useRef(null);

  const [revealed, setRevealed] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const revealedStateRef = useRef(false);

  useEffect(() => {
    let frame = 0;

    const applyProgress = () => {
      frame = 0;
      const el = wrapperRef.current;
      if (!el) return;

      const stickyOffset = window.innerWidth >= 640 ? 64 : 56;
      const stickyH = Math.max(1, window.innerHeight - stickyOffset);
      const total = Math.max(1, el.offsetHeight - stickyH);
      const scrolled = Math.max(0, stickyOffset - el.getBoundingClientRect().top);
      const p = clamp(scrolled / total);

      // Trigger OffDaysHero mount + entrance animations right as letters zoom open
      if (p >= 0.52 && !revealedStateRef.current) {
        revealedStateRef.current = true;
        setRevealed(true);
        setRevealKey((k) => k + 1);
      } else if (p < 0.18 && revealedStateRef.current) {
        revealedStateRef.current = false;
        setRevealed(false);
      }

      // Smooth accelerating zoom through the center gap of GENZ
      const zoomEase = Math.pow(p, 1.75);
      const letterScale = 1 + zoomEase * 30;
      const letterOpacity = p < 0.62 ? 1 : clamp(1 - (p - 0.62) / 0.22);
      const glowOpacity = clamp(1 - p / 0.45) * 0.55;
      const copyOpacity = clamp(1 - p / 0.22);
      const copyShift = p * 32;

      if (lettersRef.current) {
        lettersRef.current.style.transform = `translate3d(0, 0, 0) scale(${letterScale.toFixed(3)})`;
        lettersRef.current.style.opacity = letterOpacity.toFixed(3);
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = glowOpacity.toFixed(3);
      }
      if (copyRef.current) {
        copyRef.current.style.opacity = copyOpacity.toFixed(3);
        copyRef.current.style.transform = `translate3d(0, ${copyShift.toFixed(1)}px, 0)`;
      }
      if (overlayRef.current) {
        overlayRef.current.style.pointerEvents = p > 0.52 ? "none" : "auto";
        overlayRef.current.style.visibility = letterOpacity <= 0.01 ? "hidden" : "visible";
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(applyProgress);
    };

    applyProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const scrollThrough = () => {
    const el = wrapperRef.current;
    if (!el) return;
    const stickyOffset = window.innerWidth >= 640 ? 64 : 56;
    const stickyH = Math.max(1, window.innerHeight - stickyOffset);
    const targetTop =
      window.scrollY + el.getBoundingClientRect().top + (el.offsetHeight - stickyH) - stickyOffset;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  };

  return (
    <section ref={wrapperRef} aria-label="GENZ Store Hero" className="relative h-[205svh] w-full font-outfit">
      <div className="sticky top-14 h-[calc(100svh-3.5rem)] w-full overflow-hidden bg-canvas sm:top-16 sm:h-[calc(100svh-4rem)]">
        {/* Layer 1: Revealed "Made for Off days" hero — mounts on zoom-through so all deal/reveal animations play live */}
        {revealed && (
          <div key={revealKey} className="absolute inset-0 z-10">
            <OffDaysHero products={products} config={config} onOpen={onOpen} embedded />
          </div>
        )}

        {/* Layer 2: Transparent overlay with GENZ stencil-masked letters zooming past */}
        <div
          ref={overlayRef}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pb-8 pt-2 sm:px-8"
        >
          {/* Soft lilac ambient glow */}
          <span
            ref={glowRef}
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[44%] h-[58vmin] w-[78vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(190,170,226,0.65) 0%, rgba(207,227,255,0.28) 50%, transparent 75%)",
            }}
          />

          {/* Zooming GENZ letterforms */}
          <div
            ref={lettersRef}
            className="relative grid w-full max-w-[360px] grid-cols-4 items-center gap-2 will-change-transform sm:max-w-[620px] sm:gap-3.5 md:max-w-[780px] md:gap-5"
            style={{ transformOrigin: "50% 48%" }}
          >
            {LETTERS.map((item, idx) => {
              const maskId = `${uid}-letter-${item.char}`;
              const productImg = products[idx] ? coverImage(products[idx], 700) : null;
              const imgSrc = item.fallback || productImg;

              return (
                <div key={item.char} className="relative aspect-[2/3] w-full select-none">
                  <svg
                    viewBox="0 0 160 240"
                    className="size-full overflow-visible"
                    role="img"
                    aria-label={item.char}
                  >
                    <defs>
                      <mask id={maskId}>
                        <rect width="160" height="240" fill="black" />
                        <text
                          x="80"
                          y="224"
                          textAnchor="middle"
                          fill="white"
                          fontFamily="'Anton', 'Impact', 'Outfit', sans-serif"
                          fontWeight="900"
                          fontSize="290"
                        >
                          {item.char}
                        </text>
                      </mask>
                    </defs>
                    <g mask={`url(#${maskId})`}>
                      <rect width="160" height="240" fill={item.bg} />
                      {imgSrc && (
                        <image
                          href={imgSrc}
                          x="0"
                          y="0"
                          width="160"
                          height="240"
                          preserveAspectRatio="xMidYMin slice"
                        />
                      )}
                    </g>
                  </svg>
                </div>
              );
            })}
          </div>

          {/* Caption + scroll button */}
          <div
            ref={copyRef}
            className="pointer-events-auto relative mt-7 flex flex-col items-center text-center will-change-transform sm:mt-9"
          >
            <p className="max-w-[340px] text-[13px] leading-relaxed text-ink/75 sm:max-w-md sm:text-[15px]">
              Heavyweight basics, loud graphics and small-batch drops. Built for the off days.
            </p>
            <button
              type="button"
              onClick={scrollThrough}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/75 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink backdrop-blur-sm transition hover:border-ink hover:bg-ink hover:text-white sm:px-6 sm:py-3 sm:text-[11px]"
            >
              Scroll through the letters <ArrowDown size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
