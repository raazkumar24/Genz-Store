import React from "react";
import { Link } from "react-router-dom";
import { getPricing, isNewArrival } from "../../utils/product";
import { coverImage, displayName, productKey, toneFor, toneForProduct } from "./adapt";
import { useViewport } from "./useScroll";

const TYPED = "Made for";

/**
 * "Made for OFF DAYS" hero: the headline types in and the newest products are
 * dealt into a fan on load. Pure CSS animations, so nothing runs on scroll.
 */
export default function OffDaysHero({ products, loading, onOpen }) {
  const { w, h } = useViewport();
  const mobile = w < 768;
  const fan = products.slice(0, 6);
  const slots = fan.length || (loading ? 6 : 0);
  const maxDiscount = Math.max(0, ...products.map((p) => getPricing(p).discount));
  const newCount = products.filter(isNewArrival).length;

  const cardW = mobile ? Math.min((w - 56) / 3, h * 0.15) : Math.min(200, w * 0.13, h * 0.22);
  const cardH = cardW * 1.3;
  const cols = mobile ? Math.min(3, slots) : slots;
  const rows = mobile ? Math.ceil(slots / Math.max(cols, 1)) : 1;
  const stageH = mobile ? rows * cardH + (rows - 1) * 12 + 24 : cardH * 1.25;

  const slot = (i) => {
    const c = i - (slots - 1) / 2;
    if (mobile) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      return {
        x: (col - (cols - 1) / 2) * (cardW + 10),
        y: (row - (rows - 1) / 2) * (cardH + 12),
        r: (col - (cols - 1) / 2) * 2.5,
        z: 10 - col,
      };
    }
    return { x: c * cardW * 0.97, y: c * c * 7, r: c * 5, z: 10 - Math.round(Math.abs(c) * 2) };
  };

  return (
    <section
      aria-label="Made for off days"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-hidden px-5 pb-12 pt-6 font-outfit"
    >
      <h1 className="text-center">
        <span className="block text-3xl font-light tracking-tight md:text-5xl" aria-label={TYPED}>
          {TYPED.split("").map((c, i) => (
            <span key={i} aria-hidden className="animate-fade" style={{ animationDelay: `${200 + i * 55}ms` }}>
              {c}
            </span>
          ))}
        </span>
        <span
          className="block animate-reveal-up text-[15vw] font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-[clamp(64px,7.5vw,120px)]"
          style={{ animationDelay: "650ms" }}
        >
          Off days
        </span>
      </h1>

      <div className="relative mt-10 w-full md:mt-12" style={{ height: stageH }}>
        {maxDiscount > 0 && (
          <Sticker
            to="/sale"
            rot="-12deg"
            delay={1250}
            className="bg-sky"
            style={{
              left: mobile ? "4%" : `calc(50% - ${cardW * 3.15}px)`,
              top: mobile ? -36 : -cardH * 0.12,
            }}
          >
            Up to {maxDiscount}% off
          </Sticker>
        )}
        {newCount > 0 && (
          <Sticker
            to="/new-arrivals"
            rot="11deg"
            delay={1350}
            className="bg-marigold"
            style={{
              right: mobile ? "4%" : `calc(50% - ${cardW * 3.1}px)`,
              top: mobile ? -32 : -cardH * 0.02,
            }}
          >
            {newCount} new arrivals
          </Sticker>
        )}

        {fan.length === 0 &&
          Array.from({ length: slots }, (_, i) => {
            const s = slot(i);
            return (
              <span
                key={i}
                aria-hidden
                className="absolute left-1/2 top-1/2 animate-pulse rounded-[18px] opacity-40"
                style={{
                  width: cardW,
                  height: cardH,
                  marginLeft: -cardW / 2,
                  marginTop: -cardH / 2,
                  backgroundColor: toneFor(i).backdrop,
                  transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`,
                }}
              />
            );
          })}

        {fan.map((product, i) => {
          const s = slot(i);
          return (
            <button
              key={productKey(product)}
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`Quick view ${displayName(product)}`}
              className="group absolute left-1/2 top-1/2 animate-deal"
              style={{
                width: cardW,
                height: cardH,
                marginLeft: -cardW / 2,
                marginTop: -cardH / 2,
                zIndex: s.z,
                "--tx": `${s.x}px`,
                "--ty": `${s.y}px`,
                "--tr": `${s.r}deg`,
                animationDelay: `${300 + i * 90}ms`,
              }}
            >
              <span
                className="relative block size-full overflow-hidden rounded-[18px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-4 group-hover:rotate-[-2deg] group-focus-visible:-translate-y-4"
                style={{ backgroundColor: toneForProduct(product).backdrop }}
              >
                <img
                  src={coverImage(product, 440)}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105"
                />
                <span
                  className="absolute right-2 top-2 animate-fade rounded-full bg-white px-2 py-1 text-[9px] font-semibold shadow-sm md:text-[10px]"
                  style={{ animationDelay: `${1300 + i * 60}ms` }}
                >
                  Buy now
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="mt-10 flex animate-rise flex-col items-center gap-4 text-center md:mt-10"
        style={{ animationDelay: "1100ms" }}
      >
        <p className="max-w-[300px] text-sm leading-snug text-ink/70">
          No seasons. New pieces every Friday, in small runs, until they're gone.
        </p>
        <a
          href="#catalog"
          className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-transform duration-300 hover:scale-105 active:scale-95"
        >
          Explore the drop
        </a>
      </div>
    </section>
  );
}

function Sticker({ to, rot, delay, className, style, children }) {
  return (
    <Link
      to={to}
      className={`absolute z-20 animate-pop whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] transition-[filter] hover:brightness-110 md:text-xs ${className}`}
      style={{ ...style, "--rot": rot, animationDelay: `${delay}ms` }}
    >
      {children}
    </Link>
  );
}
