import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ChevronDown,
  Eye,
  PackageOpen,
  PenLine,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { deleteProduct } from "../services/productService";
import { useToast } from "../context/ToastContext";
import { onImageError, resolveImage } from "../utils/product";

const stockOf = (p) => (p.variants || []).reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

const StockPill = ({ units }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
      units > 10
        ? "bg-mint text-green-900"
        : units > 0
          ? "bg-butter text-ink"
          : "bg-blush text-red-800"
    }`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        units > 10 ? "bg-green-600" : units > 0 ? "bg-amber-500" : "bg-red-500"
      }`}
    />
    {units > 0 ? `${units} units` : "Sold out"}
  </span>
);

const Thumb = ({ src, alt, className }) => (
  <span
    className={`grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#ece6dc] ${className}`}
  >
    {src ? (
      <img
        src={resolveImage(src)}
        alt={alt}
        onError={onImageError}
        className="h-full w-full object-cover object-top"
      />
    ) : (
      <PackageOpen size={18} className="text-muted" />
    )}
  </span>
);

const Select = ({ children, ...props }) => (
  <label className="relative">
    <select
      {...props}
      className="w-full cursor-pointer appearance-none rounded-full border border-line bg-white py-2.5 pl-4 pr-10 text-sm font-semibold focus:border-ink focus:outline-none"
    >
      {children}
    </select>
    <ChevronDown
      size={15}
      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
    />
  </label>
);

