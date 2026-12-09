import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";
import { formatPrice } from "../../utils/product";
import { softCase } from "./useHeroConfig";

const TONES = ["bg-cloud", "bg-lilac", "bg-butter"];

// Longer admin titles get a smaller size so every slide keeps the same footprint
const titleSize = (title = "") => {
  const n = title.length;
  if (n <= 22) return "text-[46px] sm:text-7xl lg:text-[80px] xl:text-[92px]";
  if (n <= 34) return "text-[42px] sm:text-[64px] lg:text-[68px] xl:text-[80px]";
  if (n <= 50) return "text-[36px] sm:text-[54px] lg:text-[56px] xl:text-[64px]";
  return "text-[32px] sm:text-5xl lg:text-[46px] xl:text-[52px]";
};

const Hero = ({ config }) => {
  const slides = config.slides || [];
  const tactical = config.tactical || {};
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [slides.length, index]);

  const tacticalPrice = Number(tactical.price) || 0;
  const tacticalOriginal = Number(tactical.originalPrice) || 0;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8">
      <div className="grid gap-3 lg:gap-4">
        {/* Main rotating campaign.
            Every slide is stacked in the same grid cell, so the card always takes the
            height of the tallest slide and never jumps when slides change. */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className={`relative flex flex-col overflow-hidden rounded-[36px] transition-colors duration-700 lg:block lg:h-[600px] xl:h-[660px] ${TONES[index % TONES.length]}`}
        >
          <div className="relative z-20 flex flex-col p-6 sm:p-10 lg:h-full lg:w-[50%] lg:p-12 xl:p-14">
            <div className="grid flex-1">
              {slides.map((s, i) => {
                const active = i === index;
                return (
                  <div
                    key={s.id || i}
                    aria-hidden={!active}
                    inert={!active}
                    className={`flex flex-col [grid-area:1/1] transition duration-500 ease-out ${
                      active
                        ? "visible translate-y-0 opacity-100"
                        : "invisible translate-y-3 opacity-0"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {s.badge && (
                        <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white">
                          {softCase(s.badge)}
                        </span>
                      )}
                      {s.tag && (
                        <span className="rounded-full bg-white/70 px-3 py-1.5 text-xs font-bold backdrop-blur">
                          {softCase(s.tag)}
                        </span>
                      )}
                    </div>
                    {i === 0 ? (
                      <h1
                        className={`mt-6 line-clamp-4 font-display font-extrabold leading-[0.92] tracking-[-0.045em] ${titleSize(s.title)}`}
                      >
                        {softCase(s.title)}
                      </h1>
                    ) : (
                      <h2
                        className={`mt-6 line-clamp-4 font-display font-extrabold leading-[0.92] tracking-[-0.045em] ${titleSize(s.title)}`}
                      >
                        {softCase(s.title)}
                      </h2>
                    )}
                    {s.specDetail && (
                      <p className="mt-5 line-clamp-3 max-w-md text-[15px] leading-relaxed text-ink/70 sm:text-base">
                        {s.specDetail}
                      </p>
                    )}
                    {/* CTAs sit at the bottom of the shared cell so they line up on every slide */}
                    <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-auto lg:pt-8">
                      <Link
                        to={s.primaryLink || "/new-arrivals"}
                        className="group inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-bold text-white transition hover:bg-brand sm:pl-6"
                      >
                        {softCase(s.primaryCta) || "Shop the drop"}
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink transition group-hover:translate-x-0.5">
                          <ArrowRight size={16} />
                        </span>
                      </Link>
                      <a
                        href="#catalog"
                        className="rounded-full border border-ink/15 bg-white/50 px-4 py-3 text-sm font-bold backdrop-blur transition hover:bg-white sm:px-5"
                      >
                        Browse all
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {slides.length > 1 && (
              <div className="mt-7 flex items-center justify-between gap-4 lg:mt-10">
                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label="Campaign slides"
                >
                  {slides.map((s, i) => (
                    <button
                      key={s.id || i}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Slide ${i + 1}`}
                      onClick={() => setIndex(i)}
                      className={`h-2.5 rounded-full transition-all ${i === index ? "w-10 bg-ink" : "w-2.5 bg-ink/25 hover:bg-ink/40"}`}
                    />
                  ))}
                </div>
                <span className="rounded-full bg-white/80 px-3 py-1.5 font-display text-sm font-bold tabular-nums backdrop-blur">
                  {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                </span>
              </div>
            )}
          </div>

          {/* Model panel: fixed box, each image fills its full height (contained, bottom aligned) */}
          <div className="relative h-[420px] sm:h-[540px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[52%]">
            <span className="pointer-events-none absolute bottom-[-18%] left-1/2 aspect-square w-[78%] max-w-[560px] -translate-x-1/2 rounded-full bg-white/45 lg:bottom-[-22%] lg:w-[86%]" />
            {slides.map((s, i) => (
              <img
                key={s.id || i}
                src={
                  formatHeroImageUrl(s.image) ||
                  "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png"
                }
                alt={i === index ? softCase(s.title) || "GenZ campaign" : ""}
                aria-hidden={i !== index}
                loading={i === 0 ? "eager" : "lazy"}
                className={`pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom pt-2 drop-shadow-[0_24px_30px_rgba(20,20,20,0.18)] transition duration-700 ease-out lg:pt-6 ${
                  i === index ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Side bento */}
        <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
          <Link
            to={tactical.link || "/collections/cargos"}
            className="group relative flex min-h-[300px] flex-col overflow-hidden rounded-[36px] bg-ink p-6 text-white"
          >
            <img
              src={
                formatHeroImageUrl(tactical.image) ||
                "https://res.cloudinary.com/jjnebbsj/image/upload/v1792942402/clothing_store_products/ap3eg8gt2lkjtkppwc4t.png"
              }
              alt={softCase(tactical.title)}
              className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
            <div className="relative flex items-start justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur">
                {softCase(tactical.tag) || "Trending"}
              </span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45">
                <ArrowUpRight size={18} />
              </span>
            </div>
            <div className="relative mt-auto">
              <p className="text-xs font-semibold text-white/60">{softCase(tactical.subtitle)}</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold leading-none">
                {softCase(tactical.title)}
              </h2>
              {tacticalPrice > 0 && (
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-xl font-bold">
                    {formatPrice(tacticalPrice)}
                  </span>
                  {tacticalOriginal > tacticalPrice && (
                    <span className="text-sm text-white/50 line-through">
                      {formatPrice(tacticalOriginal)}
                    </span>
                  )}
                </p>
              )}
            </div>
          </Link>

          <Link
            to="/sale"
            className="group relative flex min-h-[300px] flex-col overflow-hidden rounded-[36px] bg-brand p-6 text-white"
          >
            <div className="flex items-start justify-between">
              <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold">
                Sale is live
              </span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45">
                <ArrowUpRight size={18} />
              </span>
            </div>
            <p className="relative z-10 mt-auto font-display text-[64px] font-extrabold leading-[0.85] tracking-[-0.05em] sm:text-7xl">
              The sale
              <br />
              edit
            </p>
            <p className="relative z-10 mt-3 text-sm font-semibold text-white/80">
              Marked-down fits, while sizes last.
            </p>
            <img
              src="https://res.cloudinary.com/jjnebbsj/image/upload/v1793088755/clothing_store_products/ph2uzjgyhjneushkxijh.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 bottom-0 hidden h-[70%] w-auto max-w-none object-contain opacity-90 transition duration-700 group-hover:scale-105 lg:block"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
