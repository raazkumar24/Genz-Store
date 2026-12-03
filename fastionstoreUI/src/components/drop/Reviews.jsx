import React from "react";
import { Star } from "lucide-react";
import { coverImage, displayName, primaryCategory, toneForProduct } from "./adapt";
import Reveal from "../ui/Reveal";

// Editorial testimonials, matched to a live product by category keyword.
const QUOTES = [
  { match: "hoodies", name: "Aarav K.", city: "Delhi", quote: "Finally a hoodie that keeps its shape after ten washes." },
  { match: "tees", name: "Meher T.", city: "Chandigarh", quote: "Thick enough to wear on its own and boxy in the best way. Third one in my bag." },
  { match: "bottoms", name: "Ishaan R.", city: "Bengaluru", quote: "Every pocket actually gets used. Perfectly baggy, never sloppy." },
  { match: "jackets", name: "Kabir S.", city: "Pune", quote: "Got stopped twice on the metro by people asking where it's from." },
  { match: "accessories", name: "Sana M.", city: "Mumbai", quote: "Fits my laptop, charger and snacks, and the strap doesn't dig in." },
];

export default function Reviews({ products, onOpen }) {
  if (!products.length) return null;
  const used = new Set();
  const cards = QUOTES.map((q) => {
    let index = products.findIndex(
      (p, i) => !used.has(i) && primaryCategory(p).toLowerCase() === q.match,
    );
    if (index < 0) return null;
    used.add(index);
    return { ...q, index, product: products[index] };
  }).filter(Boolean);
  if (!cards.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 font-outfit md:px-10 md:py-28">
      <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
        <Reveal className="md:sticky md:top-28 md:self-start">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-muted">Worn & reviewed</p>
          <h2 className="font-outfit text-4xl font-semibold leading-[0.95] tracking-tight md:text-6xl">
            The group chat
            <br />
            approves
          </h2>
          <p className="mt-5 max-w-[280px] text-sm text-muted">What people say once the drop lands on their doorstep.</p>
        </Reveal>

        <div className="flex flex-col pb-[14vh]">
          {cards.map((r, i) => (
            <div
              key={r.name}
              className="sticky"
              style={{
                top: "104px",
                zIndex: i + 1,
                marginBottom: i < cards.length - 1 ? "20vh" : 0,
              }}
            >
              <figure
                className="flex min-h-[188px] gap-4 rounded-[24px] p-4 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.35)] ring-1 ring-black/5 md:min-h-[224px] md:gap-6 md:p-5"
                style={{ backgroundColor: toneForProduct(r.product).tint }}
              >
                <button
                  type="button"
                  onClick={() => onOpen(r.index)}
                  aria-label={`Quick view ${displayName(r.product)}`}
                  className="w-24 shrink-0 overflow-hidden rounded-[14px] md:w-36"
                  style={{ backgroundColor: toneForProduct(r.product).backdrop }}
                >
                  <img src={coverImage(r.product)} alt="" className="aspect-[4/5] size-full object-cover" />
                </button>
                <div className="flex flex-col justify-center py-1">
                  <span className="flex gap-0.5 text-marigold" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }, (_, s) => (
                      <Star key={s} size={14} fill="currentColor" strokeWidth={0} />
                    ))}
                  </span>
                  <blockquote className="mt-2 text-lg font-normal leading-snug tracking-tight md:text-2xl">
                    “{r.quote}”
                  </blockquote>
                  <figcaption className="mt-3 text-xs text-muted">
                    <span className="font-semibold text-ink">{r.name}</span> · {r.city} · bought the {displayName(r.product)}
                  </figcaption>
                </div>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
