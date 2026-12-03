import React from "react";

const Ticker = ({ items, className = "bg-brand text-white" }) => {
  const row = [...items, ...items];
  return (
    <div className={`overflow-hidden py-3.5 ${className}`} aria-label={items.join(". ")}>
      <div
        className="flex w-max animate-marquee items-center gap-8 hover:[animation-play-state:paused]"
        aria-hidden="true"
      >
        {row.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-8 whitespace-nowrap font-display text-lg font-bold tracking-tight sm:text-xl"
          >
            {item}
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
          </span>
        ))}
      </div>
    </div>
  );
};

export default Ticker;
