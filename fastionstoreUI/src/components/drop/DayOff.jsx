import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";
import { softCase } from "../home/useHeroConfig";
import { optimiseImage } from "./adapt";
import Reveal from "../ui/Reveal";

const TIMES = ["09:00", "13:30", "18:00", "21:30", "23:45"];
const ASPECTS = ["aspect-[4/3]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[3/4]"];

/** Admin lookbook cards laid out as one day, hour by hour. */
export default function DayOff({ catalog }) {
  const cards = (catalog?.cards || []).filter((c) => c?.image).slice(0, TIMES.length);
  if (!cards.length) return null;
  const season = [softCase(catalog.sectionTitle), catalog.sectionSubtitle].filter(Boolean).join(" ");

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 font-outfit md:px-10 md:py-36">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <h2 className="text-4xl font-light tracking-tight md:text-6xl">
          A day <span className="font-semibold">off</span>
        </h2>
        <div className="max-w-[320px]">
          <p className="text-sm leading-relaxed text-muted">
            {season ? `${season}, ` : ""}worn the way they're meant to be. Tap the dots to shop each look.
          </p>
          {catalog.seeAllLink && (
            <Link
              to={catalog.seeAllLink}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
            >
              {softCase(catalog.seeAllText || "See everything")} <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      </Reveal>

      <div className="mt-16 flex flex-col gap-20 md:mt-24 md:gap-32">
        {cards.map((card, i) => {
          const flip = i % 2 === 1;
          const time = TIMES[i];
          const link = card.link || "/new-arrivals";
          return (
            <article
              key={card.id || i}
              className={`grid items-end gap-6 md:grid-cols-12 md:gap-10 ${flip ? "md:[direction:rtl]" : ""}`}
            >
              <Reveal className="[direction:ltr] md:col-span-6">
                <div className={`group relative overflow-hidden rounded-[20px] bg-line ${ASPECTS[i % ASPECTS.length]}`}>
                  <img
                    src={optimiseImage(formatHeroImageUrl(card.image), 1200)}
                    alt={softCase(card.title)}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <Link
                    to={link}
                    aria-label={softCase(card.buttonText || "Shop this look")}
                    className="peer absolute left-1/2 top-[38%] grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-white/30 backdrop-blur-sm transition-transform hover:scale-125"
                  >
                    <span aria-hidden className="pointer-events-none absolute inset-[-2px] animate-pulse-ring rounded-full border-2 border-white" />
                    <span className="size-2 rounded-full bg-white" />
                  </Link>
                  <span className="pointer-events-none absolute left-[calc(50%+22px)] top-[38%] -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-medium opacity-0 shadow-md transition-opacity peer-hover:opacity-100 peer-focus-visible:opacity-100">
                    {softCase(card.buttonText || "Shop this look")}
                  </span>
                  {card.badgeRight && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold">
                      {softCase(card.badgeRight)}
                    </span>
                  )}
                </div>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                  <span className="font-medium tabular-nums text-marigold">{time}</span>
                  <span className="text-base font-semibold">{softCase(card.title)}</span>
                  {card.subtitle && <span className="text-muted">{card.subtitle}</span>}
                </p>
              </Reveal>
              <Reveal delay={120} className="[direction:ltr] md:col-span-6 md:self-start">
                <p
                  aria-hidden
                  className={`text-stroke text-[26vw] font-light leading-[0.8] tracking-[-0.04em] tabular-nums md:text-[13vw] ${
                    flip ? "md:text-left" : "md:text-right"
                  }`}
                >
                  {time}
                </p>
              </Reveal>
            </article>
          );
        })}
      </div>
    </section>
  );
}
