import React from "react";

const ITEMS = [
  { title: "Ships in 24–48h", body: "Dispatched fast, tracked to your door." },
  { title: "Heavyweight cotton", body: "240–380 GSM, bio-washed and pre-shrunk." },
  { title: "14-day exchange", body: "Wrong size? Doorstep pickup, no drama." },
  { title: "Free over ₹999", body: "Free shipping on every order above ₹999." },
];

/**
 * Service promises, set as a simple ruled table rather than icon cards.
 */
export const HeroTrustStrip = () => (
  <div className="w-full border-y border-[var(--color-text)]">
    <div className="mx-auto max-w-[1400px] grid grid-cols-2 lg:grid-cols-4">
      {ITEMS.map((item, i) => (
        <div
          key={item.title}
          className={`px-4 sm:px-6 lg:px-10 py-5 sm:py-6 border-[var(--color-text)] ${i % 2 === 0 ? "border-r" : "lg:border-r"} ${i < 2 ? "border-b lg:border-b-0" : ""} ${i === 3 ? "lg:border-r-0" : ""}`}
        >
          <p className="text-[14px] sm:text-[15px] font-bold">{item.title}</p>
          <p className="mt-1 text-[12px] sm:text-[13px] text-[var(--color-text-muted)] leading-snug">{item.body}</p>
        </div>
      ))}
    </div>
  </div>
);

export default HeroTrustStrip;
