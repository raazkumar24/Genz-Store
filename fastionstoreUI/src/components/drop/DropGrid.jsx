import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { colorToHex, formatPrice, getPricing, isOutOfStock, uniqueColors } from "../../utils/product";
import { colourOptions, coverImage, displayName, primaryCategory, productKey, toneFor } from "./adapt";
import Reveal from "../ui/Reveal";

export default function DropGrid({ products, loading, error, onRetry, onOpen }) {
  const { addToCart } = useCart();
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

  const quickAdd = (product) => {
    const option = colourOptions(product)[0];
    const pick = option?.sizes.find((s) => s.inStock) || option?.sizes[0];
    if (!pick) return;
    addToCart(product, pick.variant, 1, pick.size, pick.variant.color);
  };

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
              className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                filter === c ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-black/5 hover:bg-ink/5"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </Reveal>

      {error && !products.length ? (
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
      ) : (
        <div
          key={filter}
          className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-6 md:gap-y-12"
        >
          {loading && !products.length
            ? Array.from({ length: 8 }, (_, i) => (
                <div key={i}>
                  <div
                    className="aspect-[3/4] animate-pulse rounded-[18px] opacity-40"
                    style={{ backgroundColor: toneFor(i).backdrop }}
                  />
                  <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-line" />
                </div>
              ))
            : tiles.map(({ product, index }, i) => {
                const { final, price, onSale, discount } = getPricing(product);
                const soldOut = isOutOfStock(product);
                const colours = uniqueColors(product);
                const firstSize = colourOptions(product)[0]?.sizes.find((s) => s.inStock)?.size;
                return (
                  <article
                    key={productKey(product)}
                    className="group animate-rise"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div
                      className="relative aspect-[3/4] overflow-hidden rounded-[18px]"
                      style={{ backgroundColor: toneFor(index).backdrop }}
                    >
                      <button
                        type="button"
                        onClick={() => onOpen(index)}
                        aria-label={`Quick view ${displayName(product)}`}
                        className="absolute inset-0"
                      >
                        <img
                          src={coverImage(product)}
                          alt=""
                          loading="lazy"
                          className={`size-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                            soldOut ? "opacity-60 grayscale" : ""
                          }`}
                        />
                      </button>
                      {(onSale || soldOut) && (
                        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold">
                          {soldOut ? "Sold out" : `-${discount}%`}
                        </span>
                      )}
                      {!soldOut && firstSize && (
                        <button
                          type="button"
                          onClick={() => quickAdd(product)}
                          className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-xs font-semibold shadow-md transition-all hover:bg-ink hover:text-white md:translate-y-3 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100"
                        >
                          Add {firstSize} <Plus size={14} />
                        </button>
                      )}
                    </div>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <h3 title={product.name} className="line-clamp-1 font-outfit text-sm font-medium md:text-base">
                        {displayName(product)}
                      </h3>
                      <p className="shrink-0 text-sm tabular-nums">
                        {onSale && (
                          <span className="mr-1.5 hidden text-xs text-muted line-through sm:inline">
                            {formatPrice(price)}
                          </span>
                        )}
                        {formatPrice(final)}
                      </p>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                      <span className="flex -space-x-1">
                        {colours.slice(0, 4).map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="size-3 rounded-full ring-2 ring-canvas"
                            style={{ backgroundColor: colorToHex(c) }}
                          />
                        ))}
                      </span>
                      {primaryCategory(product)}
                    </div>
                  </article>
                );
              })}
        </div>
      )}

      <div className="mt-14 flex justify-center">
        <Link
          to="/new-arrivals"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
        >
          Browse new arrivals <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  );
}
