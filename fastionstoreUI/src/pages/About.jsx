import React from "react";
import { Link } from "react-router-dom";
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

const About = () => (
  <div className="pb-8">
    {/* Hero */}
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[36px] bg-butter">
        <div className="stagger-in relative z-10 px-6 pb-0 pt-10 sm:px-10 sm:pt-14 lg:max-w-[52%] lg:pb-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-bold backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Our story
          </span>
          <h1 className="mt-5 font-display text-[44px] font-extrabold leading-[0.92] tracking-[-0.045em] sm:text-7xl">
            Born on the street. <span className="text-outline-primary">Built to last.</span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/70 sm:text-base">
            GenZ Store runs on one rule: heavyweight, architectural streetwear in 280 to 400 GSM
            fabric that never cuts corners.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/new-arrivals"
              className="group inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-bold text-white transition hover:bg-brand"
            >
              Shop new drops
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink transition group-hover:translate-x-0.5">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link
              to="/contact"
              className="rounded-full border border-ink/15 bg-white/50 px-5 py-3 text-sm font-bold backdrop-blur transition hover:bg-white"
            >
              Talk to us
            </Link>
          </div>
        </div>
        <img
          src="/models/squad_5_models.png"
          alt="The GenZ crew in heavyweight streetwear"
          className="pointer-events-none relative mt-6 h-[300px] w-full object-contain object-bottom sm:h-[420px] lg:absolute lg:bottom-0 lg:right-0 lg:mt-0 lg:h-[92%] lg:w-[54%]"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className={`rounded-[24px] p-5 sm:p-6 ${s.tone}`}>
            <p className="font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              {s.value}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink/65">{s.label}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Story */}
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
          The heavyweight thesis
        </p>
        <h2 className="mt-3 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-5xl">
          Anti fast fashion. <span className="text-outline-primary">Pro structure.</span>
        </h2>
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/75">
          <p>
            Mass-market fashion is hooked on cheap 140 GSM poly-blends — tees built to curl at the
            collar and pill after two washes. We don’t do that.
          </p>
          <p>
            Every drop is custom-knitted in India from{" "}
            <b className="text-ink">280 to 400 GSM, 100% combed organic cotton</b>, with relaxed
            drop-shoulder patterns, twin-needle hems and ribbed collars that keep their shape.
          </p>
          <p>
            Oversized acid-wash tee, fleece hoodie or multi-pocket cargo — we make uniforms for
            people who let their silhouette do the talking.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/collections/oversized-tees"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-brand"
          >
            Explore oversized tees <ArrowRight size={15} />
          </Link>
          <Link
            to="/sale"
            className="rounded-full border border-ink/15 px-5 py-3 text-sm font-bold transition hover:bg-white"
          >
            Shop the sale
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">
          <div className="h-64 overflow-hidden rounded-[28px] bg-lilac sm:h-80">
            <img
              src="/models/model2.png"
              alt="Heavyweight oversized fit"
              className="h-full w-full object-contain object-bottom pt-4"
            />
          </div>
          <div className="rounded-[24px] bg-ink p-5 text-white">
            <p className="font-display text-3xl font-extrabold tracking-[-0.04em] text-brand">
              280+ GSM
            </p>
            <p className="mt-1 text-sm text-white/60">Our heavyweight baseline</p>
          </div>
        </div>
        <div className="space-y-3 pt-10">
          <div className="rounded-[24px] bg-mint p-5">
            <p className="font-display text-3xl font-extrabold tracking-[-0.04em]">100%</p>
            <p className="mt-1 text-sm text-ink/65">Pre-shrunk & enzyme washed</p>
          </div>
          <div className="h-64 overflow-hidden rounded-[28px] bg-cloud sm:h-80">
            <img
              src="/models/model3.png"
              alt="Hoodie and cargo details"
              className="h-full w-full object-contain object-bottom pt-4"
            />
          </div>
        </div>
      </div>
    </section>

    {/* Comparison */}
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-[32px] bg-white p-5 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Side by side</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              Fast fashion vs. <span className="text-outline-primary">the GenZ standard</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted">
            What actually separates a throwaway tee from one you keep wearing for years.
          </p>
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <div className="rounded-[24px] bg-canvas p-6">
            <p className="text-sm font-bold text-muted">Regular fast fashion</p>
            <ul className="mt-4 space-y-3">
              {FAST.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-ink/70">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blush text-red-700">
                    <X size={12} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[24px] bg-ink p-6 text-white">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-brand">GenZ heavyweight</p>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold">
                Built to last
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {OURS.map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-white/85">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* Pillars */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-8 max-w-xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
          Our quality benchmark
        </p>
        <h2 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
          The four <span className="text-outline-primary">pillars</span>
        </h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(({ icon: Icon, title, text, tone }, i) => (
          <div key={title} className="flex flex-col rounded-[28px] bg-white p-6">
            <div className="flex items-center justify-between">
              <span className={`grid h-12 w-12 place-items-center rounded-full ${tone}`}>
                <Icon size={20} />
              </span>
              <span className="font-display text-sm font-bold text-muted">0{i + 1}</span>
            </div>
            <h3 className="mt-8 font-display text-xl font-extrabold tracking-[-0.02em]">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[32px] bg-brand px-6 py-12 text-white sm:px-12 sm:py-16">
        <span className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/10" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-xl font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-5xl">
              Ready to upgrade your rotation?
            </h2>
            <p className="mt-3 max-w-md text-white/80">
              Limited drops every Friday, with express dispatch across India.
            </p>
          </div>
          <Link
            to="/new-arrivals"
            className="group inline-flex shrink-0 items-center gap-3 self-start rounded-full bg-white py-2 pl-6 pr-2 text-sm font-bold text-ink transition hover:bg-ink hover:text-white md:self-auto"
          >
            Shop new in
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition group-hover:bg-white group-hover:text-ink">
              <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  </div>
);

export default About;
