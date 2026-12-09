import React from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import PageHero from "../components/PageHero";
import { coverImage, toneForProduct } from "../components/drop/adapt";
import { ArrowRight, Check, Compass, Layers, Paintbrush, RotateCcw, X } from "lucide-react";

const STATS = [
  { value: "280–400", label: "GSM combed cotton", tone: "bg-cloud" },
  { value: "Boxy", label: "Drop-shoulder cut", tone: "bg-lilac" },
  { value: "0%", label: "Synthetic blend", tone: "bg-mint" },
  { value: "India", label: "Ethically milled", tone: "bg-blush" },
];

const FAST = [
  "140–160 GSM lightweight poly-cotton blends",
  "Collars curl and sag after 2–3 home washes",
  "Flimsy, clingy drape that collapses on your frame",
  "Plastisol rubber prints that crack and peel",
];

const OURS = [
  "280–400 GSM 100% combed ring-spun organic cotton",
  "1.2-inch lycra-reinforced, anti-sag ribbed neckline",
  "Boxy drape that holds its structured silhouette",
  "High-density, crack-resistant discharge screenprints",
];

const PILLARS = [
  {
    icon: Layers,
    title: "280–400 GSM yarn",
    text: "Dense, structured cotton that gives every piece an unmistakable, substantial hand-feel.",
    tone: "bg-cloud",
  },
  {
    icon: Compass,
    title: "Slouchy boxy cut",
    text: "Drop-shoulder seams, a wider chest and calibrated lengths for the signature silhouette.",
    tone: "bg-lilac",
  },
  {
    icon: Paintbrush,
    title: "Prints that last",
    text: "High-density, crack-resistant pigments that survive real, everyday wear.",
    tone: "bg-butter",
  },
  {
    icon: RotateCcw,
    title: "14-day free exchange",
    text: "Doorstep reverse pickup across 26,000+ pincodes, so your fit is always right.",
    tone: "bg-mint",
  },
];

const About = () => {
  const { products } = useProducts();
  const story = products.slice(0, 2);

  return (
    <div className="pb-8 font-outfit">
      <PageHero
        crumbs={["About"]}
        eyebrow="Our story"
        title="Born on the street."
        accent="Built to last"
        description="GenZ Store runs on one rule: heavyweight, architectural streetwear in 280 to 400 GSM fabric that never cuts corners."
        products={products}
        productOffset={4}
      >
        <div className="flex flex-wrap gap-2">
          <Link
            to="/new-arrivals"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            Shop new drops <ArrowRight size={15} />
          </Link>
          <Link
            to="/contact"
            className="rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
          >
            Talk to us
          </Link>
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 pt-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`rounded-[22px] p-5 shadow-[0_18px_36px_-26px_rgba(0,0,0,0.35)] transition-transform duration-500 hover:!rotate-0 sm:p-6 ${s.tone}`}
              style={{ transform: `rotate(${[-1.5, 1, -1, 1.5][i % 4]}deg)` }}
            >
              <p className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{s.value}</p>
              <p className="mt-1 text-sm text-ink/65">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">The heavyweight thesis</p>
          <h2 className="mt-2">
            <span className="block text-2xl font-light tracking-tight md:text-3xl">Anti fast fashion.</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">Pro structure</span>
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/70">
            <p>
              Mass-market fashion is hooked on cheap 140 GSM poly-blends — tees built to curl at the collar and pill
              after two washes. We don’t do that.
            </p>
            <p>
              Every drop is custom-knitted in India from <b className="font-semibold text-ink">280 to 400 GSM, 100% combed organic cotton</b>,
              with relaxed drop-shoulder patterns, twin-needle hems and ribbed collars that keep their shape.
            </p>
            <p>
              Oversized acid-wash tee, fleece hoodie or multi-pocket cargo — we make uniforms for people who let their
              silhouette do the talking.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              to="/collections/oversized-tees"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-transform hover:scale-105"
            >
              Explore oversized tees <ArrowRight size={15} />
            </Link>
            <Link to="/sale" className="rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white">
              Shop the sale
            </Link>
          </div>
        </div>
        <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
          {[0, 1].map((k) => {
            const p = story[k];
            const src = p
              ? coverImage(p, 640)
              : k
                ? "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088755/clothing_store_products/ph2uzjgyhjneushkxijh.png"
                : "https://res.cloudinary.com/jjnebbsj/image/upload/v1793071314/clothing_store_products/jwxuxf8ducjotbuypppa.png";
            const tone = p ? toneForProduct(p) : { backdrop: k ? "#cfe3ff" : "#e2d6ff" };
            return (
              <div key={k} className={k ? "pt-14" : ""}>
                <div
                  className="aspect-[3/4] overflow-hidden rounded-[22px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]"
                  style={{ backgroundColor: tone.backdrop, transform: `rotate(${k ? 3 : -3}deg)` }}
                >
                  <img src={src} alt="" loading="lazy" className="size-full object-cover" />
                </div>
                <div className={`mt-4 rounded-[18px] p-4 ${k ? "bg-mint" : "bg-ink text-white"}`}>
                  <p className={`text-2xl font-semibold tracking-tight ${k ? "" : "text-brand"}`}>{k ? "100%" : "280+ GSM"}</p>
                  <p className={`text-xs ${k ? "text-ink/65" : "text-white/60"}`}>
                    {k ? "Pre-shrunk & enzyme washed" : "Our heavyweight baseline"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2>
            <span className="block text-2xl font-light tracking-tight md:text-3xl">Fast fashion vs.</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">The GenZ standard</span>
          </h2>
          <p className="max-w-sm text-sm text-muted">What actually separates a throwaway tee from one you keep wearing for years.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-[24px] bg-white p-6 md:p-8">
            <p className="text-sm font-medium text-muted">Regular fast fashion</p>
            <ul className="mt-5 space-y-3.5">
              {FAST.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-ink/65">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-blush text-red-700">
                    <X size={12} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[24px] bg-ink p-6 text-white md:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-brand">GenZ heavyweight</p>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium">Built to last</span>
            </div>
            <ul className="mt-5 space-y-3.5">
              {OURS.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-white/85">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Our quality benchmark</p>
        <h2 className="mt-2">
          <span className="block text-2xl font-light tracking-tight md:text-3xl">The four</span>
          <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">Pillars</span>
        </h2>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, text, tone }, i) => (
            <div key={title} className="relative pt-10">
              <span aria-hidden className="text-stroke absolute -top-2 left-0 text-[72px] font-light leading-none tabular-nums opacity-40">
                0{i + 1}
              </span>
              <span className={`relative grid size-12 place-items-center rounded-full ${tone}`}>
                <Icon size={20} />
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-14 text-white sm:px-12 sm:py-16">
          <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <h2>
              <span className="block text-2xl font-light tracking-tight md:text-3xl">Ready to upgrade</span>
              <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">Your rotation?</span>
              <span className="mt-4 block max-w-md text-sm font-normal text-white/65">
                Limited drops every Friday, with express dispatch across India.
              </span>
            </h2>
            <Link
              to="/new-arrivals"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-6 py-3 text-sm font-medium text-ink transition-transform hover:scale-105 md:self-auto"
            >
              Shop new in <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
