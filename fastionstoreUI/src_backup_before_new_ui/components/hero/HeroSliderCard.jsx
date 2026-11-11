import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";

const EASE = [0.16, 1, 0.3, 1];
const SLIDE_MS = 7000;

// Colour field per slide (admin can override with slide.bgColor).
const FIELDS = ["#C9B4EA", "#D4FF3F", "#F3B9A6", "#9FD3EE"];

// Long admin titles shrink instead of pushing the layout around.
const getTitleSize = (title = "") => {
  const len = title.length;
  if (len > 40) return "text-[44px] sm:text-[64px] lg:text-[84px] xl:text-[96px]";
  if (len > 26) return "text-[52px] sm:text-[76px] lg:text-[100px] xl:text-[116px]";
  return "text-[60px] sm:text-[88px] lg:text-[120px] xl:text-[140px]";
};

const SplitWords = ({ text, delay = 0 }) => {
  const words = String(text || "").split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            exit={{ y: "-105%", transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] } }}
            transition={{ duration: 0.8, ease: EASE, delay: delay + i * 0.06 }}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </>
  );
};

export const HeroSliderCard = ({ slides = [], current = 0, onSelectSlide, onNextSlide }) => {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);

  const slide = slides[current % slides.length] || slides[0];
  if (!slide) return null;

  const field = slide.bgColor || FIELDS[current % FIELDS.length];

  return (
    <motion.section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      animate={{ backgroundColor: field }}
      transition={{ duration: 0.9, ease: EASE }}
      className="relative w-full overflow-hidden border-b border-[var(--color-text)]"
      aria-roledescription="carousel"
    >
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10 flex flex-col h-[760px] sm:h-[820px] lg:h-[min(780px,calc(100svh-110px))] lg:min-h-[620px]">
        {/* Meta row */}
        <div className="flex items-center justify-between pt-5 sm:pt-7 font-mono text-[11px] sm:text-[12px] text-[var(--color-text)]">
          <AnimatePresence mode="wait">
            <motion.span
              key={`meta-${current}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {slide.badge}
              {slide.tag ? <span className="text-[var(--color-text)]/50"> / {slide.tag}</span> : null}
            </motion.span>
          </AnimatePresence>
          <span className="tabular-nums">
            {String(current + 1).padStart(2, "0")} — {String(slides.length).padStart(2, "0")}
          </span>
        </div>

        {/* Stage */}
        <div className="relative flex-1 min-h-0 grid lg:grid-cols-12 gap-4 lg:gap-6">
          <motion.div style={{ y: reduce ? 0 : copyY }} className="relative z-10 lg:col-span-7 flex flex-col justify-start lg:justify-center pt-6 lg:pt-0">
            <AnimatePresence mode="wait">
              <motion.div key={`copy-${current}`} className="flex flex-col">
                <h1 className={`font-poster ${getTitleSize(slide.title)} text-[var(--color-text)] [text-wrap:balance]`}>
                  <SplitWords text={slide.title} />
                </h1>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.35 }}
                  className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8"
                >
                  <p className="max-w-[34ch] text-[14px] sm:text-[15px] leading-relaxed text-[var(--color-text)]/80">
                    {slide.specHeadline ? <strong className="font-semibold text-[var(--color-text)]">{slide.specHeadline}. </strong> : null}
                    {slide.specDetail}
                  </p>
                  <div className="flex items-center gap-5 shrink-0">
                    <Link
                      to={slide.primaryLink || "/new-arrivals"}
                      className="group inline-flex items-center gap-3 h-12 pl-5 pr-4 bg-[var(--color-text)] text-white text-[14px] font-semibold hover:bg-[var(--color-primary)] transition-colors"
                    >
                      {slide.primaryCta || "Shop the drop"}
                      <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    <Link to="/sale" className="link-underline text-[14px] font-semibold py-1">
                      Sale
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Cutout */}
          <motion.div
            style={{ y: reduce ? 0 : imageY }}
            className="absolute lg:relative inset-x-0 bottom-0 lg:inset-auto h-[46%] sm:h-[50%] lg:h-auto lg:col-span-5 pointer-events-none"
          >
            <AnimatePresence mode="popLayout">
              <motion.img
                key={`img-${current}-${slide.image}`}
                src={formatHeroImageUrl(slide.image)}
                alt={slide.title}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40, transition: { duration: 0.35 } }}
                transition={{ duration: 0.9, ease: EASE }}
                className="absolute inset-0 h-full w-full object-contain object-bottom select-none"
              />
            </AnimatePresence>

            {slide.accentBadge && (
              <motion.div
                key={`tag-${current}`}
                initial={{ opacity: 0, rotate: 0, scale: 0.8 }}
                animate={{ opacity: 1, rotate: -6, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.6 }}
                className="absolute left-0 bottom-[12%] lg:left-auto lg:bottom-auto lg:right-0 lg:top-[14%] bg-[var(--color-bg)] border border-[var(--color-text)] shadow-print px-3 py-2"
              >
                <span className="block font-mono text-[10px] text-[var(--color-text-muted)]">Spec</span>
                <span className="block text-[13px] font-bold">{slide.accentBadge}</span>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Slide tabs: progress bar drives autoplay */}
        <div className="relative z-10 grid gap-3 pb-5 sm:pb-6 pt-3" style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}>
          {slides.map((s, idx) => {
            const active = idx === current;
            return (
              <button
                key={s.id || idx}
                type="button"
                onClick={() => onSelectSlide(idx)}
                className="group text-left"
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                aria-current={active}
              >
                <span className="relative block h-[3px] bg-[var(--color-text)]/20 overflow-hidden">
                  {active && !reduce && (
                    <span
                      key={`bar-${current}`}
                      className="absolute inset-0 origin-left bg-[var(--color-text)]"
                      style={{
                        animation: `slide-progress ${SLIDE_MS}ms linear forwards`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={onNextSlide}
                    />
                  )}
                  {active && reduce && <span className="absolute inset-0 bg-[var(--color-text)]" />}
                </span>
                <span className={`mt-2 hidden sm:flex gap-2 text-[12px] transition-colors ${active ? "text-[var(--color-text)]" : "text-[var(--color-text)]/50 group-hover:text-[var(--color-text)]"}`}>
                  <span className="font-mono">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="truncate font-medium">{s.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
};

export default HeroSliderCard;