const ProductList = () => {
  const { products, loading, error, removeProduct } = useProducts();
  const { addToast } = useToast();

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all, in_stock, low_stock, out_of_stock, on_sale
  const [genderFilter, setGenderFilter] = useState("all"); // all, Men, Women, Unisex
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // newest, price_asc, price_desc, stock_asc, stock_desc, name_asc

  // Modal states
  const [inspectingProduct, setInspectingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Extract unique collections dynamically for dropdown
  const uniqueCollections = useMemo(() => {
    const cols = new Set();
    (products || []).forEach((p) => {
      if (Array.isArray(p.collection)) {
        p.collection.forEach((c) => c && cols.add(c.trim()));
      } else if (typeof p.collection === "string" && p.collection.trim()) {
        cols.add(p.collection.trim());
      }
    });
    return Array.from(cols);
  }, [products]);

  // Tab counts calculation
  const counts = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    let onSale = 0;

    (products || []).forEach((p) => {
      const totalStock = (p.variants || []).reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
      const hasSale = (p.variants || []).some((v) => v.isSale && Number(v.salePrice) > 0);

      if (totalStock === 0) outOfStock++;
      else if (totalStock <= 5) lowStock++;
      else inStock++;

      if (hasSale) onSale++;
    });

    return {
      all: products?.length || 0,
      inStock,
      lowStock,
      outOfStock,
      onSale,
    };
  }, [products]);

  // Filtered & Sorted products list
  const filteredProducts = useMemo(() => {
    let list = [...(products || [])];

    // 1. Search Query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter((p) => {
        const nameMatch = p.name?.toLowerCase().includes(q);
        const descMatch = p.description?.toLowerCase().includes(q);
        const collectionMatch = Array.isArray(p.collection)
          ? p.collection.some((c) => c.toLowerCase().includes(q))
          : p.collection?.toLowerCase().includes(q);
        const variantColorMatch = (p.variants || []).some((v) =>
          v.color?.toLowerCase().includes(q),
        );
        return nameMatch || descMatch || collectionMatch || variantColorMatch;
      });
    }

    // 2. Status Tab Filter
    if (statusFilter === "in_stock") {
      list = list.filter((p) => {
        const total = (p.variants || []).reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
        return total > 5;
      });
    } else if (statusFilter === "low_stock") {
      list = list.filter((p) => {
        const total = (p.variants || []).reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
        return total > 0 && total <= 5;
      });
    } else if (statusFilter === "out_of_stock") {
      list = list.filter((p) => {
        const total = (p.variants || []).reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
        return total === 0;
      });
    } else if (statusFilter === "on_sale") {
      list = list.filter((p) =>
        (p.variants || []).some((v) => v.isSale && Number(v.salePrice) > 0),
      );
    }

    // 3. Gender Filter
    if (genderFilter !== "all") {
      list = list.filter((p) => (p.gender || "Men") === genderFilter);
    }

    // 4. Collection Filter
    if (collectionFilter !== "all") {
      list = list.filter((p) => {
        if (Array.isArray(p.collection)) {
          return p.collection.includes(collectionFilter);
        }
        return p.collection === collectionFilter;
      });
    }

    // 5. Sorting
    list.sort((a, b) => {
      const aFirstPrice = a.variants?.[0]?.price || 0;
      const bFirstPrice = b.variants?.[0]?.price || 0;
      const aStock = (a.variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0);
      const bStock = (b.variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0);

      switch (sortBy) {
        case "price_asc":
          return aFirstPrice - bFirstPrice;
        case "price_desc":
          return bFirstPrice - aFirstPrice;
        case "stock_asc":
          return aStock - bStock;
        case "stock_desc":
          return bStock - aStock;
        case "name_asc":
          return (a.name || "").localeCompare(b.name || "");
        case "newest":
        default:
          return (b._id || "").localeCompare(a._id || "");
      }
    });

    return list;
  }, [products, searchTerm, statusFilter, genderFilter, collectionFilter, sortBy]);

  // Statistics for current filtered view
  const filteredMetrics = useMemo(() => {
    let units = 0;
    let valuation = 0;
    filteredProducts.forEach((p) => {
      (p.variants || []).forEach((v) => {
        const s = Number(v.stock) || 0;
        const pr = Number(v.price) || 0;
        const spr = Number(v.salePrice) || 0;
        units += s;
        valuation += s * (v.isSale && spr > 0 ? spr : pr);
      });
    });
    return { units, valuation };
  }, [filteredProducts]);

  // Handle Delete execution
  const confirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await deleteProduct(productToDelete._id);
      removeProduct(productToDelete._id);
      addToast(`"${productToDelete.name}" deleted successfully`, "success");
      window.dispatchEvent(new CustomEvent("catalogUpdated"));
      setProductToDelete(null);
    } catch (deleteError) {
      console.error("Error deleting product:", deleteError);
      addToast("Failed to delete product. Please check API.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "in_stock", label: "In stock", count: counts.inStock },
    { id: "low_stock", label: "Low stock", count: counts.lowStock, dot: "bg-amber-500" },
    { id: "out_of_stock", label: "Sold out", count: counts.outOfStock, dot: "bg-red-500" },
    { id: "on_sale", label: "On sale", count: counts.onSale, dot: "bg-brand" },
  ];

  const ActionButtons = ({ product, compact }) => (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        onClick={() => setInspectingProduct(product)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-bold transition hover:border-ink"
        title="Inspect variants"
      >
        <Eye size={14} />
        {!compact && "Variants"}
      </button>
      <Link
        to={`/admin/products/edit/${product._id}`}
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-xs font-bold text-white transition hover:bg-brand"
        title="Edit product"
      >
        <PenLine size={13} />
        Edit
      </Link>
      <button
        type="button"
        onClick={() => setProductToDelete(product)}
        aria-label={`Delete ${product.name}`}
        className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-blush hover:text-red-600"
        title="Delete product"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  return (
    <div className="space-y-4 pb-16">
      {error && (
        <div className="flex items-center gap-4 rounded-[24px] bg-blush p-5 text-sm">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white">
            <AlertTriangle size={18} />
          </span>
          <div>
            <p className="font-bold">Couldn’t sync with the store database</p>
            <p className="mt-0.5 text-xs text-ink/70">{error}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <section className="space-y-4 rounded-[28px] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="hide-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            {tabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                    active ? "bg-ink text-white" : "bg-canvas text-ink hover:bg-line"
                  }`}
                >
                  {tab.dot && <span className={`h-2 w-2 rounded-full ${tab.dot}`} />}
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 text-[11px] ${active ? "bg-white/15" : "bg-white"}`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark sm:hidden"
          >
            <Plus size={16} /> New drop
          </Link>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search name, colour, collection…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full border border-line bg-canvas py-2.5 pl-11 pr-10 text-sm font-semibold placeholder:font-medium placeholder:text-muted focus:border-ink focus:bg-white focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
              >
                <X size={14} />
              </button>
            )}
          </label>
          <Select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)}>
            <option value="all">All genders</option>
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Unisex">Unisex</option>
          </Select>
          <Select value={collectionFilter} onChange={(e) => setCollectionFilter(e.target.value)}>
            <option value="all">All collections</option>
            {uniqueCollections.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </Select>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="price_desc">Price: high to low</option>
            <option value="price_asc">Price: low to high</option>
            <option value="stock_desc">Stock: high to low</option>
            <option value="stock_asc">Stock: low to high</option>
            <option value="name_asc">Name: A to Z</option>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
          <span className="rounded-full bg-canvas px-3 py-1.5">
            Showing <b className="text-ink">{filteredProducts.length}</b> of {products?.length || 0}
          </span>
          <span className="rounded-full bg-canvas px-3 py-1.5">
            <b className="text-ink">{filteredMetrics.units.toLocaleString("en-IN")}</b> units
          </span>
          <span className="rounded-full bg-canvas px-3 py-1.5">
            Value <b className="text-ink">₹{filteredMetrics.valuation.toLocaleString("en-IN")}</b>
          </span>
        </div>
      </section>

      {/* List */}
      <section className="overflow-hidden rounded-[28px] bg-white">
        {loading ? (
          <div className="space-y-2 p-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[88px] animate-pulse rounded-[20px] bg-canvas" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-butter">
              <PackageOpen size={26} />
            </span>
            <p className="mt-4 font-display text-2xl font-extrabold tracking-tight">
              Nothing matches
            </p>
            <p className="mt-1 text-sm text-muted">Try a different search or clear the filters.</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <tr className="border-b border-line">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-4 py-4">Colours</th>
                    <th className="px-4 py-4">Price</th>
                    <th className="px-4 py-4">Stock</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredProducts.map((product) => {
                    const v = product.variants?.[0];
                    const price = v?.price ?? 0;
                    const salePrice = v?.isSale ? v?.salePrice : null;
                    const totalStock = stockOf(product);
                    const colors = Array.from(
                      new Set((product.variants || []).map((x) => x.color).filter(Boolean)),
                    );
                    return (
                      <tr key={product._id} className="group transition-colors hover:bg-canvas/60">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-4">
                            <Thumb src={v?.images?.[0]} alt={product.name} className="h-16 w-14" />
                            <div className="min-w-0 max-w-xs">
                              <p className="truncate font-bold">{product.name}</p>
                              <div className="mt-1 flex flex-wrap items-center gap-1">
                                <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">
                                  {product.gender || "Men"}
                                </span>
                                {(Array.isArray(product.collection)
                                  ? product.collection
                                  : product.collection
                                    ? [product.collection]
                                    : []
                                ).map((c) => (
                                  <span
                                    key={c}
                                    className="rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold capitalize"
                                  >
                                    {c}
                                  </span>
                                ))}
                              </div>
                              <p className="mt-1 text-[11px] font-medium text-muted">
                                #{product._id?.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1">
                            {colors.slice(0, 3).map((c) => (
                              <span
                                key={c}
                                className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold capitalize"
                              >
                                {c}
                              </span>
                            ))}
                            {colors.length > 3 && (
                              <span className="text-[11px] font-bold text-muted">
                                +{colors.length - 3}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] font-medium text-muted">
                            {product.variants?.length || 0} variants
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-bold">₹{salePrice || price}</p>
                          {salePrice && (
                            <p className="text-[11px] font-semibold">
                              <span className="text-muted line-through">₹{price}</span>{" "}
                              <span className="text-brand">−₹{price - salePrice}</span>
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StockPill units={totalStock} />
                        </td>
                        <td className="px-6 py-3">
                          <ActionButtons product={product} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-1 p-2 lg:hidden">
              {filteredProducts.map((product) => {
                const v = product.variants?.[0];
                const price = v?.price ?? 0;
                const salePrice = v?.isSale ? v?.salePrice : null;
                const totalStock = stockOf(product);
                return (
                  <div key={product._id} className="rounded-[20px] p-2.5 hover:bg-canvas/60">
                    <div className="flex items-start gap-3">
                      <Thumb src={v?.images?.[0]} alt={product.name} className="h-20 w-16" />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-bold leading-snug">
                          {product.name}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">
                            {product.gender || "Men"}
                          </span>
                          <StockPill units={totalStock} />
                        </div>
                        <p className="mt-1.5 text-sm font-bold">
                          ₹{salePrice || price}
                          {salePrice && (
                            <span className="ml-1.5 text-xs font-medium text-muted line-through">
                              ₹{price}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 border-t border-line pt-2">
                      <ActionButtons product={product} compact />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Variant inspector */}
      {inspectingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setInspectingProduct(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-[28px] bg-white sm:rounded-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 pb-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
                  {inspectingProduct.variants?.length || 0} variants
                </p>
                <h3 className="truncate font-display text-2xl font-extrabold tracking-[-0.03em]">
                  {inspectingProduct.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setInspectingProduct(null)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas hover:bg-line"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-6">
              {(inspectingProduct.variants || []).map((v, idx) => (
                <div
                  key={v._id || idx}
                  className="flex items-center gap-4 rounded-[20px] bg-canvas p-3"
                >
                  <Thumb src={v.images?.[0]} alt={v.color} className="h-16 w-14" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold capitalize">
                        {v.color || `Variant ${idx + 1}`}
                      </span>
                      {v.isSale && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Sale
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-muted">
                      ₹{v.isSale && v.salePrice ? v.salePrice : v.price} · {v.images?.length || 0}{" "}
                      photos
                    </p>
                  </div>
                  <StockPill units={Number(v.stock) || 0} />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 p-6 pt-4">
              <button
                type="button"
                onClick={() => setInspectingProduct(null)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-bold hover:border-ink"
              >
                Close
              </button>
              <Link
                to={`/admin/products/edit/${inspectingProduct._id}`}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-brand"
              >
                Open editor
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-[28px] bg-white p-6 sm:rounded-[28px] sm:p-7">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-blush text-red-600">
              <Trash2 size={22} />
            </span>
            <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em]">
              Delete this product?
            </h3>
            <p className="mt-1 text-sm text-muted">
              <b className="text-ink">{productToDelete.name}</b> and its{" "}
              {productToDelete.variants?.length || 0} variants will be removed permanently.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setProductToDelete(null)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-bold hover:border-ink"
              >
                Keep it
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
