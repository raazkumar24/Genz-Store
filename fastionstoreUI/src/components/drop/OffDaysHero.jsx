import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice, getPricing, isNewArrival } from "../../utils/product";
import { coverImage, displayName, productKey, toneFor, toneForProduct } from "./adapt";
import { useViewport } from "./useScroll";

const TYPED = "Made for";

/**
 * "Made for OFF DAYS" hero: the headline types in and the newest products are
 * dealt into a fan on load. Hovering a card washes the hero in that product's
 * colour, the fan opens up, and the cursor adds a light parallax.
 * Everything is CSS-driven, so nothing runs on scroll.
 */
export default function OffDaysHero({ products, loading, onOpen }) {
  const { w, h } = useViewport();
  const mobile = w < 768;
  const sectionRef = useRef(null);
  const frame = useRef(0);
  const [active, setActive] = useState(null);

  const fan = products.slice(0, 6);
  const slots = fan.length || (loading ? 6 : 0);
  const maxDiscount = Math.max(0, ...products.map((p) => getPricing(p).discount));
  const newCount = products.filter(isNewArrival).length;
  const activeTone = active != null && fan[active] ? toneForProduct(fan[active]) : null;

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
        spread: 0,
      };
    }
    return { x: c * cardW * 0.97, y: c * c * 7, r: c * 5, z: 10 - Math.round(Math.abs(c) * 2), spread: c * 18 };
  };

  // Cursor parallax via CSS variables: one rAF per move, no React renders.
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = sectionRef.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
  };

  const ticker = [
    "New pieces every Friday",
    "Free shipping over ₹999",
    maxDiscount > 0 ? `Up to ${maxDiscount}% off` : "Small runs only",
    "14-day doorstep exchange",
    "Heavyweight cotton",
  ];

  return (
    <section
      ref={sectionRef}
      onPointerMove={onPointerMove}
      aria-label="Made for off days"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-6 font-outfit transition-colors duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
      style={{ backgroundColor: activeTone ? activeTone.tint : "transparent" }}
    >
      {/* Soft halo in the hovered product's colour */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[58%] size-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl transition-[opacity,background-color] duration-700"
        style={activeTone ? { backgroundColor: activeTone.backdrop, opacity: 0.28 } : undefined}
      />

      <h1
        className="relative text-center transition-transform duration-500 ease-out"
        style={{ transform: "translate3d(calc(var(--mx, 0) * 6px), calc(var(--my, 0) * 4px), 0)" }}
      >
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

      <div
        className="group/stage relative mt-10 w-full transition-transform duration-500 ease-out md:mt-12"
        style={{ height: stageH, transform: "translate3d(calc(var(--mx, 0) * -14px), calc(var(--my, 0) * -8px), 0)" }}
        onMouseLeave={() => setActive(null)}
      >
        {maxDiscount > 0 && (
          <Sticker
            to="/sale"
            rot="-12deg"
            delay={1250}
            className="bg-sky"
            style={{ left: mobile ? "4%" : `calc(50% - ${cardW * 3.15}px)`, top: mobile ? -36 : -cardH * 0.12 }}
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
            style={{ right: mobile ? "4%" : `calc(50% - ${cardW * 3.1}px)`, top: mobile ? -32 : -cardH * 0.02 }}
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
          const tone = toneForProduct(product);
          const { final } = getPricing(product);
          return (
            <button
              key={productKey(product)}
              type="button"
              onClick={() => onOpen(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`Quick view ${displayName(product)}`}
              className="group absolute left-1/2 top-1/2 animate-deal"
              style={{
                width: cardW,
                height: cardH,
                marginLeft: -cardW / 2,
                marginTop: -cardH / 2,
                zIndex: active === i ? 20 : s.z,
                "--tx": `${s.x}px`,
                "--ty": `${s.y}px`,
                "--tr": `${s.r}deg`,
                animationDelay: `${300 + i * 90}ms`,
              }}
            >
              {/* idle drift */}
              <span
                className="block size-full animate-float"
                style={{ animationDelay: `${1600 + i * 450}ms`, animationDuration: `${5 + (i % 3)}s` }}
              >
                {/* fan opens while the stage is hovered */}
                <span
                  className="block size-full transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/stage:[transform:translateX(var(--spread))]"
                  style={{ "--spread": `${s.spread}px` }}
                >
                  <span
                    className="relative block size-full overflow-hidden rounded-[18px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-5 group-hover:rotate-[-2deg] group-hover:scale-[1.05] group-hover:shadow-[0_34px_60px_-18px_rgba(0,0,0,0.45)] group-focus-visible:-translate-y-5"
                    style={{ backgroundColor: tone.backdrop }}
                  >
                    <img
                      src={coverImage(product, 440)}
                      alt=""
                      decoding="async"
                      draggable={false}
                      className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-110"
                    />
                    <span
                      className="absolute right-2 top-2 animate-fade rounded-full bg-white px-2 py-1 text-[9px] font-semibold shadow-sm md:text-[10px]"
                      style={{ animationDelay: `${1300 + i * 60}ms` }}
                    >
                      Buy now
                    </span>
                    <span className="absolute inset-x-2 bottom-2 hidden translate-y-2 rounded-xl bg-white/95 px-2.5 py-2 text-left opacity-0 shadow-md transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 md:block">
                      <span className="block truncate text-[11px] font-medium leading-tight">{displayName(product)}</span>
                      <span className="block text-[11px] tabular-nums text-muted">{formatPrice(final)}</span>
                    </span>
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="relative mt-10 flex animate-rise flex-col items-center gap-4 text-center md:mt-10"
        style={{ animationDelay: "1100ms" }}
      >
        <p className="max-w-[300px] text-sm leading-snug text-ink/70">
          No seasons. New pieces every Friday, in small runs, until they're gone.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <a
            href="#catalog"
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            Explore the drop
          </a>
          <Link
            to="/new-arrivals"
            className="rounded-full bg-white/80 px-6 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-white"
          >
            New in
          </Link>
        </div>
      </div>

      {/* Running strip of store promises */}
      <div
        className="absolute inset-x-0 bottom-0 animate-fade overflow-hidden border-t border-ink/10 py-3"
        style={{ animationDelay: "1500ms" }}
        aria-label={ticker.join(". ")}
      >
        <div className="flex w-max animate-marquee" aria-hidden>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {[...ticker, ...ticker].map((t, i) => (
                <span key={i} className="flex items-center gap-6 px-3 text-[11px] uppercase tracking-[0.2em] text-ink/60">
                  {t}
                  <span className="size-1 rounded-full bg-brand" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sticker({ to, rot, delay, className, style, children }) {
  return (
    <Link
      to={to}
      className="absolute z-30 animate-pop transition-[filter] hover:brightness-110"
      style={{ ...style, "--rot": rot, animationDelay: `${delay}ms` }}
    >
      <span
        className={`block animate-float whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] md:text-xs ${className}`}
        style={{ animationDelay: `${delay + 600}ms`, animationDuration: "4s" }}
      >
        {children}
      </span>
    </Link>
  );
}
