import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import ProductFilters, { applyProductFilters } from "../components/ProductFilters";
import ProductGrid from "../components/ProductGrid";
import PageHero from "../components/PageHero";
import { COLLECTION_LINKS } from "../utils/navigation";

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

const TONE_BY_SLUG = {
  "oversized-tees": "cloud",
  hoodies: "lilac",
  cargos: "mint",
  men: "butter",
  women: "blush",
};

const IMAGE_BY_SLUG = {
  "oversized-tees": "/models/model1.png",
  hoodies: "/models/model3.png",
  men: "/models/model4.png",
  women: "/models/model2.png",
};

// Matches a product against a collection slug (gender, tees, hoodies, cargos, or free-form tags)
const inCollection = (p, slug) => {
  const q = slug.toLowerCase().replace(/-/g, " ").trim();
  if (q === "men" || q === "menswear") return p.gender === "Men" || p.gender === "Unisex";
  if (q === "women" || q === "womenswear") return p.gender === "Women" || p.gender === "Unisex";
  const cols = (Array.isArray(p.collection) ? p.collection : [p.collection])
    .filter(Boolean)
    .map((c) => String(c).toLowerCase().trim());
  const name = String(p.name || "").toLowerCase();
  if (
    /(cargo|baggy|pant)/.test(q) &&
    (cols.some((c) => /(cargo|baggy|pant|bottom)/.test(c)) || /(cargo|pant)/.test(name))
  )
    return true;
  if (
    /(oversized|tee)/.test(q) &&
    (cols.some((c) => /(oversized|tee|tshirt|t-shirt)/.test(c)) || /(oversized|tee)/.test(name))
  )
    return true;
  if (
    q.includes("hoodie") &&
    (cols.some((c) => /(hoodie|sweatshirt)/.test(c)) || name.includes("hoodie"))
  )
    return true;
  return cols.some((c) => c.includes(q) || q.includes(c)) || name.includes(q);
};

const Collection = () => {
  const { collectionName = "" } = useParams();
  const { products, loading } = useProducts();
  const [filters, setFilters] = useState(initialFilters);
  const title = collectionName.replace(/-/g, " ");

  useEffect(() => setFilters(initialFilters), [collectionName]);

  const base = useMemo(
    () => products.filter((p) => inCollection(p, collectionName)),
    [products, collectionName],
  );
  const filtered = useMemo(
    () => applyProductFilters(base, { ...filters, category: "all" }),
    [base, filters],
  );

  return (
    <div className="w-full">
      <PageHero
        tone={TONE_BY_SLUG[collectionName] || "cloud"}
        crumbs={["Collections", title]}
        eyebrow={`${base.length} ${base.length === 1 ? "style" : "styles"}`}
        title={<span className="capitalize">{title}</span>}
        accent="collection"
        description="Heavyweight fabrics, relaxed silhouettes and colourways that go with everything else you own."
        image={IMAGE_BY_SLUG[collectionName]}
      >
        <div className="mt-6 flex flex-wrap gap-2">
          {COLLECTION_LINKS.map((c) => {
            const active = c.to.endsWith(`/${collectionName}`);
            return (
              <Link
                key={c.to}
                to={c.to}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active ? "bg-ink text-white" : "bg-white/70 text-ink backdrop-blur hover:bg-white"
                }`}
              >
                {c.label}
              </Link>
            );
          })}
        </div>
      </PageHero>
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <ProductFilters
            filters={filters}
            onFilterChange={setFilters}
            onResetFilters={() => setFilters(initialFilters)}
            totalResults={filtered.length}
            showCategoryTabs={false}
          />
        </div>
        <ProductGrid
          products={filtered}
          loading={loading}
          onReset={() => setFilters(initialFilters)}
          emptyTitle="This collection is restocking"
        />
      </section>
    </div>
  );
};

export default Collection;
