import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Clock, Search, Trash2, TrendingUp, X } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import {
  formatPrice,
  getPricing,
  getVariantImages,
  onImageError,
  pickDefaultVariant,
  uniqueColors,
} from "../utils/product";
import { displayName, optimiseImage, primaryCategory } from "./drop/adapt";
import { EASE_OUT } from "../utils/motion";

const POPULAR_SEARCHES = [
  "Oversized Tees",
  "Heavyweight Hoodies",
  "Baggy Cargos",
  "Acid Wash",
  "280 GSM Cotton",
  "Black",
  "Streetwear",
];

const QUICK_DROPS = [
  { label: "Oversized Tees", eyebrow: "Boxy cuts", link: "/collections/oversized-tees", tone: "bg-cloud" },
  { label: "Hoodies", eyebrow: "380+ GSM", link: "/collections/hoodies", tone: "bg-lilac" },
  { label: "Cargos", eyebrow: "Relaxed fit", link: "/collections/cargos", tone: "bg-mint" },
  { label: "On Sale", eyebrow: "Markdowns", link: "/sale", tone: "bg-butter" },
];

const SearchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { products } = useProducts();
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("genz_recent_searches");
      if (saved) setRecentSearches(JSON.parse(saved).slice(0, 6));
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(t);
        document.body.style.overflow = "";
      };
    }
    document.body.style.overflow = "";
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const saveRecentSearch = (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    try {
      const updated = [
        trimmed,
        ...recentSearches.filter((s) => s.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 6);
      setRecentSearches(updated);
      localStorage.setItem("genz_recent_searches", JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const clearRecentSearches = (e) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem("genz_recent_searches");
    } catch {
      // Ignore
    }
  };

  const handleSelectSearch = (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    onClose();
    navigate(`/?search=${encodeURIComponent(trimmed)}`);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSelectSearch(query);
  };

  const liveResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed || !products) return [];

    return products
      .map((product) => {
        const matchedVariant = product.variants?.find((v) =>
          [v.color, v.size, ...(v.keywords || [])].join(" ").toLowerCase().includes(trimmed),
        );

        const haystack = [
          product.name,
          product.description,
          product.gender,
          product.brand,
          Array.isArray(product.collection) ? product.collection.join(" ") : product.collection,
          ...(product.variants || []).flatMap((v) => [v.color, v.size, ...(v.keywords || [])]),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(trimmed)) return null;

        const activeVar = matchedVariant || pickDefaultVariant(product);
        const images = getVariantImages(activeVar, product);
        const pricing = getPricing(product, activeVar);
        const colorCount = uniqueColors(product).length;

        return {
          product,
          matchedVariantId: matchedVariant?._id || activeVar?._id,
          image: optimiseImage(images[0], 320),
          pricing,
          colorCount,
        };
      })
      .filter(Boolean)
      .slice(0, 6);
  }, [products, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search store"
          className="fixed inset-0 z-[100] flex flex-col justify-start px-3 pt-3 font-outfit sm:px-6 sm:pt-10"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/45 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.985 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="relative z-10 mx-auto flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] bg-paper shadow-[0_32px_90px_-24px_rgba(20,20,20,0.45)] ring-1 ring-black/5"
          >
            {/* Input bar */}
            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-6 sm:py-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas text-ink">
                <Search size={18} strokeWidth={1.8} />
              </span>

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tees, hoodies, cargos, wash…"
                className="min-w-0 flex-1 bg-transparent text-base font-medium text-ink placeholder:text-muted/70 focus:outline-none sm:text-lg"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="rounded-full bg-canvas px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-ink hover:text-white"
                >
                  Clear
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-ink transition hover:bg-ink hover:text-white"
              >
                <X size={16} />
              </button>
            </form>

            {/* Body */}
            <div className="flex-1 space-y-7 overflow-y-auto p-4 sm:p-6">
              {/* Live results */}
              {query.trim() && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-muted">
                      Matches ({liveResults.length})
                    </span>
                    {liveResults.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSelectSearch(query)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition hover:text-brand"
                      >
                        View all results <ArrowRight size={13} />
                      </button>
                    )}
                  </div>

                  {liveResults.length === 0 ? (
                    <div className="rounded-[22px] bg-canvas px-5 py-9 text-center">
                      <p className="text-base font-semibold text-ink">
                        Nothing matches “{query}”
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        Try searching for Oversized, Hoodie, Cargo, Cotton, or Black.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {liveResults.map(({ product, matchedVariantId, image, pricing, colorCount }) => {
                        const url = `/products/${product._id}${matchedVariantId ? `?variant=${matchedVariantId}` : ""}`;
                        return (
                          <button
                            key={product._id}
                            type="button"
                            onClick={() => {
                              saveRecentSearch(displayName(product));
                              onClose();
                              navigate(url);
                            }}
                            className="group flex items-center gap-3.5 rounded-[20px] bg-canvas/70 p-2.5 text-left ring-1 ring-black/5 transition hover:bg-canvas"
                          >
                            <div className="aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-[12px] bg-line">
                              <img
                                src={image}
                                alt={displayName(product)}
                                onError={onImageError}
                                className="size-full object-cover transition duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] text-muted">
                                {primaryCategory(product)}
                                {colorCount > 1 ? ` · ${colorCount} colours` : ""}
                              </p>
                              <p className="truncate text-sm font-medium text-ink transition-colors group-hover:text-brand">
                                {displayName(product)}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs tabular-nums">
                                <span className="font-semibold text-ink">
                                  {formatPrice(pricing.final)}
                                </span>
                                {pricing.onSale && pricing.price > pricing.final && (
                                  <>
                                    <span className="text-muted line-through">
                                      {formatPrice(pricing.price)}
                                    </span>
                                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                                      -{pricing.discount}%
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-black/5 transition group-hover:bg-ink group-hover:text-white">
                              <ArrowUpRight size={14} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Recent searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-muted">
                      <Clock size={12} /> Recent
                    </span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-brand"
                    >
                      <Trash2 size={12} /> Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleSelectSearch(term)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink transition hover:bg-ink hover:text-white"
                      >
                        <Clock size={12} className="opacity-50" />
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular */}
              <div>
                <p className="mb-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-muted">
                  <TrendingUp size={12} className="text-brand" /> Popular searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleSelectSearch(tag)}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-ink ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
                    >
                      <span className="size-1.5 rounded-full bg-brand" />
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick drops */}
              <div className="border-t border-line pt-5">
                <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-muted">
                  Browse by drop
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {QUICK_DROPS.map((item) => (
                    <button
                      key={item.link}
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(item.link);
                      }}
                      className={`group flex flex-col justify-between rounded-[20px] p-3.5 text-left transition hover:-translate-y-0.5 ${item.tone}`}
                    >
                      <span className="text-[10px] uppercase tracking-[0.16em] text-ink/60">
                        {item.eyebrow}
                      </span>
                      <span className="mt-3 flex items-center justify-between gap-1 text-sm font-semibold text-ink">
                        <span className="truncate">{item.label}</span>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
