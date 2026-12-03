import React from "react";
import { ArrowUpRight, Heart, Star } from "lucide-react";
import { formatPrice, getPricing, onImageError } from "../../utils/product";
import { coverImage, displayName, primaryCategory, toneFor, toneForProduct } from "./adapt";
import Reveal from "../ui/Reveal";

// Editorial testimonials, matched to a live product by category keyword.
const QUOTES = [
  { match: "hoodies", name: "Aarav K.", city: "Delhi", time: "9:12 pm", likes: 6, quote: "Finally a hoodie that keeps its shape after ten washes." },
  { match: "tees", name: "Meher T.", city: "Chandigarh", time: "9:14 pm", likes: 9, quote: "Thick enough to wear on its own and boxy in the best way. Third one in my bag." },
  { match: "bottoms", name: "Ishaan R.", city: "Bengaluru", time: "9:15 pm", likes: 4, quote: "Every pocket actually gets used. Perfectly baggy, never sloppy." },
  { match: "jackets", name: "Kabir S.", city: "Pune", time: "9:21 pm", likes: 7, quote: "Got stopped twice on the metro by people asking where it's from." },
  { match: "accessories", name: "Sana M.", city: "Mumbai", time: "9:24 pm", likes: 5, quote: "Fits my laptop, charger and snacks, and the strap doesn't dig in." },
];

/** Pair each quote with a product: same category first, otherwise any piece not used yet. */
function pairQuotes(products) {
  const used = new Set();
  const take = (i) => (used.add(i), i);
  return QUOTES.map((q) => {
    let index = products.findIndex((p, i) => !used.has(i) && primaryCategory(p).toLowerCase() === q.match);
    if (index < 0) index = products.findIndex((_, i) => !used.has(i));
    return index < 0 ? null : { ...q, index: take(index), product: products[index] };
  }).filter(Boolean);
}

const initials = (name) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .replace(/\W/g, "")
    .slice(0, 2);

/** "The group chat approves": reviews told as a group chat, each message carrying the piece it's about. */
export default function Reviews({ products, onOpen }) {
  if (!products.length) return null;
  const messages = pairQuotes(products);
  if (!messages.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 font-outfit md:px-10 md:py-28">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <Reveal className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-muted">Worn & reviewed</p>
          <h2 className="text-[clamp(2.5rem,10vw,3rem)] font-semibold leading-[0.95] tracking-tight md:text-6xl">
            The group chat
            <br />
            <span className="font-bold uppercase tracking-[-0.03em]">approves</span>
          </h2>
          <p className="mt-5 max-w-[320px] text-sm leading-relaxed text-muted">
            What people say once the drop lands on their doorstep. Tap a piece to see it up close.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <div>
              <p className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold tabular-nums tracking-tight">4.9</span>
                <span className="flex gap-0.5 text-marigold" aria-label="4.9 out of 5 stars">
                  {Array.from({ length: 5 }, (_, s) => (
                    <Star key={s} size={15} fill="currentColor" strokeWidth={0} />
                  ))}
                </span>
              </p>
              <p className="mt-1 text-xs text-muted">from 142 verified orders</p>
            </div>
            <div className="flex -space-x-2" aria-hidden>
              {messages.slice(0, 4).map((m, i) => (
                <span
                  key={m.name}
                  className="grid size-10 place-items-center rounded-full text-xs font-semibold text-white ring-2 ring-canvas"
                  style={{ backgroundColor: toneFor(i + 1).backdrop }}
                >
                  {initials(m.name)}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* The chat window */}
        <Reveal delay={100} className="min-w-0 lg:max-w-[580px] lg:justify-self-end">
          <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-extrabold tracking-[-0.04em] text-white">
                G<span className="text-brand">.</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Off days squad</p>
                <p className="truncate text-xs text-muted">{messages.map((m) => m.name.split(" ")[0]).join(", ")}</p>
              </div>
              <span className="flex items-center gap-1.5 text-[11px] text-muted">
                <span className="size-2 rounded-full bg-green-500" /> {messages.length} online
              </span>
            </div>

            <ol className="flex flex-col gap-4 bg-canvas/60 px-3.5 py-5 sm:px-6 sm:py-6">
              <li className="self-center rounded-full bg-white px-3 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                Friday, after the drop
              </li>
              {messages.map((m, i) => (
                <Reveal as="li" key={m.name} delay={(i % 3) * 140} className="flex items-end gap-2.5">
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white"
                    style={{ backgroundColor: toneFor(i + 1).backdrop }}
                    aria-hidden
                  >
                    {initials(m.name)}
                  </span>
                  <figure className="min-w-0 max-w-[88%] sm:max-w-[80%]">
                    <figcaption className="mb-1 pl-1 text-[11px] text-muted">
                      <span className="font-semibold text-ink">{m.name}</span> · {m.city}
                    </figcaption>
                    <div className="relative rounded-[20px] rounded-bl-md bg-white p-2.5 shadow-[0_8px_24px_-16px_rgba(0,0,0,0.35)] sm:p-3">
                      <blockquote className="px-1 pt-0.5 text-[15px] leading-snug tracking-tight">{m.quote}</blockquote>
                      <ProductAttachment product={m.product} onOpen={() => onOpen(m.index)} />
                      <span className="mt-1 block pr-1 text-right text-[10px] tabular-nums text-muted">{m.time}</span>
                      <span className="absolute -bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold shadow-sm ring-1 ring-black/5">
                        <Heart size={10} className="fill-brand text-brand" /> {m.likes}
                      </span>
                    </div>
                  </figure>
                </Reveal>
              ))}

              {/* Someone's always about to reply */}
              <Reveal as="li" delay={280} className="flex items-center gap-2.5">
                <span className="size-8 shrink-0" />
                <span className="flex items-center gap-1 rounded-full bg-white px-3.5 py-2.5 shadow-[0_8px_24px_-16px_rgba(0,0,0,0.35)]">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="size-1.5 animate-[typing_1.2s_ease-in-out_infinite] rounded-full bg-ink/40"
                      style={{ animationDelay: `${d * 160}ms` }}
                    />
                  ))}
                </span>
                <span className="text-[11px] text-muted">you're next</span>
              </Reveal>
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** The piece a message is about, shown like a shared link card inside the bubble. */
function ProductAttachment({ product, onOpen }) {
  const tone = toneForProduct(product);
  const { final } = getPricing(product);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Quick view ${displayName(product)}`}
      className="group mt-2.5 flex w-full items-center gap-2.5 rounded-2xl p-1.5 pr-2 text-left transition-colors"
      style={{ backgroundColor: tone.tint }}
    >
      <span className="h-12 w-10 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: tone.backdrop }}>
        <img
          src={coverImage(product, 160)}
          alt=""
          loading="lazy"
          onError={onImageError}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{displayName(product)}</span>
        <span className="block text-xs tabular-nums text-ink/60">{formatPrice(final)}</span>
      </span>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white transition-colors group-hover:bg-ink group-hover:text-white">
        <ArrowUpRight size={14} />
      </span>
    </button>
  );
}
