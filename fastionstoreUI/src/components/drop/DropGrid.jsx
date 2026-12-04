import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import ProductCard from "../ProductCard";
import { CardSkeleton } from "../ProductGrid";
import { primaryCategory, productKey } from "./adapt";
import Reveal from "../ui/Reveal";
import Magnetic from "../ui/Magnetic";
import { EASE_OUT } from "../../utils/motion";

export default function DropGrid({ products, loading, error, onRetry, onOpen }) {
  const [filter, setFilter] = useState("All");

  const categories = useMemo(
    () => ["All", ...new Set(products.map(primaryCategory))],
    [products],
  );
  const tiles = useMemo(
    () =>
      products
        .map((product, index) => ({ product, index }))
        .filter(({ product }) => filter === "All" || primaryCategory(product) === filter),
    [products, filter],
  );

  return (
    <section id="catalog" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 font-outfit md:px-10 md:py-28">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2>
          <span className="block text-2xl font-light tracking-tight md:text-3xl">Everything in</span>
          <span className="block font-outfit text-5xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-7xl">
            The drop
          </span>
        </h2>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={filter === c}
              onClick={() => setFilter(c)}
              className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors duration-300 active:scale-95 ${
                filter === c ? "text-white" : "bg-white text-ink ring-1 ring-black/5 hover:bg-ink/5"
              }`}
            >
              {/* Shared pill glides between tabs instead of snapping */}
              {filter === c && (
                <motion.span
                  layoutId="drop-filter-pill"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c}</span>
            </button>
          ))}
        </div>
      </Reveal>

      {loading && !products.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-6 md:gap-y-12" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error && !products.length ? (
        <div className="mt-12 rounded-3xl bg-white p-10 text-center">
          <p className="text-lg font-medium">The drop didn't load.</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      ) : tiles.length > 0 ? (
        <div
          key={filter}
          className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-6 md:gap-y-12"
        >
          {tiles.map(({ product, index }, i) => (
            <motion.div
              key={productKey(product)}
              initial={{ opacity: 0, y: 32, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.7, delay: (i % 4) * 0.07, ease: EASE_OUT }}
            >
              <ProductCard product={product} onQuickView={() => onOpen(index)} />
            </motion.div>
          ))}
        </div>
      ) : null}

      <div className="mt-14 flex justify-center">
        <Magnetic>
          <Link
            to="/new-arrivals"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
          >
            Browse new arrivals <ArrowUpRight size={15} />
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
