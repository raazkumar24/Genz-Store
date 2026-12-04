import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../ui/Reveal";
import Magnetic from "../ui/Magnetic";
import { DEFAULT_NEXT_DROP } from "../../services/heroShowcaseService";

const nextWeeklyDrop = (now, targetDay = 5, timeStr = "18:00") => {
  const [hh, mm] = String(timeStr || "18:00")
    .split(":")
    .map((n) => parseInt(n, 10));
  const hours = Number.isFinite(hh) ? hh : 18;
  const mins = Number.isFinite(mm) ? mm : 0;
  const day = Number.isFinite(Number(targetDay)) ? Number(targetDay) : 5;

  const d = new Date(now);
  d.setHours(hours, mins, 0, 0);
  d.setDate(d.getDate() + ((day - now.getDay() + 7) % 7));
  if (d <= now) d.setDate(d.getDate() + 7);
  return d;
};

const getTargetDate = (now, cfg) => {
  if (cfg.targetMode === "custom" && cfg.customTargetIso) {
    const parsed = new Date(cfg.customTargetIso);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return nextWeeklyDrop(now, cfg.dropDay, cfg.dropTime);
};

const ActionLink = ({ to, className, children }) =>
  String(to || "").startsWith("#") ? (
    <a href={to} className={className}>
      {children}
    </a>
  ) : (
    <Link to={to || "/new-arrivals"} className={className}>
      {children}
    </Link>
  );

export default function NextDrop({ config }) {
  const cfg = { ...DEFAULT_NEXT_DROP, ...(config || {}) };
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (cfg.enabled === false) return null;

  const target = getTargetDate(now, cfg);
  const diff = Math.max(0, target - now);
  const parts = [
    { label: "Days", value: Math.floor(diff / 864e5), tone: "bg-marigold text-white" },
    { label: "Hours", value: Math.floor(diff / 36e5) % 24, tone: "bg-white" },
    { label: "Mins", value: Math.floor(diff / 6e4) % 60, tone: "bg-sky text-white" },
    { label: "Secs", value: Math.floor(diff / 1e3) % 60, tone: "bg-white" },
  ];

  return (
    <section className="px-5 py-20 font-outfit md:py-28">
      <Reveal className="mx-auto flex max-w-xl flex-col items-center text-center">
        {cfg.eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{cfg.eyebrow}</p>
        )}
        {cfg.heading && (
          <h2 className="mt-2 font-outfit text-5xl font-extralight italic tracking-tight text-ink/40 md:text-6xl">
            {cfg.heading}
          </h2>
        )}
        <div className="mt-8 flex gap-2 sm:gap-2.5 md:gap-3" role="timer" aria-live="off">
          {parts.map((p, i) => (
            <div
              key={p.label}
              className={`flex w-[clamp(60px,18vw,72px)] flex-col items-center rounded-2xl py-3 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.35)] md:w-[88px] ${p.tone}`}
              style={{ transform: `rotate(${[-3, 1.5, -1.5, 3][i]}deg)` }}
            >
              <span className="text-[clamp(1.75rem,8vw,2.25rem)] font-medium tabular-nums md:text-5xl">
                {String(p.value).padStart(2, "0")}
              </span>
              <span className="text-[10px] uppercase tracking-[0.15em] opacity-70">{p.label}</span>
            </div>
          ))}
        </div>
        {cfg.description && (
          <p className="mt-8 max-w-[320px] text-sm text-muted">{cfg.description}</p>
        )}
        {(cfg.primaryCta || cfg.secondaryCta) && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {cfg.primaryCta && (
              <Magnetic>
                <ActionLink
                  to={cfg.primaryLink || "/register"}
                  className="inline-block rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand"
                >
                  {cfg.primaryCta}
                </ActionLink>
              </Magnetic>
            )}
            {cfg.secondaryCta && (
              <Magnetic>
                <ActionLink
                  to={cfg.secondaryLink || "/new-arrivals"}
                  className="inline-block rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
                >
                  {cfg.secondaryCta}
                </ActionLink>
              </Magnetic>
            )}
          </div>
        )}
      </Reveal>
    </section>
  );
}
