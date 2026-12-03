import React from "react";
import { Link } from "react-router-dom";
import { getPricing, isNewArrival } from "../../utils/product";
import { coverImage, displayName, productKey, toneFor } from "./adapt";
import { lerp, range, useScrollProgress, useViewport } from "./useScroll";

const WORDS = ["GENZ", "STORE"];
const LOCAL_FALLBACKS = ["/models/model1.png", "/models/model3.png", "/models/model2.png", "/models/model4.png"];
const TYPED = "Made for";

/**
 * Scroll-driven hero: photo-filled letters dissolve into a fan of
 * product cards with the "Made for OFF DAYS" headline.
 */
export default function LetterHero({ products, onOpen }) {
  const [ref, p] = useScrollProgress();
  const { w, h } = useViewport();
  const mobile = w < 768;

  const pool = products.length ? products.map(coverImage) : LOCAL_FALLBACKS;
  const fan = products.slice(0, 6);
  const maxDiscount = Math.max(0, ...products.map((pr) => getPricing(pr).discount));
  const newCount = products.filter(isNewArrival).length;

  const lettersOut = range(p, 0.18, 0.42);
  const cardW = mobile ? Math.min((w - 56) / 3, h * 0.17) : Math.min(190, w * 0.125, h * 0.22);
  const cardH = cardW * 1.3;
  const typed = Math.round(range(p, 0.44, 0.56) * TYPED.length);
  const headIn = range(p, 0.46, 0.64);
  const stickers = range(p, 0.66, 0.78);
  const chips = range(p, 0.72, 0.82);
  const footer = range(p, 0.7, 0.84);
  const n = fan.length;

  return (
    <section ref={ref} className="relative h-[320vh]" aria-label="GenZ Store">
      <div className="sticky top-0 h-svh overflow-hidden">
        <h1
          aria-label="GenZ Store"
          className="absolute inset-0 flex select-none flex-col items-center justify-center font-outfit text-[28vw] font-black leading-[0.82] tracking-[-0.045em] md:flex-row md:gap-[0.18em] md:text-[13.2vw]"
          style={{
            opacity: 1 - lettersOut,
            transform: `translateY(${lerp(0, -40, lettersOut)}px) scale(${lerp(1, 0.82, lettersOut)})`,
            filter: `blur(${lettersOut * 8}px)`,
          }}
        >
          {WORDS.map((word, wi) => (
            <span key={word} className="flex" aria-hidden>
              {word.split("").map((ch, li) => {
                const i = wi === 0 ? li : WORDS[0].length + li;
                return (
                  <span
                    key={li}
                    className="photo-letter inline-block animate-rise drop-shadow-[0_14px_18px_rgba(0,0,0,0.12)]"
                    style={{
                      backgroundColor: toneFor(i).backdrop,
                      backgroundImage: `url("${pool[i % pool.length]}")`,
                      backgroundPosition: `50% ${Math.min(100, 15 + p * 150 + li * 5)}%`,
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
          className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted"
          style={{ opacity: 1 - range(p, 0, 0.06) }}
        >
          Scroll to open the drop
          <span className="h-8 w-px bg-ink/30" />
        </div>

        <div
          className="absolute inset-x-0 top-[14%] text-center font-outfit md:top-[15%]"
          style={{ opacity: range(p, 0.42, 0.5) }}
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
            style={{ opacity: headIn, transform: `translateY(${lerp(24, 0, headIn)}px)` }}
          >
            Off days
          </h2>
        </div>

        <div className="absolute inset-x-0 top-[57%] font-outfit md:top-[60%]">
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
            const t = range(p, 0.28 + i * 0.025, 0.6 + i * 0.02);
            const c = i - (n - 1) / 2;
            let fx;
            let fy;
            let fr;
            if (mobile) {
              const cols = Math.min(3, n);
              const rows = Math.ceil(n / cols);
              const col = i % cols;
              const row = Math.floor(i / cols);
              fx = (col - (cols - 1) / 2) * (cardW + 10);
              fy = (row - (rows - 1) / 2) * (cardH + 12);
              fr = (col - (cols - 1) / 2) * 2.5;
            } else {
              fx = c * cardW * 0.97;
              fy = c * c * 7;
              fr = c * 5;
            }
            const ready = t > 0.95;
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
                  transform: `translate(${lerp(c * cardW * 0.25, fx, t)}px, ${lerp(h * 0.7, fy, t)}px) rotate(${lerp(
                    c * 18,
                    fr,
                    t,
                  )}deg) scale(${lerp(0.6, 1, t)})`,
                  opacity: range(t, 0, 0.3),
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

        <div
          className="absolute inset-x-0 bottom-[6%] flex flex-col items-center gap-4 px-6 text-center font-outfit"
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
