import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";
import ProductFilters, { applyProductFilters } from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import PageHero from "../components/PageHero";
import FaqList from "../components/ui/FaqList";

const initialFilters = {
  searchQuery: "",
  category: "all",
  gender: "all",
  priceRange: "all",
  size: "all",
  color: "all",
  inStockOnly: false,
  onSaleOnly: false,
  sortBy: "discount-desc",
};

const COUPONS = [
  { code: "SUMMER20", discount: "Extra 20% off", condition: "Min order ₹1,499", tone: "bg-butter" },
  {
    code: "BLOWOUT500",
    discount: "Flat ₹500 off",
    condition: "Min order ₹2,499",
    tone: "bg-lilac",
  },
  {
    code: "FREESHIP",
    discount: "Free express shipping",
    condition: "All prepaid orders",
    tone: "bg-mint",
  },
];

const TABS = [
  {
    id: "all",
    label: "All deals",
    patch: { category: "all", priceRange: "all", sortBy: "discount-desc" },
  },
  { id: "under999", label: "Under ₹999", patch: { category: "all", priceRange: "under-999" } },
  { id: "tees", label: "Tees", patch: { category: "oversized-tees", priceRange: "all" } },
  { id: "hoodies", label: "Hoodies", patch: { category: "hoodies", priceRange: "all" } },
  { id: "cargos", label: "Cargos", patch: { category: "cargos", priceRange: "all" } },
];

const FAQS = [
  {
    q: "Can I exchange or return sale items?",
    a: "Yes — every sale piece comes with our standard 14-day doorstep exchange and return for size or defect concerns.",
  },
  {
    q: "How do I apply a coupon code?",
    a: "Tap “Copy” on any coupon above and paste it into the promo box in your bag before you check out.",
  },
  {
    q: "Are sale products first-quality?",
    a: "Absolutely. These are original heavyweight pieces from past drops and seasonal excess stock — same quality, lower price.",
  },
  {
    q: "How fast will my order arrive?",
    a: "Orders are dispatched within 24–48 hours, with standard delivery in 3–5 business days across India.",
  },
];

// Rolling 3-day countdown so the timer never hits zero
const nextDeadline = () => {
  const cycle = 3 * 24 * 3600 * 1000;
  return Math.ceil(Date.now() / cycle) * cycle;
};

const useCountdown = () => {
  const [left, setLeft] = useState(() => nextDeadline() - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(nextDeadline() - Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor(left / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
};

const Sale = () => {
  const { products, loading } = useProducts();
  const { addToast } = useToast();
  const [filters, setFilters] = useState(initialFilters);
  const [tab, setTab] = useState("all");
  const [copied, setCopied] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const time = useCountdown();

  const base = useMemo(() => {
    const sale = products.filter(
      (p) => p.isSale || p.variants?.some((v) => v.isSale || Number(v.salePrice) > 0),
    );
    return sale.length > 0 ? sale : products;
  }, [products]);

  const filtered = useMemo(() => applyProductFilters(base, filters), [base, filters]);

  const pickTab = (t) => {
    setTab(t.id);
    setFilters((prev) => ({ ...prev, ...t.patch }));
  };

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard may be blocked in embedded previews */
    }
    setCopied(code);
    addToast(`Code ${code} copied — paste it in your bag`, "success");
    setTimeout(() => setCopied(""), 2000);
  };

  const reset = () => {
    setFilters(initialFilters);
    setTab("all");
  };

  const tiles = [
    ["Days", time.d, "bg-marigold text-white", -3],
    ["Hrs", time.h, "bg-white", 1.5],
    ["Min", time.m, "bg-sky text-white", -1.5],
    ["Sec", time.s, "bg-white", 3],
  ];

  return (
    <div className="w-full font-outfit">
      <PageHero
        crumbs={["Sale"]}
        eyebrow="Sale is live"
        title="Mark"
        accent="Downs"
        description="Past drops and last sizes at their lowest prices. Same heavyweight quality — once they’re gone, they’re gone."
        aside={
          <div className="flex flex-col items-center md:items-end">
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-muted">This round ends in</p>
            <div className="flex gap-2 sm:gap-2.5 lg:gap-3" role="timer" aria-live="off">
              {tiles.map(([label, v, toneClass, rot]) => (
                <div
                  key={label}
                  className={`flex w-[clamp(60px,17vw,72px)] flex-col items-center rounded-2xl py-3 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.35)] md:w-[68px] lg:w-[92px] ${toneClass}`}
                  style={{ transform: `rotate(${rot}deg)` }}
                >
                  <span className="text-[clamp(1.75rem,8vw,2.25rem)] font-medium tabular-nums lg:text-5xl">{String(v).padStart(2, "0")}</span>
                  <span className="text-[10px] uppercase tracking-[0.15em] opacity-70">{label}</span>
                </div>
              ))}
            </div>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-7xl px-5 pt-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {COUPONS.map((c, i) => (
            <button
              key={c.code}
              type="button"
              onClick={() => copy(c.code)}
              className={`group relative flex items-center justify-between gap-4 rounded-[22px] ${c.tone} p-5 text-left shadow-[0_18px_36px_-24px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:!rotate-0 hover:-translate-y-1`}
              style={{ transform: `rotate(${[-1.2, 0.8, -0.6][i % 3]}deg)` }}
            >
              <span>
                <span className="block text-xl font-semibold leading-tight">{c.discount}</span>
                <span className="text-xs text-ink/60">{c.condition}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-dashed border-ink/25 bg-white px-4 py-2 text-sm font-semibold tracking-wide">
                {c.code}
                {copied === c.code ? <Check size={15} className="text-green-700" /> : <Copy size={15} />}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2>
            <span className="block text-2xl font-light tracking-tight md:text-3xl">Everything</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">On sale</span>
          </h2>
          <div className="hide-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => pickTab(t)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                  tab === t.id ? "bg-ink text-white" : "bg-white ring-1 ring-black/5 hover:bg-ink/5"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-8">
          <ProductFilters
            filters={filters}
            onFilterChange={setFilters}
            onResetFilters={reset}
            totalResults={filtered.length}
            showCategoryTabs={false}
          />
        </div>
        <ProductGrid products={filtered} loading={loading} onReset={reset} emptyTitle="No deals in that filter" />
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-10 px-5 pb-12 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted">Good to know</p>
          <h2>
            <span className="block text-2xl font-light tracking-tight md:text-3xl">Sale</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">FAQs</span>
          </h2>
        </div>
        <FaqList items={FAQS} open={openFaq} onToggle={setOpenFaq} />
      </section>
    </div>
  );
};

export default Sale;
