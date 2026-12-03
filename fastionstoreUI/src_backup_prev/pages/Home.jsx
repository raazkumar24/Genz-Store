import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductFilters, { applyProductFilters } from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import Hero from "../components/home/Hero";
import Ticker from "../components/home/Ticker";
import ShopByVibe from "../components/home/ShopByVibe";
import TrendingRail from "../components/home/TrendingRail";
import SquadBanner from "../components/home/SquadBanner";
import Lookbook from "../components/home/Lookbook";
import SectionHeader from "../components/home/SectionHeader";
import { useHeroConfig } from "../components/home/useHeroConfig";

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

const TICKER = [
  "Free shipping over ₹999",
  "280 GSM heavyweight cotton",
  "New drop every Friday",
  "14-day doorstep exchange",
  "Oversized by design",
];

const Home = () => {
  const { products, loading } = useProducts();
  const heroConfig = useHeroConfig();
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

  const resetFilters = () => {
    setFilters(initialFiltersState);
    navigate("/");
  };

  const filteredProducts = useMemo(
    () => applyProductFilters(products, filters),
    [products, filters],
  );

  return (
    <div className="w-full">
      {!urlSearch && (
        <>
          <Hero config={heroConfig} />
          <div className="mt-10 -rotate-1 sm:mt-14">
            <Ticker items={TICKER} />
          </div>
          <ShopByVibe />
          <SquadBanner />
          <TrendingRail products={products} loading={loading} />
          <Lookbook catalog={heroConfig.archivedCatalog} />
        </>
      )}

      <section
        id="catalog"
        className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-20 lg:px-8"
      >
        {urlSearch ? (
          <div className="mb-8">
            <button
              type="button"
              onClick={resetFilters}
              className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold transition hover:bg-ink hover:text-white"
            >
              <ArrowLeft size={15} /> Back to home
            </button>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Search results
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-6xl">
              “<span className="text-outline-primary">{urlSearch}</span>”
            </h1>
            <p className="mt-3 text-sm text-muted">
              {filteredProducts.length} {filteredProducts.length === 1 ? "match" : "matches"} found
            </p>
          </div>
        ) : (
          <SectionHeader eyebrow="The full rotation" title="Shop" accent="everything" />
        )}

        <div className="mb-8">
          <ProductFilters
            filters={filters}
            onFilterChange={setFilters}
            onResetFilters={resetFilters}
            totalResults={filteredProducts.length}
            showCategoryTabs={!urlSearch}
          />
        </div>

        <ProductGrid products={filteredProducts} loading={loading} onReset={resetFilters} />
      </section>
    </div>
  );
};

export default Home;
