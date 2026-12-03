import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice, getPricing, pickDefaultVariant, uniqueColors } from "../../utils/product";
import { capitalise, coverImage, displayName, productKey, stockNote, toneFor } from "./adapt";
import Reveal from "./Reveal";

export default function NumberedRail({ items, onOpen }) {
  const track = useRef(null);
  if (!items.length) return null;
  const scroll = (dir) => track.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <section className="py-16 font-outfit md:py-24" aria-label="Trending this week">
      <Reveal className="mx-auto flex max-w-7xl items-end justify-between px-5 md:px-10">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted">Trending this week</p>
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
            {String(items.length).padStart(2, "0")} pieces moving fast
          </h2>
        </div>
        <div className="hidden gap-2 md:flex">
          {[
            [-1, "Previous", ChevronLeft],
            [1, "Next", ChevronRight],
          ].map(([dir, label, Icon]) => (
            <button
              key={label}
              type="button"
              onClick={() => scroll(dir)}
              aria-label={label}
              className="grid size-11 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
            >
              <Icon size={20} />
            </button>
          ))}
        </div>
      </Reveal>

      <div
        ref={track}
        className="hide-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-5 pb-6 pt-14 md:gap-10 md:px-10"
      >
        {items.map(({ product, index }, i) => {
          const { final } = getPricing(product);
          const colours = uniqueColors(product);
          return (
            <button
              key={productKey(product)}
              type="button"
              onClick={() => onOpen(index)}
              className="group relative w-[62vw] shrink-0 snap-start text-left sm:w-[260px]"
            >
              <span
                aria-hidden
                className="text-stroke absolute -left-2 -top-12 z-10 text-[84px] font-light leading-none tracking-tight tabular-nums md:-top-14 md:text-[96px]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className="block aspect-[3/4] overflow-hidden rounded-[18px] shadow-[0_20px_40px_-18px_rgba(0,0,0,0.4)] transition-transform duration-500 group-hover:!rotate-0"
                style={{ backgroundColor: toneFor(index).backdrop, transform: `rotate(${i % 2 ? 2 : -2}deg)` }}
              >
                <img
                  src={coverImage(product)}
                  alt={displayName(product)}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-3">
                <span className="line-clamp-1 font-medium">{displayName(product)}</span>
                <span className="shrink-0 text-sm tabular-nums">{formatPrice(final)}</span>
              </span>
              <span className="mt-0.5 block text-xs text-muted">
                {colours.slice(0, 3).map(capitalise).join(" / ")}
                {colours.length ? " · " : ""}
                {stockNote(pickDefaultVariant(product))}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
