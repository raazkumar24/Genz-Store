import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Flame,
  IndianRupee,
  Layers,
  Package,
  PenLine,
  Plus,
  Tag,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { formatPrice, onImageError, resolveImage } from "../utils/product";
import { optimiseImage } from "../components/drop/adapt";

const BAR_TONES = [
  "bg-brand",
  "bg-ink",
  "bg-[#7c6cf0]",
  "bg-[#2fa36b]",
  "bg-[#e7b10a]",
  "bg-[#3d7bf5]",
];

const Metric = ({ tone, icon: Icon, label, value, note, chip }) => (
  <div
    className={`relative flex flex-col justify-between overflow-hidden rounded-[24px] p-5 ring-1 ring-black/5 sm:p-6 ${tone}`}
  >
    <div className="flex items-start justify-between gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-white/80">
        <Icon size={18} />
      </span>
      {chip && (
        <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold">
          {chip}
        </span>
      )}
    </div>
    <div className="mt-7">
      <p className="text-[11px] uppercase tracking-[0.18em] text-ink/60">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-4xl">{value}</p>
      <p className="mt-1 text-xs text-ink/65">{note}</p>
    </div>
  </div>
);

const Thumb = ({ src, alt, className = "h-14 w-12" }) => (
  <span
    className={`grid shrink-0 place-items-center overflow-hidden rounded-[14px] bg-line ${className}`}
  >
    {src ? (
      <img
        src={optimiseImage(resolveImage(src), 240)}
        alt={alt}
        onError={onImageError}
        className="size-full object-cover object-top"
      />
    ) : (
      <Package size={18} className="text-muted" />
    )}
  </span>
);

