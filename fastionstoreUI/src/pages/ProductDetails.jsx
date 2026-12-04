import React from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductView from "../components/drop/ProductView";
import { primaryCategory, toneForProduct } from "../components/drop/adapt";

/**
 * Product page in the same colour-washed language as the quick view:
 * gallery, buy box, in-place "Full details" and similar pieces.
 */
const ProductDetails = () => {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loading, getProductById, products } = useProducts();
  const product = getProductById(productId);

  if (loading && !product) {
    return (
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-10 font-outfit sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="aspect-[4/5] animate-pulse rounded-[24px] bg-line" />
        <div className="space-y-4 pt-6">
          {[40, 90, 30, 100, 70].map((w) => (
            <div key={w} className="h-6 animate-pulse rounded-full bg-line" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center font-outfit">
        <p className="text-3xl font-light tracking-tight">Fit not</p>
        <h1 className="text-6xl font-bold uppercase tracking-[-0.03em]">Found</h1>
        <p className="mt-4 text-muted">This piece may have sold out or moved. Plenty more in the rotation though.</p>
        <Link
          to="/new-arrivals"
          className="mt-8 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-105"
        >
          Browse new arrivals
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full font-outfit text-ink transition-colors duration-500" style={{ backgroundColor: toneForProduct(product).tint }}>
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-6 md:px-12 md:pb-24">
        <nav aria-label="Breadcrumb" className="mx-auto mb-6 flex max-w-6xl flex-wrap items-center gap-1 text-xs text-ink/55 md:mb-10">
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
          <ChevronRight size={12} />
          <Link to="/new-arrivals" className="hover:text-ink">
            Shop
          </Link>
          <ChevronRight size={12} />
          <span className="text-ink">{primaryCategory(product)}</span>
        </nav>

        <ProductView
          key={product._id}
          product={product}
          products={products}
          initialVariantId={searchParams.get("variant")}
          initialSize={searchParams.get("size")}
          morphTarget
          onSelect={(p) => navigate(`/products/${p._id}`)}
        />
      </div>
    </div>
  );
};

export default ProductDetails;
