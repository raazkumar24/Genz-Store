import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductFilters, { applyProductFilters } from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import { useHeroConfig } from "../components/home/useHeroConfig";
import { isNewArrival, isTrending } from "../utils/product";
import LetterHero from "../components/drop/LetterHero";
import Moods from "../components/drop/Moods";
import DayOff from "../components/drop/DayOff";
import NumberedRail from "../components/drop/NumberedRail";
import DropGrid from "../components/drop/DropGrid";
import Reviews from "../components/drop/Reviews";
import Marquee from "../components/drop/Marquee";
import NextDrop from "../components/drop/NextDrop";
import QuickView from "../components/drop/QuickView";

const FILTER_PARAMS = ["search", "color", "category", "gender", "sale"];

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
  const [searchParams] = useSearchParams();
  const filtered = FILTER_PARAMS.some((key) => searchParams.get(key));
  return filtered ? <CatalogResults searchParams={searchParams} /> : <DropHome />;
};

/** The editorial storefront: everything here is driven by the products and hero-config APIs. */
function DropHome() {
  const { products, loading, error, refetch } = useProducts();
  const heroConfig = useHeroConfig();
  const [quick, setQuick] = useState(null);

  const trending = useMemo(() => {
    const all = products.map((product, index) => ({ product, index }));
    const hot = all.filter(({ product }) => isTrending(product) || isNewArrival(product));
    return hot.length ? hot : all;
  }, [products]);

  return (
    <div className="drop-home w-full">
      <LetterHero products={products} onOpen={setQuick} />
      <Moods slides={heroConfig.slides} />
      <DayOff catalog={heroConfig.archivedCatalog} />
      <NumberedRail items={trending} onOpen={setQuick} />
      <DropGrid products={products} loading={loading} error={error} onRetry={refetch} onOpen={setQuick} />
      <Reviews products={products} onOpen={setQuick} />
      <Marquee products={products} />
      <NextDrop />
      <QuickView products={products} index={quick} onIndex={setQuick} onClose={() => setQuick(null)} />
    </div>
  );
}

/** Search and URL-filtered results (e.g. /?search=hoodie), unchanged from the previous home page. */
function CatalogResults({ searchParams }) {
  const { products, loading } = useProducts();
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
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <div className="mb-8">
        <button
          type="button"
          onClick={resetFilters}
          className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold transition hover:bg-ink hover:text-white"
        >
          <ArrowLeft size={15} /> Back to home
        </button>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
          {urlSearch ? "Search results" : "Filtered drop"}
        </p>
        {urlSearch && (
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-6xl">
            “<span className="text-outline-primary">{urlSearch}</span>”
          </h1>
        )}
        <p className="mt-3 text-sm text-muted">
          {filteredProducts.length} {filteredProducts.length === 1 ? "match" : "matches"} found
        </p>
      </div>

      <div className="mb-8">
        <ProductFilters
          filters={filters}
          onFilterChange={setFilters}
          onResetFilters={resetFilters}
          totalResults={filteredProducts.length}
          showCategoryTabs={false}
        />
      </div>

      <ProductGrid products={filteredProducts} loading={loading} onReset={resetFilters} />
    </section>
  );
}

export default Home;
