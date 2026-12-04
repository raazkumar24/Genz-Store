import React from "react";
import { motion } from "motion/react";
import { EASE_OUT } from "../utils/motion";
import { RefreshCw, SearchX } from "lucide-react";
import ProductCard from "./ProductCard";
import { useProducts } from "../context/ProductContext";

export const CardSkeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[3/4] rounded-[18px] bg-line" />
    <div className="mt-3 h-4 w-3/4 rounded-full bg-line" />
    <div className="mt-2 h-3 w-1/3 rounded-full bg-line" />
  </div>
);

const gridClass = "product-grid grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4";

const ProductGrid = ({
  products,
  loading,
  onReset,
  emptyTitle = "Nothing matches that vibe",
  limit,
}) => {
  const { error, refetch } = useProducts();
  const list = limit ? products.slice(0, limit) : products;

  if (loading && list.length === 0) {
    return (
      <div className={gridClass} aria-busy="true">
        {Array.from({ length: limit || 8 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-[28px] border border-line bg-white px-6 py-16 text-center">
        <h3 className="font-display text-2xl font-bold">The drop is loading slowly</h3>
        <p className="mt-2 max-w-sm text-sm text-muted">
          Our server is waking up. Give it a second and try again.
        </p>
        <button
          type="button"
          onClick={refetch}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:bg-brand"
        >
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  if (list.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-[28px] border border-line bg-white px-6 py-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-butter">
          <SearchX size={26} />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold">{emptyTitle}</h3>
        <p className="mt-2 max-w-sm text-sm text-muted">
          Try removing a filter or two — there’s plenty more in the rotation.
        </p>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:bg-brand"
          >
            <RefreshCw size={15} /> Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {list.map((product, i) => (
        <motion.div
          key={product._id}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -8% 0px" }}
          transition={{ duration: 0.55, delay: (i % 4) * 0.06, ease: EASE_OUT }}
        >
          <ProductCard product={product} />
        </motion.div>
      ))}
    </div>
  );
};

export default ProductGrid;
