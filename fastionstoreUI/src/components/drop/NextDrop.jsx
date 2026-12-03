import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../ui/Reveal";

const nextFriday6pm = (now) => {
  const d = new Date(now);
  d.setHours(18, 0, 0, 0);
  d.setDate(d.getDate() + ((5 - now.getDay() + 7) % 7));
  if (d <= now) d.setDate(d.getDate() + 7);
  return d;
};

export default function NextDrop() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = Math.max(0, nextFriday6pm(now) - now);
  const parts = [
    { label: "Days", value: Math.floor(diff / 864e5), tone: "bg-marigold text-white" },
    { label: "Hours", value: Math.floor(diff / 36e5) % 24, tone: "bg-white" },
    { label: "Mins", value: Math.floor(diff / 6e4) % 60, tone: "bg-sky text-white" },
    { label: "Secs", value: Math.floor(diff / 1e3) % 60, tone: "bg-white" },
  ];

  return (
    <section className="px-5 py-20 font-outfit md:py-28">
      <Reveal className="mx-auto flex max-w-xl flex-col items-center text-center">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Next drop</p>
        <h2 className="mt-2 font-outfit text-5xl font-extralight italic tracking-tight text-ink/40 md:text-6xl">
          Friday, 6pm
        </h2>
        <div className="mt-8 flex gap-2 sm:gap-2.5 md:gap-3" role="timer" aria-live="off">
          {parts.map((p, i) => (
            <div
              key={p.label}
              className={`flex w-[clamp(60px,18vw,72px)] flex-col items-center rounded-2xl py-3 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.35)] md:w-[88px] ${p.tone}`}
              style={{ transform: `rotate(${[-3, 1.5, -1.5, 3][i]}deg)` }}
            >
              <span className="text-[clamp(1.75rem,8vw,2.25rem)] font-medium tabular-nums md:text-5xl">{String(p.value).padStart(2, "0")}</span>
              <span className="text-[10px] uppercase tracking-[0.15em] opacity-70">{p.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-[320px] text-sm text-muted">
          New pieces, made once. Make an account so your bag and wishlist are ready when they go live.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link
            to="/register"
            className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.03]"
          >
            Create account
          </Link>
          <Link
            to="/new-arrivals"
            className="rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
          >
            Shop new arrivals
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
