import React from "react";
import ProductCard from "./ProductCard";
import SectionHeader from "./home/SectionHeader";

/**
 * SimilarProducts Component
 * Displays up to 4 products from the same category as the current product.
 */
const SimilarProducts = ({ currentProduct, allProducts }) => {
  if (!currentProduct || !allProducts || allProducts.length === 0) return null;

  // Find products in the same specific collection tag (excluding generic gender tags), excluding current product
  const ignoreTags = ["men", "women", "unisex", "menswear", "womenswear"];

  const getSpecificTags = (cols) => {
    const arr = Array.isArray(cols) ? cols : [cols];
    return arr
      .filter(Boolean)
      .map((c) => c.toLowerCase().trim())
      .filter((c) => !ignoreTags.includes(c));
  };

  const currentTags = getSpecificTags(currentProduct.collection);

  const similarProducts = allProducts
    .filter((p) => {
      if (p._id === currentProduct._id) return false;

      const pTags = getSpecificTags(p.collection);

      // Check if there is any overlap in specific collection tags (e.g. Cargos with Cargos)
      return pTags.some((t) => currentTags.some((ct) => t.includes(ct) || ct.includes(t)));
    })
    .slice(0, 4);

  // Fallback: If no products match the specific collection tag, show products with the same gender
  const displayProducts =
    similarProducts.length > 0
      ? similarProducts
      : allProducts
          .filter(
            (p) =>
              p._id !== currentProduct._id &&
              (p.gender === currentProduct.gender || p.gender === "Unisex"),
          )
          .slice(0, 4);

  if (displayProducts.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeader
        eyebrow="You might also like"
        title="Pairs"
        accent="well with"
        link="/new-arrivals"
        linkLabel="Shop more"
      />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
        {displayProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default SimilarProducts;
