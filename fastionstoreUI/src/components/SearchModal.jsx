import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { formatPrice, getPricing, getVariantImages, onImageError, pickDefaultVariant } from "../utils/product";
import { useCollectionsNav } from "../utils/navigation";
import { displayName, optimiseImage, primaryCategory, productKey, toneForProduct } from "./drop/adapt";
import { EASE_OUT } from "../utils/motion";

const POPULAR_SEARCHES = ["Oversized tees", "Hoodies", "Baggy cargos", "Acid wash", "280 GSM", "Black", "Anime"];
const RECENT_KEY = "genz_recent_searches";

const readRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 6);
  } catch {
    return [];
  }
};

/** Name hits rank above category/colour/description hits; returns the best few. */
function searchProducts(products, query, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products
    .map((product) => {
      const name = String(product.name || "").toLowerCase();
      const variant =
        (product.variants || []).find((v) =>
          [v.color, v.size, ...(v.keywords || [])].join(" ").toLowerCase().includes(q),
        ) || pickDefaultVariant(product);
      const rest = [
        product.description,
        product.gender,
        product.brand,
        primaryCategory(product),
        [].concat(product.collection || []).join(" "),
        ...(product.variants || []).flatMap((v) => [v.color, v.size, ...(v.keywords || [])]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const score = name.startsWith(q) ? 3 : name.includes(q) ? 2 : rest.includes(q) ? 1 : 0;
      return score ? { product, variant, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Wraps the matched part of a name in a soft highlight. */
function Highlight({ text, query }) {
  const q = query.trim();
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-butter text-ink">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Full-screen search in the store's language: one big line to type in, then tonal product cards. */
const SearchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { products = [] } = useProducts();
  const collections = useCollectionsNav();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState(readRecent);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const remember = (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const next = [trimmed, ...recent.filter((s) => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable
    }
  };

  const clearRecent = () => {
    setRecent([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // storage unavailable
    }
  };

  const go = (to) => {
    onClose();
    navigate(to);
  };
  const searchFor = (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    remember(trimmed);
    go(`/?search=${encodeURIComponent(trimmed)}`);
  };

  const results = useMemo(() => searchProducts(products, query), [products, query]);
  const trending = useMemo(() => {
    const hot = products.filter((p) => p.variants?.some((v) => v.isTrending || v.isNewArrival));
    return (hot.length >= 4 ? hot : products).slice(0, 4).map((product) => ({ product, variant: pickDefaultVariant(product) }));
  }, [products]);
  const typing = query.trim().length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search the store"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-canvas font-outfit text-ink"
        >
          <motion.div
            initial={{ y: -16 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="mx-auto w-full max-w-6xl px-5 pb-16 pt-4 sm:px-8 md:pt-8"
          >
            <div className="flex h-10 items-center justify-between">
              <span className="font-outfit text-[19px] font-extrabold tracking-[-0.04em]">
                GENZ<span className="text-brand">.</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="grid size-10 place-items-center rounded-full bg-ink text-white transition-transform hover:scale-110"
              >
                <X size={18} />
              </button>
            </div>

            {/* The search line */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                searchFor(query);
              }}
              className="mt-8 md:mt-14"
              role="search"
            >
              <label htmlFor="store-search" className="text-[11px] uppercase tracking-[0.2em] text-muted">
                Search the drop
              </label>
              <div className="mt-2 flex items-center gap-3 border-b-2 border-ink pb-3 md:gap-5 md:pb-4">
                <Search className="size-6 shrink-0 md:size-9" strokeWidth={2} />
                <input
                  id="store-search"
                  ref={inputRef}
                  type="search"
                  autoComplete="off"
                  enterKeyHint="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tees, hoodies…"
                  className="min-w-0 flex-1 bg-transparent text-[clamp(1.75rem,8vw,4.5rem)] font-bold uppercase leading-none tracking-[-0.03em] outline-none placeholder:text-ink/20 [&::-webkit-search-cancel-button]:hidden"
                />
                {typing && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-ink/5 transition-colors hover:bg-ink hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
                <span>
                  {typing
                    ? `${results.length} ${results.length === 1 ? "piece" : "pieces"} match`
                    : `${products.length} pieces in the drop`}
                </span>
                {typing && results.length > 0 && (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-medium text-white transition-transform hover:scale-[1.03]"
                  >
                    See all results <CornerDownLeft size={13} />
                  </button>
                )}
              </div>
            </form>

            {/* Quick terms */}
            <div className="mt-6 flex flex-wrap gap-2">
              {recent.map((term) => (
                <button
                  key={`r-${term}`}
                  type="button"
                  onClick={() => searchFor(term)}
                  className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-80"
                >
                  {term}
                </button>
              ))}
              {POPULAR_SEARCHES.filter((t) => !recent.some((r) => r.toLowerCase() === t.toLowerCase())).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium ring-1 ring-black/5 transition-colors hover:bg-ink hover:text-white"
                >
                  {term}
                </button>
              ))}
              {recent.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecent}
                  className="px-2 py-1.5 text-xs text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  Clear recent
                </button>
              )}
            </div>

            {typing ? (
              results.length > 0 ? (
                <ProductRow
                  key="results"
                  items={results}
                  query={query}
                  onPick={(p, v) => {
                    remember(displayName(p));
                    go(`/products/${p._id}${v?._id ? `?variant=${v._id}` : ""}`);
                  }}
                />
              ) : (
                <div className="mt-14 animate-rise text-center md:mt-20">
                  <p className="text-2xl font-light tracking-tight md:text-3xl">Nothing for</p>
                  <p className="mx-auto max-w-full break-words text-5xl font-bold uppercase leading-[0.95] tracking-[-0.03em] md:text-7xl">
                    “{query.trim()}”
                  </p>
                  <p className="mt-4 text-sm text-muted">Try a fit, a colour or a fabric, like the ones above.</p>
                </div>
              )
            ) : (
              <>
                {trending.length > 0 && (
                  <>
                    <SectionLabel>Trending now</SectionLabel>
                    <ProductRow
                      key="trending"
                      items={trending}
                      onPick={(p, v) => go(`/products/${p._id}${v?._id ? `?variant=${v._id}` : ""}`)}
                    />
                  </>
                )}
                {collections.length > 0 && (
                  <>
                    <SectionLabel>Shop by vibe</SectionLabel>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
                      {collections.slice(0, 5).map((c, i) => (
                        <Link
                          key={c.to + c.label}
                          to={c.to}
                          onClick={onClose}
                          className={`group relative aspect-[4/5] animate-rise overflow-hidden rounded-[18px] ${c.tone} ${
                            i === 4 ? "hidden md:block" : ""
                          }`}
                          style={{ animationDelay: `${120 + i * 50}ms` }}
                        >
                          <img
                            src={c.image}
                            alt=""
                            loading="lazy"
                            onError={onImageError}
                            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-full bg-white/90 py-1.5 pl-3 pr-1.5 text-xs font-semibold">
                            <span className="truncate">{c.label}</span>
                            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-white">
                              <ArrowUpRight size={12} />
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => go("/new-arrivals")}
                  className="mx-auto mt-12 flex items-center gap-1.5 rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition-colors hover:bg-ink hover:text-white"
                >
                  Browse everything <ArrowRight size={15} />
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

function SectionLabel({ children }) {
  return <p className="mt-12 text-[11px] uppercase tracking-[0.2em] text-muted md:mt-16">{children}</p>;
}

/** Tonal product cards, same as "Pairs well with this" on the product page. */
function ProductRow({ items, query = "", onPick }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-4">
      {items.map(({ product, variant }, i) => {
        const pricing = getPricing(product, variant);
        const image = getVariantImages(variant, product)[0];
        return (
          <button
            key={productKey(product)}
            type="button"
            onClick={() => onPick(product, variant)}
            className="group min-w-0 animate-rise text-left"
            style={{ animationDelay: `${Math.min(i, 7) * 40}ms` }}
          >
            <span
              className="relative block aspect-[3/4] overflow-hidden rounded-[18px] shadow-[0_20px_40px_-24px_rgba(0,0,0,0.4)]"
              style={{ backgroundColor: toneForProduct(product).backdrop }}
            >
              <img
                src={optimiseImage(image, 480)}
                alt=""
                loading="lazy"
                decoding="async"
                onError={onImageError}
                className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105"
              />
              {pricing.onSale && (
                <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold">
                  -{pricing.discount}%
                </span>
              )}
            </span>
            <span className="mt-2.5 block text-[11px] text-muted">{primaryCategory(product)}</span>
            <span className="block truncate text-sm font-medium">
              <Highlight text={displayName(product)} query={query} />
            </span>
            <span className="block text-sm tabular-nums text-ink/60">{formatPrice(pricing.final)}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SearchModal;
