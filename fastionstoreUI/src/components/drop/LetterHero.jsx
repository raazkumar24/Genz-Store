import React, { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getPricing, isNewArrival } from "../../utils/product";
import { coverImage, displayName, productKey, toneFor } from "./adapt";
import { clamp, lerp, range, useScrollProgress, useViewport } from "./useScroll";

const WORDS = ["GENZ", "STORE"];
const LOCAL_FALLBACKS = ["/models/model1.png", "/models/model3.png", "/models/model2.png", "/models/model4.png"];
const TYPED = "Made for";

/**
 * Scroll-driven hero, after the Field Day reference: the photo-filled wordmark
 * zooms into the counter of the "O", the product cards are revealed through it,
 * then fan out under the "Made for OFF DAYS" headline.
 */
export default function LetterHero({ products, onOpen }) {
  const [ref, p] = useScrollProgress();
  const { w, h } = useViewport();
  const mobile = w < 768;
  const titleRef = useRef(null);
  const oRef = useRef(null);
  const [anchor, setAnchor] = useState(null);

  // Locate the centre of the "O" (unaffected by transforms) to zoom into its counter.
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
      setAnchor({ x, y, cx: title.offsetWidth / 2, cy: title.offsetHeight / 2 });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [mobile]);

  const pool = products.length ? products.map(coverImage) : LOCAL_FALLBACKS;
  const fan = products.slice(0, 6);
  const maxDiscount = Math.max(0, ...products.map((pr) => getPricing(pr).discount));
  const newCount = products.filter(isNewArrival).length;

  // Zoom: exponential scale feels like a constant-speed camera push.
  const zoomT = clamp((p - 0.05) / 0.33);
  const scale = Math.pow(46, zoomT * zoomT * (1.6 - 0.6 * zoomT));
  const centre = range(p, 0.04, 0.24);
  const lettersAlpha = 1 - range(p, 0.27, 0.38);
  const dx = anchor ? (anchor.cx - anchor.x) * centre : 0;
  const dy = anchor ? (anchor.cy - anchor.y) * centre : 0;

  const cardW = mobile ? Math.min((w - 56) / 3, h * 0.17) : Math.min(190, w * 0.125, h * 0.22);
  const cardH = cardW * 1.3;
  const cardsAlpha = range(p, 0.14, 0.24);
  const fanT = range(p, 0.36, 0.54);
  const typed = Math.round(range(p, 0.5, 0.6) * TYPED.length);
  const headIn = range(p, 0.55, 0.66);
  const stickers = range(p, 0.64, 0.76);
  const chips = range(p, 0.7, 0.8);
  const footer = range(p, 0.7, 0.84);
  const n = fan.length;

  return (
    <section ref={ref} className="relative h-[340vh]" aria-label="GenZ Store">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Product cards sit behind the wordmark and are first seen through the "O" */}
        <div className="absolute inset-x-0 top-[57%] z-0 font-outfit md:top-[60%]" style={{ opacity: cardsAlpha }}>
          {maxDiscount > 0 && (
            <Sticker
              to="/sale"
              active={stickers > 0.9}
              className="bg-sky"
              style={{
                left: mobile ? "6%" : `calc(50% - ${cardW * 3.1}px)`,
                top: mobile ? -cardH - 34 : -cardH * 0.95,
                transform: `rotate(-12deg) scale(${lerp(0.4, 1, stickers)})`,
                opacity: stickers,
              }}
            >
              Up to {maxDiscount}% off
            </Sticker>
          )}
          {newCount > 0 && (
            <Sticker
              to="/new-arrivals"
              active={stickers > 0.9}
              className="bg-marigold"
              style={{
                right: mobile ? "6%" : `calc(50% - ${cardW * 3.05}px)`,
                top: mobile ? -cardH - 30 : -cardH * 0.82,
                transform: `rotate(11deg) scale(${lerp(0.4, 1, stickers)})`,
                opacity: stickers,
              }}
            >
              {newCount} new arrivals
            </Sticker>
          )}

          {fan.map((product, i) => {
            const c = i - (n - 1) / 2;
            let fx;
            let fy;
            let fr;
            let cx;
            let cy;
            if (mobile) {
              const cols = Math.min(3, n);
              const rows = Math.ceil(n / cols);
              const col = i % cols;
              const row = Math.floor(i / cols);
              fx = (col - (cols - 1) / 2) * (cardW + 10);
              fy = (row - (rows - 1) / 2) * (cardH + 12);
              fr = (col - (cols - 1) / 2) * 2.5;
              cx = fx * 0.55;
              cy = fy * 0.55 - h * 0.06;
            } else {
              fx = c * cardW * 0.97;
              fy = c * c * 7;
              fr = c * 5;
              // Revealed as a tight, straight row before fanning out
              cx = c * cardW * 0.55;
              cy = -h * 0.08;
            }
            const ready = fanT > 0.95;
            return (
              <button
                key={productKey(product)}
                type="button"
                onClick={() => onOpen(i)}
                aria-label={`Quick view ${displayName(product)}`}
                tabIndex={ready ? 0 : -1}
                className="group absolute left-1/2 top-0"
                style={{
                  width: cardW,
                  height: cardH,
                  marginLeft: -cardW / 2,
                  marginTop: -cardH / 2,
                  transform: `translate(${lerp(cx, fx, fanT)}px, ${lerp(cy, fy, fanT)}px) rotate(${lerp(0, fr, fanT)}deg) scale(${lerp(
                    0.58,
                    1,
                    fanT,
                  )})`,
                  pointerEvents: ready ? "auto" : "none",
                  zIndex: 10 - Math.round(Math.abs(c) * 2),
                }}
              >
                <span
                  className="relative block size-full overflow-hidden rounded-[18px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-3 group-hover:rotate-[-2deg]"
                  style={{ backgroundColor: toneFor(i).backdrop }}
                >
                  <img
                    src={coverImage(product)}
                    alt=""
                    draggable={false}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-[9px] font-semibold shadow-sm md:text-[10px]"
                    style={{ opacity: chips, transform: `translateY(${lerp(-6, 0, chips)}px)` }}
                  >
                    Buy now
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <h1
          ref={titleRef}
          aria-label="GenZ Store"
          className="pointer-events-none absolute inset-0 z-10 flex select-none flex-col items-center justify-center font-outfit text-[28vw] font-black leading-[0.82] tracking-[-0.045em] will-change-transform md:flex-row md:gap-[0.18em] md:text-[13.2vw]"
          style={{
            opacity: lettersAlpha,
            visibility: lettersAlpha <= 0 ? "hidden" : "visible",
            transformOrigin: anchor ? `${anchor.x}px ${anchor.y}px` : "50% 50%",
            transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          }}
        >
          {WORDS.map((word, wi) => (
            <span key={word} className="flex" aria-hidden>
              {word.split("").map((ch, li) => {
                const i = wi === 0 ? li : WORDS[0].length + li;
                return (
                  <span
                    key={li}
                    ref={ch === "O" ? oRef : undefined}
                    className="photo-letter inline-block animate-rise drop-shadow-[0_14px_18px_rgba(0,0,0,0.12)]"
                    style={{
                      backgroundColor: toneFor(i).backdrop,
                      backgroundImage: `url("${pool[i % pool.length]}")`,
                      backgroundPosition: `50% ${Math.min(100, 20 + p * 120 + li * 5)}%`,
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
          aria-hidden
          className="absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted"
          style={{ opacity: 1 - range(p, 0, 0.05) }}
        >
          Scroll to open the drop
          <span className="h-8 w-px bg-ink/30" />
        </div>

        <div
          className="absolute inset-x-0 top-[14%] z-20 text-center font-outfit md:top-[15%]"
          style={{ opacity: range(p, 0.48, 0.52) }}
        >
          <p className="text-3xl font-light tracking-tight md:text-5xl" aria-label={TYPED}>
            {TYPED.split("").map((c, i) => (
              <span key={i} className="transition-opacity duration-150" style={{ opacity: i < typed ? 1 : 0 }}>
                {c}
              </span>
            ))}
          </p>
          <h2
            className="font-outfit text-[15vw] font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-[clamp(56px,7vw,112px)]"
            style={{
              opacity: headIn,
              clipPath: `inset(0 0 ${lerp(100, 0, headIn)}% 0)`,
              transform: `translateY(${lerp(18, 0, headIn)}px)`,
            }}
          >
            Off days
          </h2>
        </div>

        <div
          className="absolute inset-x-0 bottom-[6%] z-20 flex flex-col items-center gap-4 px-6 text-center font-outfit"
          style={{ opacity: footer, transform: `translateY(${lerp(20, 0, footer)}px)` }}
        >
          <p className="max-w-[300px] text-sm leading-snug text-ink/70">
            No seasons. New pieces every Friday, in small runs, until they're gone.
          </p>
          <a
            href="#catalog"
            tabIndex={footer > 0.9 ? 0 : -1}
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-105 active:scale-95"
          >
            Explore the drop
          </a>
        </div>
      </div>
    </section>
  );
}

function Sticker({ to, active, className, style, children }) {
  return (
    <Link
      to={to}
      tabIndex={active ? 0 : -1}
      className={`absolute z-20 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] md:text-xs ${className}`}
      style={{ ...style, pointerEvents: active ? "auto" : "none" }}
    >
      {children}
    </Link>
  );
}
