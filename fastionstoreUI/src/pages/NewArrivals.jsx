import React, { useMemo, useState } from "react";
import { useProducts } from "../context/ProductContext";
import ProductFilters, { applyProductFilters } from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import PageHero from "../components/PageHero";
import { isNewArrival } from "../utils/product";

const initialFilters = {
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

const NewArrivals = () => {
  const { products, loading } = useProducts();
  const [filters, setFilters] = useState(initialFilters);

  // Flagged new arrivals first, then the rest of the rotation
  const baseArrivals = useMemo(() => {
    const fresh = products.filter(isNewArrival);
    return [...fresh, ...products.filter((p) => !isNewArrival(p))];
  }, [products]);

  const filtered = useMemo(
    () => applyProductFilters(baseArrivals, filters),
    [baseArrivals, filters],
  );

  return (
    <div className="w-full">
      <PageHero
        tone="butter"
        crumbs={["New in"]}
        eyebrow="Fresh every Friday"
        title="Just"
        accent="dropped."
        description="The newest oversized tees, hoodies and cargos — cut boxy, washed soft and made to be worn on repeat."
        image="/models/model2.png"
      />
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <ProductFilters
            filters={filters}
            onFilterChange={setFilters}
            onResetFilters={() => setFilters(initialFilters)}
            totalResults={filtered.length}
          />
        </div>
        <ProductGrid
          products={filtered}
          loading={loading}
          onReset={() => setFilters(initialFilters)}
        />
      </section>
    </div>
  );
};

export default NewArrivals;
