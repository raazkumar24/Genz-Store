import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import OffDaysHero from "./OffDaysHero";
import { coverImage, optimiseImage } from "./adapt";
import { DEFAULT_LETTER_HERO, formatHeroImageUrl } from "../../services/heroShowcaseService";
import { smoothScrollTo } from "../../utils/smoothScroll";

const TILTS = ["-6deg", "5deg", "-4deg", "6deg", "-5deg", "4deg"];

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/**
 * Full-bleed GENZ letter-stencil hero that zooms through the letters on scroll
 * and triggers the "Made for Off days" entrance animations as the letters fly past.
 */
export default function LetterZoomHero({ products = [], config, letterConfig, onOpen }) {
  const heroCfg = { ...DEFAULT_LETTER_HERO, ...(letterConfig || {}) };
  const letters =
    Array.isArray(heroCfg.letters) && heroCfg.letters.length > 0
      ? heroCfg.letters
      : DEFAULT_LETTER_HERO.letters;
  const description = heroCfg.description ?? DEFAULT_LETTER_HERO.description;
  const buttonText = heroCfg.buttonText || DEFAULT_LETTER_HERO.buttonText;
  const uid = useId().replace(/:/g, "");
  const wrapperRef = useRef(null);
  const lettersRef = useRef(null);
  const glowRef = useRef(null);
  const copyRef = useRef(null);
  const overlayRef = useRef(null);

  // The "Off days" layer is mounted up front (paused + hidden) so its fan and
  // images are ready. Phases: "idle" (never shown) -> "in" (entrance plays as
  // the letters open) <-> "out" (the same entrance runs backwards as you scroll
  // back and the letters close again). Only a class flips; nothing remounts.
  const [phase, setPhase] = useState("idle");
  const phaseRef = useRef("idle");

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

      // Enter right as the letters zoom open; leave at the same point on the way
      // back (small gap so it doesn't flicker while hovering on the threshold).
      if (p >= 0.52 && phaseRef.current !== "in") {
        phaseRef.current = "in";
        setPhase("in");
      } else if (p < 0.48 && phaseRef.current === "in") {
        phaseRef.current = "out";
        setPhase("out");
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
        // Only pointer events toggle here. Hiding the layer (visibility) would drop its
        // raster, and re-showing it at ~20x zoom on the way back up forced a huge
        // repaint of the masked letters: that was the back-scroll jank.
        overlayRef.current.style.pointerEvents = p > 0.52 ? "none" : "auto";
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
    // A slower, eased glide so the zoom through the letters is actually visible.
    smoothScrollTo(Math.max(0, targetTop), { duration: 2.2 });
  };

  return (
    <section ref={wrapperRef} data-keep-nav aria-label="GENZ Store Hero" className="relative h-[205svh] w-full font-outfit">
      <div className="sticky top-14 h-[calc(100svh-3.5rem)] w-full overflow-hidden bg-canvas sm:top-16 sm:h-[calc(100svh-4rem)]">
        {/* Layer 1: "Made for Off days" hero — plays in on zoom-through, plays back out on the way up */}
        <div
          aria-hidden={phase !== "in"}
          inert={phase !== "in"}
          className={`absolute inset-0 z-10 ${
            phase === "idle" ? "hero-paused invisible" : phase === "out" ? "hero-out" : ""
          }`}
        >
          <OffDaysHero products={products} config={config} onOpen={onOpen} embedded />
        </div>

        {/* Layer 2: Transparent overlay with GENZ stencil-masked letters zooming past */}
        <div
          ref={overlayRef}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pb-8 pt-2 sm:px-8"
        >
          {/* Soft lilac ambient glow */}
          <span
            ref={glowRef}
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[44%] h-[58vmin] w-[78vmin] -translate-x-1/2 -translate-y-1/2 will-change-[opacity]"
          >
            <span
              className="block size-full animate-fade rounded-full blur-3xl"
              style={{
                animationDuration: "900ms",
                background:
                  "radial-gradient(circle, rgba(190,170,226,0.65) 0%, rgba(207,227,255,0.28) 50%, transparent 75%)",
              }}
            />
          </span>

          {/* Zooming GENZ letterforms */}
          <div
            ref={lettersRef}
            className="relative grid w-full max-w-[360px] items-center gap-2 will-change-[transform,opacity] sm:max-w-[620px] sm:gap-3.5 md:max-w-[780px] md:gap-5"
            style={{
              transformOrigin: "50% 48%",
              gridTemplateColumns: `repeat(${letters.length}, minmax(0, 1fr))`,
            }}
          >
            {letters.map((item, idx) => {
              const char = String(item?.char || "G").slice(0, 1).toUpperCase();
              const maskId = `${uid}-letter-${idx}`;
              const rawImg = item?.image || item?.fallback;
              const imgSrc = rawImg
                ? optimiseImage(formatHeroImageUrl(rawImg), 800)
                : products[idx]
                  ? coverImage(products[idx], 700)
                  : null;

              return (
                <div
                  key={`${idx}-${char}`}
                  className="relative aspect-[2/3] w-full select-none animate-letter-in"
                  style={{
                    "--lr": TILTS[idx % TILTS.length],
                    animationDelay: `${70 + idx * 90}ms`,
                  }}
                >
                  <svg
                    viewBox="0 0 160 240"
                    className="size-full overflow-visible"
                    role="img"
                    aria-label={char}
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
                          {char}
                        </text>
                      </mask>
                    </defs>
                    <g mask={`url(#${maskId})`}>
                      <rect width="160" height="240" fill={item?.bg || "#ee8a74"} />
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
            className="pointer-events-auto relative mt-7 flex flex-col items-center text-center will-change-[transform,opacity] sm:mt-9"
          >
            {description && (
              <p
                className="max-w-[340px] animate-rise text-[13px] leading-relaxed text-ink/75 sm:max-w-md sm:text-[15px]"
                style={{ animationDelay: "440ms" }}
              >
                {description}
              </p>
            )}
            <button
              type="button"
              onClick={scrollThrough}
              style={{ animationDelay: "560ms" }}
              className="mt-5 inline-flex animate-rise items-center gap-2 rounded-full border border-ink/15 bg-white/75 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink backdrop-blur-sm transition hover:border-ink hover:bg-ink hover:text-white sm:px-6 sm:py-3 sm:text-[11px]"
            >
              {buttonText} <ArrowDown size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
