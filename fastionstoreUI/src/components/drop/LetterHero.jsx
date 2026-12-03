import React, { useCallback, useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { getPricing, isNewArrival } from "../../utils/product";
import { coverImage, displayName, productKey, toneFor } from "./adapt";
import { clamp, lerp, range, useScrollDriver, useViewport } from "./useScroll";

const WORDS = ["GENZ", "STORE"];
const LOCAL_FALLBACKS = ["/models/model1.png", "/models/model3.png", "/models/model2.png", "/models/model4.png"];
const TYPED = "Made for";

/**
 * Scroll-driven hero, after the Field Day reference: the photo-filled wordmark
 * zooms into the counter of the "O", the product cards are revealed through it,
 * then fan out under the "Made for OFF DAYS" headline.
 *
 * Animation runs outside React: one rAF per scroll writes transforms/opacity
 * straight to the nodes below, so scrolling never re-renders this tree.
 */
export default function LetterHero({ products, onOpen }) {
  const { w, h } = useViewport();
  const mobile = w < 768;

  const titleRef = useRef(null);
  const oRef = useRef(null);
  const hintRef = useRef(null);
  const cardsRef = useRef(null);
  const headRef = useRef(null);
  const offRef = useRef(null);
  const footerRef = useRef(null);
  const ctaRef = useRef(null);
  const charRefs = useRef([]);
  const cardRefs = useRef([]);
  const chipRefs = useRef([]);
  const stickerRefs = useRef([]);
  const anchor = useRef(null);

  const fan = products.slice(0, 6);
  const n = fan.length;
  const pool = products.length ? products.map((pr) => coverImage(pr, 900)) : LOCAL_FALLBACKS;
  const maxDiscount = Math.max(0, ...products.map((pr) => getPricing(pr).discount));
  const newCount = products.filter(isNewArrival).length;
  const cardW = mobile ? Math.min((w - 56) / 3, h * 0.17) : Math.min(190, w * 0.125, h * 0.22);
  const cardH = cardW * 1.3;

  // Card start (tight straight row) and end (fan / grid) positions.
  const layout = fan.map((_, i) => {
    const c = i - (n - 1) / 2;
    if (mobile) {
      const cols = Math.min(3, n);
      const rows = Math.ceil(n / cols);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const fx = (col - (cols - 1) / 2) * (cardW + 10);
      const fy = (row - (rows - 1) / 2) * (cardH + 12);
      return { fx, fy, fr: (col - (cols - 1) / 2) * 2.5, cx: fx * 0.55, cy: fy * 0.55 - h * 0.06, z: 10 - Math.round(Math.abs(c) * 2) };
    }
    return { fx: c * cardW * 0.97, fy: c * c * 7, fr: c * 5, cx: c * cardW * 0.55, cy: -h * 0.08, z: 10 - Math.round(Math.abs(c) * 2) };
  });
  const layoutRef = useRef(layout);

  const apply = useCallback((p) => {
    const title = titleRef.current;
    if (!title) return;

    // Wordmark: push into the "O" while sliding it to the centre.
    const zoomT = clamp((p - 0.05) / 0.33);
    const scale = Math.pow(46, zoomT * zoomT * (1.6 - 0.6 * zoomT));
    const centre = range(p, 0.04, 0.24);
    const alpha = 1 - range(p, 0.27, 0.38);
    const a = anchor.current;
    const dx = a ? (a.cx - a.x) * centre : 0;
    const dy = a ? (a.cy - a.y) * centre : 0;
    const zooming = p > 0.03 && alpha > 0;
    title.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
    title.style.opacity = alpha;
    title.style.visibility = alpha <= 0 ? "hidden" : "visible";
    // A promoted layer zooms smoothly; drop it (and the shadow) when idle for crisp text.
    title.style.willChange = zooming ? "transform, opacity" : "auto";
    title.dataset.zooming = zooming ? "true" : "false";

    if (hintRef.current) hintRef.current.style.opacity = 1 - range(p, 0, 0.05);

    // Cards
    const fanT = range(p, 0.36, 0.54);
    const ready = fanT > 0.95;
    if (cardsRef.current) cardsRef.current.style.opacity = range(p, 0.14, 0.24);
    layoutRef.current.forEach((l, i) => {
      const el = cardRefs.current[i];
      if (!el) return;
      el.style.transform = `translate3d(${lerp(l.cx, l.fx, fanT)}px, ${lerp(l.cy, l.fy, fanT)}px, 0) rotate(${lerp(
        0,
        l.fr,
        fanT,
      )}deg) scale(${lerp(0.58, 1, fanT)})`;
      el.style.pointerEvents = ready ? "auto" : "none";
      el.tabIndex = ready ? 0 : -1;
    });
    const chips = range(p, 0.7, 0.8);
    chipRefs.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = chips;
      el.style.transform = `translateY(${lerp(-6, 0, chips)}px)`;
    });

    // Headline
    const typed = Math.round(range(p, 0.5, 0.6) * TYPED.length);
    if (headRef.current) headRef.current.style.opacity = range(p, 0.48, 0.52);
    charRefs.current.forEach((el, i) => el && (el.style.opacity = i < typed ? 1 : 0));
    const headIn = range(p, 0.55, 0.66);
    if (offRef.current) {
      offRef.current.style.opacity = headIn;
      offRef.current.style.clipPath = `inset(0 0 ${lerp(100, 0, headIn)}% 0)`;
      offRef.current.style.transform = `translateY(${lerp(18, 0, headIn)}px)`;
    }

    const st = range(p, 0.64, 0.76);
    stickerRefs.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = st;
      el.style.transform = `rotate(${el.dataset.rot}deg) scale(${lerp(0.4, 1, st)})`;
      el.style.pointerEvents = st > 0.9 ? "auto" : "none";
      el.tabIndex = st > 0.9 ? 0 : -1;
    });

    const footer = range(p, 0.7, 0.84);
    if (footerRef.current) {
      footerRef.current.style.opacity = footer;
      footerRef.current.style.transform = `translateY(${lerp(20, 0, footer)}px)`;
    }
    if (ctaRef.current) ctaRef.current.tabIndex = footer > 0.9 ? 0 : -1;
  }, []);

  const [ref, reapply] = useScrollDriver(apply);

  // Locate the centre of the "O" (offsets ignore transforms) to zoom into its counter.
  useLayoutEffect(() => {
    const measure = () => {
      const o = oRef.current;
      const title = titleRef.current;
      if (!o || !title) return;
      let x = o.offsetWidth / 2;
      let y = o.offsetHeight * 0.52;
      for (let el = o; el && el !== title; el = el.offsetParent) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      anchor.current = { x, y, cx: title.offsetWidth / 2, cy: title.offsetHeight / 2 };
      title.style.transformOrigin = `${x}px ${y}px`;
      reapply();
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [mobile, reapply]);

  // New nodes (e.g. products arriving) start from the current frame.
  useLayoutEffect(() => {
    layoutRef.current = layout;
    reapply();
  });

  return (
    <section ref={ref} className="relative h-[340vh]" aria-label="GenZ Store">
      <div className="sticky top-0 h-svh overflow-hidden [contain:layout_paint]">
        {/* Product cards sit behind the wordmark and are first seen through the "O" */}
        <div ref={cardsRef} className="absolute inset-x-0 top-[57%] z-0 font-outfit opacity-0 md:top-[60%]">
          {maxDiscount > 0 && (
            <Sticker
              to="/sale"
              rot={-12}
              refCb={(el) => (stickerRefs.current[0] = el)}
              className="bg-sky"
              style={{
                left: mobile ? "6%" : `calc(50% - ${cardW * 3.1}px)`,
                top: mobile ? -cardH - 34 : -cardH * 0.95,
              }}
            >
              Up to {maxDiscount}% off
            </Sticker>
          )}
          {newCount > 0 && (
            <Sticker
              to="/new-arrivals"
              rot={11}
              refCb={(el) => (stickerRefs.current[1] = el)}
              className="bg-marigold"
              style={{
                right: mobile ? "6%" : `calc(50% - ${cardW * 3.05}px)`,
                top: mobile ? -cardH - 30 : -cardH * 0.82,
              }}
            >
              {newCount} new arrivals
            </Sticker>
          )}

          {fan.map((product, i) => (
            <button
              key={productKey(product)}
              ref={(el) => (cardRefs.current[i] = el)}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`Quick view ${displayName(product)}`}
              tabIndex={-1}
              className="group pointer-events-none absolute left-1/2 top-0 will-change-transform"
              style={{
                width: cardW,
                height: cardH,
                marginLeft: -cardW / 2,
                marginTop: -cardH / 2,
                zIndex: layout[i].z,
              }}
            >
              <span
                className="relative block size-full overflow-hidden rounded-[18px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-3 group-hover:rotate-[-2deg]"
                style={{ backgroundColor: toneFor(i).backdrop }}
              >
                <img
                  src={coverImage(product, 420)}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  ref={(el) => (chipRefs.current[i] = el)}
                  className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-[9px] font-semibold opacity-0 shadow-sm md:text-[10px]"
                >
                  Buy now
                </span>
              </span>
            </button>
          ))}
        </div>

        <h1
          ref={titleRef}
          aria-label="GenZ Store"
          className="group/title pointer-events-none absolute inset-0 z-10 flex select-none flex-col items-center justify-center font-outfit text-[28vw] font-black leading-[0.82] tracking-[-0.045em] md:flex-row md:gap-[0.18em] md:text-[13.2vw]"
        >
          {WORDS.map((word, wi) => (
            <span key={word} className="flex" aria-hidden>
              {word.split("").map((ch, li) => {
                const i = wi === 0 ? li : WORDS[0].length + li;
                return (
                  <span
                    key={li}
                    ref={ch === "O" ? oRef : undefined}
                    className="photo-letter inline-block animate-rise drop-shadow-[0_14px_18px_rgba(0,0,0,0.12)] group-data-[zooming=true]/title:drop-shadow-none"
                    style={{
                      backgroundColor: toneFor(i).backdrop,
                      backgroundImage: `url("${pool[i % pool.length]}")`,
                      backgroundPosition: `50% ${30 + li * 8}%`,
                      animationDelay: `${i * 60}ms`,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <div
          ref={hintRef}
          aria-hidden
          className="absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Scroll to open the drop
          <span className="h-8 w-px bg-ink/30" />
        </div>

        <div ref={headRef} className="absolute inset-x-0 top-[14%] z-20 text-center font-outfit opacity-0 md:top-[15%]">
          <p className="text-3xl font-light tracking-tight md:text-5xl" aria-label={TYPED}>
            {TYPED.split("").map((c, i) => (
              <span key={i} ref={(el) => (charRefs.current[i] = el)} className="opacity-0 transition-opacity duration-150">
                {c}
              </span>
            ))}
          </p>
          <h2
            ref={offRef}
            className="font-outfit text-[15vw] font-bold uppercase leading-[0.9] tracking-[-0.03em] opacity-0 md:text-[clamp(56px,7vw,112px)]"
          >
            Off days
          </h2>
        </div>

        <div
          ref={footerRef}
          className="absolute inset-x-0 bottom-[6%] z-20 flex flex-col items-center gap-4 px-6 text-center font-outfit opacity-0"
        >
          <p className="max-w-[300px] text-sm leading-snug text-ink/70">
            No seasons. New pieces every Friday, in small runs, until they're gone.
          </p>
          <a
            ref={ctaRef}
            href="#catalog"
            tabIndex={-1}
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-105 active:scale-95"
          >
            Explore the drop
          </a>
        </div>
      </div>
    </section>
  );
}

function Sticker({ to, rot, refCb, className, style, children }) {
  return (
    <Link
      ref={refCb}
      to={to}
      data-rot={rot}
      tabIndex={-1}
      className={`pointer-events-none absolute z-20 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] md:text-xs ${className}`}
      style={style}
    >
      {children}
    </Link>
  );
}