const Dashboard = () => {
  const { products, loading, error } = useProducts();

  const stats = useMemo(() => {
    if (!products || products.length === 0) {
      return {
        totalProducts: 0,
        totalVariants: 0,
        totalStock: 0,
        inventoryValue: 0,
        lowStockProducts: [],
        outOfStockProducts: [],
        saleProductsCount: 0,
        avgDiscount: 0,
        categoryCounts: {},
        genderCounts: { Men: 0, Women: 0, Unisex: 0 },
      };
    }

    let totalVariants = 0;
    let totalStock = 0;
    let inventoryValue = 0;
    const lowStockProducts = [];
    const outOfStockProducts = [];
    let saleProductsCount = 0;
    let totalDiscountPercent = 0;
    let discountItemsCount = 0;
    const categoryCounts = {};
    const genderCounts = { Men: 0, Women: 0, Unisex: 0 };

    products.forEach((p) => {
      const g = p.gender || "Men";
      genderCounts[g] = (genderCounts[g] || 0) + 1;

      const collections = Array.isArray(p.collection)
        ? p.collection
        : p.collection
          ? [p.collection]
          : ["General"];
      collections.forEach((c) => {
        const cat = c.trim();
        if (cat) {
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        }
      });

      let prodStock = 0;
      let prodHasSale = false;

      (p.variants || []).forEach((v) => {
        totalVariants += 1;
        const vStock = Number(v.stock) || 0;
        const vPrice = Number(v.price) || 0;
        const vSalePrice = Number(v.salePrice) || 0;
        prodStock += vStock;
        inventoryValue += vStock * (v.isSale && vSalePrice > 0 ? vSalePrice : vPrice);

        if (v.isSale && vSalePrice > 0 && vPrice > vSalePrice) {
          prodHasSale = true;
          const discountPct = Math.round(((vPrice - vSalePrice) / vPrice) * 100);
          totalDiscountPercent += discountPct;
          discountItemsCount += 1;
        }
      });

      totalStock += prodStock;
      if (prodHasSale) saleProductsCount += 1;

      if (prodStock === 0) {
        outOfStockProducts.push({ ...p, totalStock: 0 });
      } else if (prodStock <= 5) {
        lowStockProducts.push({ ...p, totalStock: prodStock });
      }
    });

    const avgDiscount =
      discountItemsCount > 0 ? Math.round(totalDiscountPercent / discountItemsCount) : 0;

    return {
      totalProducts: products.length,
      totalVariants,
      totalStock,
      inventoryValue,
      lowStockProducts,
      outOfStockProducts,
      saleProductsCount,
      avgDiscount,
      categoryCounts,
      genderCounts,
    };
  }, [products]);

  const dash = loading ? "—" : null;
  const attention = [...stats.outOfStockProducts, ...stats.lowStockProducts];
  const categories = Object.entries(stats.categoryCounts).sort((a, b) => b[1] - a[1]);
  const genderTotal = Object.values(stats.genderCounts).reduce((a, b) => a + b, 0) || 1;
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="space-y-4 pb-16 font-outfit">
      {error && (
        <div className="flex items-center gap-4 rounded-[24px] bg-blush p-5 text-sm ring-1 ring-black/5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white">
            <AlertTriangle size={18} />
          </span>
          <div>
            <p className="font-semibold">Couldn’t sync with the store database</p>
            <p className="mt-0.5 text-xs text-ink/70">{error}</p>
          </div>
        </div>
      )}

      {/* Hero + quick actions */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="relative overflow-hidden rounded-[26px] bg-ink p-6 text-white sm:p-8">
          <span className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-brand/85 blur-2xl" />
          <span className="pointer-events-none absolute -bottom-20 right-20 size-44 rounded-full bg-butter/15 blur-xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide">
              <span className="size-2 rounded-full bg-green-400" />
              Catalog live · {today}
            </span>
            <h2 className="mt-5 max-w-md text-3xl leading-[0.95] tracking-tight sm:text-5xl">
              <span className="block font-light">Run the drop,</span>
              <span className="block font-bold uppercase tracking-[-0.03em]">
                your way<span className="text-brand">.</span>
              </span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/65">
              Inventory, pricing, Moods & Day Off editorial and restock alerts for GenZ Store in one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to="/admin/products/new"
                className="inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-5 pr-1.5 text-xs font-semibold text-ink transition hover:bg-brand hover:text-white"
              >
                Add new drop
                <span className="grid size-7 place-items-center rounded-full bg-ink text-white">
                  <Plus size={14} />
                </span>
              </Link>
              <Link
                to="/admin/products"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold transition hover:bg-white/10"
              >
                View inventory
              </Link>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-[26px] bg-white p-3 ring-1 ring-black/5">
          <p className="px-3 pb-2 pt-2.5 text-[11px] uppercase tracking-[0.2em] text-muted">
            Quick actions
          </p>
          {[
            {
              to: "/admin/products/new",
              label: "Create a product",
              sub: "Variants, sizes & pricing",
              icon: Plus,
              tone: "bg-blush",
            },
            {
              to: "/admin/collections",
              label: "Store collections",
              sub: "Shop menu & collection pages",
              icon: Layers,
              tone: "bg-lilac",
            },
            {
              to: "/admin/hero-showcase",
              label: "Drop studio",
              sub: "One drop moods & A day off",
              icon: Flame,
              tone: "bg-butter",
            },
          ].map(({ to, label, sub, icon: Icon, tone }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-1 items-center gap-3 rounded-[18px] p-2.5 transition hover:bg-canvas"
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-full ${tone}`}>
                <Icon size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block truncate text-xs text-muted">{sub}</span>
              </span>
              <ArrowRight
                size={15}
                className="text-muted transition group-hover:translate-x-1 group-hover:text-ink"
              />
            </Link>
          ))}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex items-center justify-between rounded-[18px] bg-canvas px-4 py-3 text-xs font-semibold transition hover:bg-line"
          >
            Open storefront
            <ArrowUpRight size={15} />
          </a>
        </section>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          tone="bg-cloud"
          icon={Package}
          label="Products"
          value={dash ?? stats.totalProducts}
          note={`${stats.totalVariants} colour & size variants`}
          chip="Live"
        />
        <Metric
          tone="bg-mint"
          icon={Boxes}
          label="Units in stock"
          value={dash ?? stats.totalStock.toLocaleString("en-IN")}
          note="Across every variant"
          chip={attention.length > 0 ? `${attention.length} need attention` : "Healthy"}
        />
        <Metric
          tone="bg-lilac"
          icon={IndianRupee}
          label="Inventory value"
          value={dash ?? `₹${stats.inventoryValue.toLocaleString("en-IN")}`}
          note="At current selling price"
        />
        <Metric
          tone="bg-blush"
          icon={Tag}
          label="On sale"
          value={dash ?? stats.saleProductsCount}
          note="Products with a markdown"
          chip={stats.avgDiscount > 0 ? `Avg −${stats.avgDiscount}%` : null}
        />
      </div>

      {/* Restock */}
      {attention.length > 0 && (
        <section className="rounded-[26px] bg-butter p-5 ring-1 ring-black/5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-ink/60">Restock alerts</p>
              <h3 className="text-2xl font-bold tracking-tight">
                {attention.length} {attention.length === 1 ? "product is" : "products are"} running low
              </h3>
            </div>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
            >
              Manage stock <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {attention.slice(0, 6).map((item) => {
              const isOut = item.totalStock === 0;
              return (
                <Link
                  key={item._id}
                  to={`/admin/products/edit/${item._id}`}
                  className="group flex items-center gap-3 rounded-[18px] bg-white p-2.5 pr-3.5 ring-1 ring-black/5 transition hover:-translate-y-0.5"
                >
                  <Thumb
                    src={item.variants?.[0]?.images?.[0]}
                    alt={item.name}
                    className="h-14 w-11"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.name}</span>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        isOut ? "bg-blush text-red-800" : "bg-canvas text-ink"
                      }`}
                    >
                      {isOut ? "Sold out" : `${item.totalStock} left`}
                    </span>
                  </span>
                  <PenLine size={14} className="text-muted transition group-hover:text-brand" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Breakdown */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[26px] bg-white p-5 ring-1 ring-black/5 sm:p-6">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Merchandising</p>
              <h3 className="text-2xl font-bold tracking-tight">By collection</h3>
            </div>
            <Link to="/admin/collections" className="text-xs font-semibold text-brand hover:underline">
              Manage collections
            </Link>
          </div>
          {categories.length === 0 ? (
            <p className="rounded-2xl bg-canvas px-4 py-6 text-center text-sm text-muted">
              No collections yet — tag products with a collection to see the split.
            </p>
          ) : (
            <div className="space-y-4">
              {categories.map(([name, count], i) => {
                const pct = Math.round((count / (stats.totalProducts || 1)) * 100);
                return (
                  <div key={name}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-semibold capitalize">{name}</span>
                      <span className="text-xs font-medium tabular-nums text-muted">
                        {count} · {pct}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-canvas">
                      <div
                        className={`h-full rounded-full ${BAR_TONES[i % BAR_TONES.length]} transition-all duration-700`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-[26px] bg-white p-5 ring-1 ring-black/5 sm:p-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Audience</p>
          <h3 className="text-2xl font-bold tracking-tight">Who it’s for</h3>
          <div className="mt-5 flex h-3.5 overflow-hidden rounded-full bg-canvas">
            {Object.entries(stats.genderCounts).map(([g, c], i) => (
              <div
                key={g}
                className={["bg-ink", "bg-brand", "bg-[#7c6cf0]", "bg-[#2fa36b]"][i % 4]}
                style={{ width: `${(c / genderTotal) * 100}%` }}
              />
            ))}
          </div>
          <ul className="mt-5 space-y-2">
            {Object.entries(stats.genderCounts).map(([g, c], i) => (
              <li
                key={g}
                className="flex items-center justify-between rounded-[16px] bg-canvas px-4 py-3 text-sm"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <span
                    className={`size-2.5 rounded-full ${["bg-ink", "bg-brand", "bg-[#7c6cf0]", "bg-[#2fa36b]"][i % 4]}`}
                  />
                  {g}
                </span>
                <span className="text-xs font-medium tabular-nums text-muted">
                  {c} {c === 1 ? "product" : "products"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Latest */}
      <section className="rounded-[26px] bg-white p-3 ring-1 ring-black/5 sm:p-4">
        <div className="flex items-end justify-between gap-3 px-3 pb-3 pt-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Catalog</p>
            <h3 className="text-2xl font-bold tracking-tight">Latest drops</h3>
          </div>
          <Link
            to="/admin/products"
            className="rounded-full bg-canvas px-4 py-2 text-xs font-semibold transition hover:bg-ink hover:text-white"
          >
            View all ({products?.length || 0})
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2 p-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[72px] animate-pulse rounded-[18px] bg-canvas" />
            ))}
          </div>
        ) : products?.length > 0 ? (
          <div className="space-y-1">
            {products.slice(0, 5).map((product) => {
              const v = product.variants?.[0];
              const totalStock = (product.variants || []).reduce((s, x) => s + (x.stock || 0), 0);
              const hasSale = product.variants?.some((x) => x.isSale && x.salePrice > 0);
              const price = v?.price || 0;
              const salePrice = v?.isSale ? v?.salePrice : null;
              return (
                <div
                  key={product._id}
                  className="group flex items-center gap-3 rounded-[18px] p-2.5 transition hover:bg-canvas sm:gap-4"
                >
                  <Thumb
                    src={v?.images?.[0]}
                    alt={product.name}
                    className="h-16 w-12"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold sm:text-base">{product.name}</p>
                      {hasSale && (
                        <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                          Sale
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-semibold tabular-nums">
                        {formatPrice(salePrice || price)}
                        {salePrice && (
                          <span className="ml-1.5 font-normal text-muted line-through">
                            {formatPrice(price)}
                          </span>
                        )}
                      </span>
                      <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium group-hover:bg-white">
                        {product.gender || "Men"}
                      </span>
                      <span
                        className={`font-semibold ${
                          totalStock > 5
                            ? "text-green-700"
                            : totalStock > 0
                              ? "text-amber-700"
                              : "text-red-600"
                        }`}
                      >
                        {totalStock > 0 ? `${totalStock} in stock` : "Sold out"}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/admin/products/edit/${product._id}`}
                    aria-label={`Edit ${product.name}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
                  >
                    <PenLine size={13} />
                    <span className="hidden sm:inline">Edit</span>
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="px-4 py-12 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-butter">
              <Package size={22} />
            </span>
            <p className="mt-3 text-sm font-semibold">No products yet</p>
            <p className="text-xs text-muted">Your first drop will show up here.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
