import React from "react";
import { coverImage } from "./adapt";

const WORDS = ["No seasons", "New every Friday", "Free shipping over ₹999", "Small runs only"];

export default function Marquee({ products }) {
  const images = products.map((p) => coverImage(p, 240));
  const row = [...WORDS, ...WORDS];
  return (
    <section className="overflow-hidden py-10 font-outfit md:py-16" aria-label={WORDS.join(". ")}>
      <div className="flex w-max animate-marquee" aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {row.map((text, i) => (
              <span
                key={i}
                className="flex items-center whitespace-nowrap text-[14vw] font-bold uppercase leading-none tracking-[-0.03em] md:text-[7.5vw]"
              >
                <span className="px-[0.25em]">{text}</span>
                <span className="inline-block h-[0.62em] w-[1.15em] overflow-hidden rounded-full bg-ink/10">
                  {images.length > 0 && (
                    <img src={images[i % images.length]} alt="" className="size-full object-cover" />
                  )}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
