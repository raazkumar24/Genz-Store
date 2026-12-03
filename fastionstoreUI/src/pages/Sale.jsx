import React, { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Flame } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";
import ProductFilters, { applyProductFilters } from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";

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

  return (
    <div className="w-full">
      <section className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-brand px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="relative z-10 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div className="stagger-in">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold">
                <Flame size={13} /> Sale is live
              </span>
              <h1 className="mt-5 font-display text-6xl font-extrabold leading-[0.85] tracking-[-0.05em] sm:text-8xl">
                Mark
                <br />
                <span className="italic text-butter">downs.</span>
              </h1>
              <p className="mt-5 max-w-md text-sm text-white/80 sm:text-base">
                Past drops and last sizes at their lowest prices. Same heavyweight quality — once
                they’re gone, they’re gone.
              </p>
            </div>
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-white/70">
                This round ends in
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  ["Days", time.d],
                  ["Hrs", time.h],
                  ["Min", time.m],
                  ["Sec", time.s],
                ].map(([label, v]) => (
                  <div
                    key={label}
                    className="rounded-2xl bg-white/15 py-4 text-center backdrop-blur"
                  >
                    <p className="font-display text-3xl font-extrabold tabular-nums sm:text-5xl">
                      {String(v).padStart(2, "0")}
                    </p>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-white/70">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {COUPONS.map((c) => (
            <div
              key={c.code}
              className={`flex items-center justify-between gap-4 rounded-[24px] ${c.tone} p-5`}
            >
              <div>
                <p className="font-display text-xl font-extrabold leading-tight">{c.discount}</p>
                <p className="text-xs font-semibold text-ink/60">{c.condition}</p>
              </div>
              <button
                type="button"
                onClick={() => copy(c.code)}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-dashed border-ink/30 bg-white px-4 py-2 text-sm font-bold transition hover:border-ink"
              >
                {c.code}{" "}
                {copied === c.code ? (
                  <Check size={15} className="text-green-600" />
                ) : (
                  <Copy size={15} />
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 hide-scrollbar sm:mx-0 sm:px-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => pickTab(t)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                tab === t.id
                  ? "bg-brand text-white"
                  : "bg-white text-ink hover:bg-ink hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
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
        <ProductGrid
          products={filtered}
          loading={loading}
          onReset={reset}
          emptyTitle="No deals in that filter"
        />
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-8 px-4 pb-8 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">
            Good to know
          </p>
          <h2 className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-5xl">
            Sale <span className="text-outline-primary">FAQs</span>
          </h2>
        </div>
        <div className="divide-y divide-line rounded-[28px] border border-line bg-white px-6">
          {FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-bold"
                >
                  {f.q}
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition ${open ? "rotate-180" : ""}`}
                  />
                </button>
                {open && <p className="-mt-1 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Sale;
