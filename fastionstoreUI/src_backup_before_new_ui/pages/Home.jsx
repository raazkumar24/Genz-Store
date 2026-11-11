import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import Hero from "../components/hero";
import ProductCard from "../components/ProductCard";
// import PromoBanner from "../components/PromoBanner";
import ArchivedCatalogSlider from "../components/ArchivedCatalogSlider";
import { useProducts } from "../context/ProductContext";
import Marquee from "../components/Marquee";
import CategoryScroll from "../components/CategoryScroll";
import { ArrowLeft, RefreshCw } from "lucide-react";
import ProductFilters, {
  applyProductFilters,
} from "../components/ProductFilters";
import { ProductSkeleton } from "../components/ui";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

const initialFiltersState = {
  searchQuery: "",
  category: "all",
  gender: "all",
  priceRange: "all",
  minPrice: 0,
  maxPrice: Infinity,
  size: "all",
  color: "all",
  inStockOnly: false,
  onSaleOnly: false,
  sortBy: "latest",
};

const Home = () => {
  const { products, loading } = useProducts();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlSearch = searchParams.get("search") || "";
  const urlColor = searchParams.get("color") || "all";
  const urlCategory = searchParams.get("category") || "all";
  const urlGender = searchParams.get("gender") || "all";
  const urlSale = searchParams.get("sale") === "true";

  const [filters, setFilters] = useState({
    ...initialFiltersState,
    searchQuery: urlSearch,
    color: urlColor,
    category: urlCategory,
    gender: urlGender,
    onSaleOnly: urlSale,
  });

  // Sync URL search query and filter parameters with filter state
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      searchQuery: urlSearch,
      color: urlColor,
      category: urlCategory,
      gender: urlGender,
      onSaleOnly: urlSale,
    }));
  }, [urlSearch, urlColor, urlCategory, urlGender, urlSale]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters(initialFiltersState);
    navigate("/");
  };

  // Compute filtered and sorted products with active variant resolution
  const filteredProducts = useMemo(() => {
    const list = applyProductFilters(products, filters);
    // If color filter is active, attach matched variant so the card renders that exact color lookbook!
    if (filters.color && filters.color !== "all") {
      const c = filters.color.toLowerCase().trim();
      return list.map((p) => {
        const matched = p.variants?.find((v) =>
          String(v.color || "")
            .toLowerCase()
            .includes(c),
        );
        return matched ? { ...p, matchedVariant: matched } : p;
      });
    }
    return list;
  }, [products, filters]);

  return (
    <div className="relative w-full min-h-screen flex flex-col">
      {!urlSearch && (
        <>
          <Marquee
            items={[
              "Free shipping over ₹999",
              "Drop 04 is live",
              "Heavyweight combed cotton",
              "14-day doorstep exchange",
              "New graphics every Friday",
            ]}
          />
          <Hero />
          <ArchivedCatalogSlider />
          <CategoryScroll />
        </>
      )}

      <section
        id="catalog"
        className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 w-full scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              {(urlSearch || filters.color !== "all" || filters.category !== "all") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold link-underline"
                  title="Clear all filters"
                >
                  <ArrowLeft size={14} /> Clear filters
                </button>
              )}
              <span className="font-mono text-[12px] text-[var(--color-text-muted)] tabular-nums">
                {loading ? "Loading…" : `${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"}`}
              </span>
            </div>
            <h2 className="font-poster text-[52px] sm:text-[80px] lg:text-[104px] break-words">
              {urlSearch ? (
                <>
                  Results for{" "}
                  <span className="font-editorial text-[var(--color-primary)] text-[0.82em]">“{urlSearch}”</span>
                </>
              ) : filters.color !== "all" ? (
                <>
                  In <span className="font-editorial text-[var(--color-primary)] text-[0.82em]">{filters.color}</span>
                </>
              ) : (
                <>
                  The <span className="font-editorial text-[var(--color-primary)] text-[0.82em]">full</span> rack
                </>
              )}
            </h2>
          </div>
          {!urlSearch && filters.color === "all" && (
            <p className="max-w-[34ch] text-[14px] text-[var(--color-text-muted)] md:pb-3">
              Every piece we stock, in one place. Filter by size, colour or price.
            </p>
          )}
        </div>

        {/* Top Filter Controls Component (Toolbar, Tabs & Sort) */}
        <div className="mb-6">
          <ProductFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            products={products}
            totalResults={filteredProducts.length}
            showCategoryTabs={!urlSearch}
          />
        </div>

        {/* Full-width Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-start py-16 border-t border-[var(--color-text)]">
            <h3 className="font-poster text-[40px] sm:text-[56px]">Nothing here yet</h3>
            <p className="mt-2 text-[14px] text-[var(--color-text-muted)] max-w-sm">
              No pieces match these filters. Loosen them up or start fresh.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 inline-flex items-center gap-2 h-12 px-5 bg-[var(--color-text)] text-white text-[14px] font-semibold hover:bg-[var(--color-primary)] transition-colors"
            >
              <RefreshCw size={15} /> Reset filters
            </button>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4"
          >
            {filteredProducts.map((product) => (
              <motion.div key={product._id} variants={itemVariants}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
};

export default Home;
