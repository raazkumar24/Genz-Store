import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";
import { softCase } from "../home/useHeroConfig";
import { optimiseImage, toneFor } from "./adapt";
import { useScrollValue } from "./useScroll";
import Magnetic from "../ui/Magnetic";

const COUNT_WORDS = ["zero", "one", "two", "three", "four", "five", "six"];

/** Admin hero slides presented as scroll-switched "moods". */
export default function Moods({ slides = [] }) {
  const moods = slides.filter((s) => s?.image).slice(0, 5);
  const count = moods.length;
  const [ref, active] = useScrollValue((p) => Math.max(0, Math.min(count - 1, Math.floor(p * count))), 0);
  if (!count) return null;

  const mood = moods[active];
  const word = (s) => softCase(s.tag || s.badge || "Mood").split(/\s+/)[0];

  return (
    <section ref={ref} className="relative font-outfit" style={{ height: `${moods.length * 90 + 10}vh` }}>
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <p
          key={word(mood)}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 animate-fade text-center text-[26vw] font-black uppercase leading-none tracking-[-0.05em] text-ink/[0.045] md:text-[18vw]"
        >
          {word(mood)}
        </p>

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-4 px-5 pt-16 sm:gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-12 md:px-10">
          <div className="text-center md:text-left">
            <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted sm:mb-3">Style it up</p>
            <h2 className="text-[clamp(2rem,9vw,2.25rem)] font-semibold leading-[0.95] tracking-tight md:text-6xl">
              One drop,
              <br />
              {COUNT_WORDS[moods.length] || moods.length} moods
            </h2>
            <p className="mx-auto mt-4 hidden max-w-[260px] text-sm leading-relaxed text-muted md:mx-0 md:block">
              Every piece is cut to play with the others. Keep scrolling to switch the vibe.
            </p>
          </div>

          <div className="relative mx-auto aspect-[3/4] w-[min(60vw,30svh)] md:w-[min(26vw,46vh)]">
            {moods.map((m, i) => {
              const offset = i - active;
              return (
                <Link
                  key={m.id || i}
                  to={m.primaryLink || "/new-arrivals"}
                  tabIndex={offset === 0 ? 0 : -1}
                  aria-label={softCase(m.title)}
                  data-cursor="Shop"
                  className="absolute inset-0 overflow-hidden rounded-[22px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.4)] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] will-change-transform"
                  style={{
                    backgroundColor: toneFor(i + 2).backdrop,
                    opacity: offset === 0 ? 1 : 0,
                    transform: `translateY(${offset * 40}px) rotate(${offset === 0 ? -2 : offset * 6}deg) scale(${
                      offset === 0 ? 1 : 0.92
                    })`,
                    zIndex: 5 - Math.abs(offset),
                    pointerEvents: offset === 0 ? "auto" : "none",
                  }}
                >
                  <img src={optimiseImage(formatHeroImageUrl(m.image), 900)} alt="" loading="lazy" decoding="async" className="size-full object-contain" />
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-3 sm:gap-5 md:items-start">
            <ol className="flex flex-wrap justify-center gap-2 md:flex-col md:gap-3">
              {moods.map((m, i) => (
                <li
                  key={m.id || i}
                  className={`flex items-center gap-3 rounded-full px-3 py-1 text-sm transition-colors duration-300 md:px-0 md:py-0 md:text-2xl ${
                    i === active ? "bg-ink font-semibold text-white md:bg-transparent md:text-ink" : "text-ink/35"
                  }`}
                >
                  <span className="hidden text-xs tabular-nums md:inline">0{i + 1}</span>
                  {word(m)}
                </li>
              ))}
            </ol>
            <div key={active} className="animate-rise text-center md:text-left">
              <p className="text-lg font-semibold leading-tight">{softCase(mood.title)}</p>
              {mood.specDetail && (
                <div className="hidden sm:block">
                  <p className="mt-1 line-clamp-3 max-w-[280px] text-sm text-muted">{mood.specDetail}</p>
                </div>
              )}
              <Magnetic className="mt-3">
                <Link
                  to={mood.primaryLink || "/new-arrivals"}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand"
                >
                  {softCase(mood.primaryCta || "Shop the look")} <ArrowUpRight size={15} />
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
