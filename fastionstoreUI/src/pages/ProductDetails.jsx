import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import ProductAccordion from "../components/ProductAccordion";
import SimilarProducts from "../components/SimilarProducts";
import { displayName, optimiseImage, primaryCategory, toneForProduct } from "../components/drop/adapt";
import { EASE_OUT } from "../utils/motion";
import {
  colorToHex,
  formatPrice,
  getPricing,
  getVariantImages,
  onImageError,
  parseSizes,
} from "../utils/product";

const SIZE_CHART = [
  ["S", [42, 28, 21, 8.5]],
  ["M", [44, 29, 22, 9]],
  ["L", [46, 30, 23, 9.5]],
  ["XL", [48, 31, 24, 10]],
  ["XXL", [50, 32, 25, 10.5]],
];
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "3XL"];
const sortSizes = (a, b) => {
  const ia = SIZE_ORDER.indexOf(a.toUpperCase());
  const ib = SIZE_ORDER.indexOf(b.toUpperCase());
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
};

const Modal = ({ open, onClose, children, label, className = "" }) => (
  <AnimatePresence>
    {open && (
      <div
        className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <motion.div
          className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className={`relative w-full ${className}`}
        >
          {children}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const ProductDetails = () => {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const variantId = searchParams.get("variant");
  const sizeParam = searchParams.get("size");

  const { loading, getProductById, products } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToast } = useToast();
  const product = getProductById(productId);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [sizeChart, setSizeChart] = useState(false);
  const [unit, setUnit] = useState("in");
  const [pincode, setPincode] = useState("");
  const [pincodeOk, setPincodeOk] = useState(false);

  const variants = useMemo(() => product?.variants || [], [product]);
  const hasSize = (v, size) => parseSizes(v.size).includes(size);

  // Pick initial colour/size from the URL or the first in-stock variant
  useEffect(() => {
    if (!variants.length) return;
    const start =
      (variantId && variants.find((v) => v._id === variantId)) ||
      variants.find((v) => v.stock > 0) ||
      variants[0];
    const sizes = parseSizes(start.size);
    setSelectedSize(sizeParam && sizes.includes(sizeParam) ? sizeParam : sizes[0] || "");
    setSelectedColor(start.color || "");
    setQuantity(1);
  }, [variants, variantId, sizeParam]);

  const colors = useMemo(
    () => [...new Set(variants.map((v) => v.color).filter(Boolean))],
    [variants],
  );
  const sizesForColor = useMemo(() => {
    const map = new Map();
    variants
      .filter((v) => !selectedColor || v.color === selectedColor)
      .forEach((v) =>
        parseSizes(v.size).forEach((s) =>
          map.set(s, Math.max(map.get(s) ?? 0, Number(v.stock) || 0)),
        ),
      );
    return [...map.entries()].sort(([a], [b]) => sortSizes(a, b));
  }, [variants, selectedColor]);

  const selectedVariant = variants.find(
    (v) => hasSize(v, selectedSize) && v.color === selectedColor,
  );
  const colorVariant =
    selectedVariant || variants.find((v) => v.color === selectedColor) || variants[0];
  const images = useMemo(() => getVariantImages(colorVariant, product), [colorVariant, product]);
  const pricing = getPricing(product, colorVariant);
  const stock = Number(selectedVariant?.stock ?? 0);
  const fav = product ? isInWishlist(product._id) : false;

  useEffect(() => setImageIndex(0), [selectedColor]);

  const selectSize = (size) => {
    setSelectedSize(size);
    if (!variants.some((v) => hasSize(v, size) && v.color === selectedColor)) {
      const alt =
        variants.find((v) => hasSize(v, size) && v.stock > 0) ||
        variants.find((v) => hasSize(v, size));
      setSelectedColor(alt?.color || "");
    }
  };

  const selectColor = (color) => {
    setSelectedColor(color);
    if (!variants.some((v) => v.color === color && hasSize(v, selectedSize))) {
      const alt =
        variants.find((v) => v.color === color && v.stock > 0) ||
        variants.find((v) => v.color === color);
      setSelectedSize(parseSizes(alt?.size)[0] || "");
    }
  };

  const validate = () => {
    if (!selectedSize) return (addToast("Pick a size first", "error"), false);
    if (!selectedVariant) return (addToast("Pick a size and colour", "error"), false);
    if (stock <= 0) return (addToast("That size is sold out", "error"), false);
    return true;
  };

  const handleAdd = () => {
    if (!validate()) return;
    addToCart(product, selectedVariant, quantity, selectedSize, selectedColor);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2200);
  };

  const handleBuy = () => {
    if (!validate()) return;
    addToCart(product, selectedVariant, quantity, selectedSize, selectedColor);
    navigate("/cart");
  };

  const share = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product.name,
          text: `Check out ${product.name} on GenZ Store`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      addToast("Link copied to clipboard", "info");
    }
  };

  const checkPincode = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setPincodeOk(true);
      addToast("Delivery available to your pincode", "success");
    } else {
      setPincodeOk(false);
      addToast("Enter a valid 6-digit pincode", "error");
    }
  };

  if (loading && !product) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 font-outfit sm:px-6 lg:grid-cols-2 lg:px-8">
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

  const details = product.productDetails || {};
  const highlights = details.topHighlights?.filter(Boolean) || [];
  const meta = [details.fit || product.fit, details.gsm || product.gsm, details.material || product.material].filter(
    Boolean,
  );
  const step = (d) => setQuantity((q) => Math.min(Math.max(1, q + d), Math.max(1, stock || 1)));
  const tone = toneForProduct(product);
  const name = displayName(product);
  const total = images.length;
  const go = (d) => setImageIndex((i) => (i + d + total) % total);

  return (
    <div className="w-full pb-28 font-outfit md:pb-0">
      {/* Colour-washed buy area, same language as the quick view */}
      <section className="transition-colors duration-500" style={{ backgroundColor: tone.tint }}>
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-6 sm:px-6 lg:px-8 lg:pb-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-xs text-ink/55">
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

          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            {/* Gallery */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className="flex gap-3">
                {total > 1 && (
                  <div className="hidden w-16 shrink-0 flex-col gap-2 md:flex">
                    {images.map((img, i) => (
                      <button
                        key={img + i}
                        type="button"
                        onClick={() => setImageIndex(i)}
                        aria-label={`View image ${i + 1}`}
                        aria-current={i === imageIndex}
                        className={`aspect-[3/4] overflow-hidden rounded-xl transition ${
                          i === imageIndex ? "ring-2 ring-ink ring-offset-2" : "opacity-55 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: tone.backdrop, "--tw-ring-offset-color": tone.tint }}
                      >
                        <img src={optimiseImage(img, 160)} alt="" onError={onImageError} className="size-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative min-w-0 flex-1">
                  <div
                    className="relative aspect-[4/5] overflow-hidden rounded-[24px] shadow-[0_40px_80px_-36px_rgba(0,0,0,0.45)]"
                    style={{ backgroundColor: tone.backdrop }}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.img
                        key={images[imageIndex]}
                        src={optimiseImage(images[imageIndex], 1200)}
                        alt={`${name} — view ${imageIndex + 1}`}
                        onError={onImageError}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE_OUT }}
                        className="absolute inset-0 size-full cursor-zoom-in object-cover"
                        onClick={() => setLightbox(true)}
                      />
                    </AnimatePresence>

                    <div className="pointer-events-none absolute left-4 top-4 flex gap-1.5">
                      {pricing.onSale && (
                        <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold">-{pricing.discount}%</span>
                      )}
                      {colorVariant?.isNewArrival && (
                        <span className="rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-white">New</span>
                      )}
                    </div>

                    <div className="absolute right-4 top-4 flex flex-col gap-2">
                      {[
                        [fav ? "Remove from wishlist" : "Add to wishlist", () => toggleWishlist(product), <Heart key="h" size={18} className={fav ? "fill-brand text-brand" : ""} />],
                        ["Share", share, <Share2 key="s" size={17} />],
                        ["Zoom", () => setLightbox(true), <ZoomIn key="z" size={17} />],
                      ].map(([label, onClick, icon]) => (
                        <button
                          key={label}
                          type="button"
                          onClick={onClick}
                          aria-label={label}
                          className="grid size-10 place-items-center rounded-full bg-white/90 shadow-sm transition hover:scale-110"
                        >
                          {icon}
                        </button>
                      ))}
                    </div>

                    {total > 1 && (
                      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                        <button
                          type="button"
                          aria-label="Previous image"
                          onClick={() => go(-1)}
                          className="grid size-10 place-items-center rounded-full bg-white/90 transition hover:bg-ink hover:text-white"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span className="flex gap-1.5">
                          {images.map((_, i) => (
                            <span
                              key={i}
                              className={`h-1.5 rounded-full transition-all duration-300 ${i === imageIndex ? "w-5 bg-white" : "w-1.5 bg-white/60"}`}
                            />
                          ))}
                        </span>
                        <button
                          type="button"
                          aria-label="Next image"
                          onClick={() => go(1)}
                          className="grid size-10 place-items-center rounded-full bg-white/90 transition hover:bg-ink hover:text-white"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    )}
                  </div>

                  {total > 1 && (
                    <div className="hide-scrollbar mt-3 flex gap-2 overflow-x-auto md:hidden">
                      {images.map((img, i) => (
                        <button
                          key={img + i}
                          type="button"
                          onClick={() => setImageIndex(i)}
                          aria-label={`View image ${i + 1}`}
                          className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl transition ${
                            i === imageIndex ? "ring-2 ring-ink" : "opacity-55"
                          }`}
                          style={{ backgroundColor: tone.backdrop }}
                        >
                          <img src={optimiseImage(img, 160)} alt="" onError={onImageError} className="size-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Buy box */}
            <div className="stagger-in lg:pt-4">
              <p className="text-[11px] text-ink/55">
                {[product.brand, primaryCategory(product), product.gender, colorVariant?.isNewArrival && "New this week"]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <div>
                <h1 className="mt-3 text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] sm:text-5xl lg:text-6xl">
                  {name}
                </h1>
                {name !== product.name && <p className="mt-3 max-w-lg text-sm text-ink/55">{product.name}</p>}
                {meta.length > 0 && <p className="mt-2 text-sm text-ink/55">{meta.join(" · ")}</p>}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-3xl font-semibold tabular-nums">{formatPrice(pricing.final)}</span>
                {pricing.onSale && (
                  <>
                    <span className="text-lg tabular-nums text-ink/40 line-through">{formatPrice(pricing.price)}</span>
                    <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white">
                      Save {formatPrice(pricing.price - pricing.final)}
                    </span>
                  </>
                )}
                <span className="w-full text-xs text-ink/50">Inclusive of all taxes</span>
              </div>

              {product.description && (
                <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink/70">{product.description}</p>
              )}

              {colors.length > 0 && (
                <fieldset className="mt-7">
                  <legend className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                    Colour <span className="font-normal normal-case tracking-normal text-ink/55">· {selectedColor}</span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        title={c}
                        aria-label={c}
                        aria-pressed={c === selectedColor}
                        onClick={() => selectColor(c)}
                        className={`size-10 rounded-full ring-offset-2 transition ${
                          c === selectedColor ? "ring-2 ring-ink" : "ring-1 ring-black/15 hover:scale-110"
                        }`}
                        style={{ backgroundColor: colorToHex(c), "--tw-ring-offset-color": tone.tint }}
                      />
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset className="mt-6">
                <div className="flex items-center justify-between">
                  <legend className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                    Size <span className="font-normal normal-case tracking-normal text-ink/55">· {selectedSize || "Select"}</span>
                  </legend>
                  <button
                    type="button"
                    onClick={() => setSizeChart(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                  >
                    <Ruler size={14} /> Size guide
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sizesForColor.map(([size, qty]) => {
                    const out = qty <= 0;
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={out}
                        aria-pressed={active}
                        onClick={() => selectSize(size)}
                        className={`h-10 min-w-12 rounded-[12px] px-3 text-sm font-medium transition ${
                          active
                            ? "bg-ink text-white"
                            : out
                              ? "cursor-not-allowed text-ink/30 line-through"
                              : "bg-white/80 hover:bg-white"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {selectedVariant && stock > 0 && stock <= 5 && (
                  <p className="mt-3 text-sm font-medium text-brand">Only {stock} left in this size</p>
                )}
              </fieldset>

              <div className="mt-8 hidden flex-wrap items-center gap-2 md:flex">
                <div className="flex items-center rounded-full bg-white/80">
                  <button type="button" onClick={() => step(-1)} aria-label="Decrease quantity" className="grid size-12 place-items-center">
                    <Minus size={15} />
                  </button>
                  <span className="w-6 text-center font-medium tabular-nums">{quantity}</span>
                  <button type="button" onClick={() => step(1)} aria-label="Increase quantity" className="grid size-12 place-items-center">
                    <Plus size={15} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.02] active:scale-95 ${
                    justAdded ? "bg-green-700" : "bg-ink"
                  }`}
                >
                  {justAdded ? <Check size={17} /> : <ShoppingBag size={17} />}
                  {justAdded ? "Added to bag" : `Add to bag · ${formatPrice(pricing.final * quantity)}`}
                </button>
                <button
                  type="button"
                  onClick={handleBuy}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-medium transition hover:bg-ink hover:text-white"
                >
                  Buy now
                </button>
              </div>

              <form onSubmit={checkPincode} className="mt-6 flex max-w-md items-center rounded-full bg-white/80 p-1.5">
                <label htmlFor="pincode" className="flex items-center gap-2 pl-3 text-ink/55">
                  <MapPin size={16} />
                  <span className="sr-only">Check delivery pincode</span>
                </label>
                <input
                  id="pincode"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value.replace(/\D/g, ""));
                    setPincodeOk(false);
                  }}
                  placeholder="Pincode for delivery date"
                  className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-ink/40"
                />
                <button type="submit" className="h-10 rounded-full bg-ink px-5 text-sm font-medium text-white">
                  Check
                </button>
              </form>
              {pincodeOk && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-green-800">
                  <Check size={15} /> Delivery in 3–5 days. Free shipping over ₹999.
                </p>
              )}

              <ul className="mt-6 grid max-w-md grid-cols-3 gap-2 text-center">
                {[
                  [Truck, "Free shipping", "over ₹999"],
                  [RotateCcw, "14-day", "exchange"],
                  [ShieldCheck, "Secure", "checkout"],
                ].map(([Icon, a, b]) => (
                  <li key={a} className="rounded-2xl bg-white/50 px-2 py-3">
                    <Icon size={17} className="mx-auto" />
                    <p className="mt-1.5 text-xs font-medium">{a}</p>
                    <p className="text-[11px] text-ink/50">{b}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">The details</p>
            <h2 className="mt-2">
              <span className="block text-2xl font-light tracking-tight md:text-3xl">Made to</span>
              <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">Last</span>
            </h2>
            {highlights.length > 0 && (
              <ul className="mt-6 space-y-2.5">
                {highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-ink/75">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full" style={{ backgroundColor: tone.tint }}>
                      <Check size={12} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <ProductAccordion product={product} />
        </div>
      </section>

      <SimilarProducts currentProduct={product} allProducts={products} />

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-canvas/95 p-3 shadow-[0_-12px_30px_-20px_rgba(0,0,0,0.3)] md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 pl-1">
            <p className="text-xl font-semibold leading-none tabular-nums">{formatPrice(pricing.final)}</p>
            <p className="mt-1 truncate text-[11px] text-muted">
              {selectedSize ? `Size ${selectedSize}` : "Select size"} · {selectedColor}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            aria-label="Add to bag"
            className={`grid size-12 place-items-center rounded-full text-white transition ${justAdded ? "bg-green-700" : "bg-ink"}`}
          >
            {justAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
          </button>
          <button type="button" onClick={handleBuy} className="h-12 rounded-full bg-brand px-6 text-sm font-medium text-white">
            Buy now
          </button>
        </div>
      </div>

      <Modal open={lightbox} onClose={() => setLightbox(false)} label="Image viewer" className="max-w-4xl">
        <div className="relative mx-auto flex max-h-[92vh] flex-col items-center p-4">
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Close"
            className="absolute right-6 top-6 z-10 grid size-10 place-items-center rounded-full bg-white"
          >
            <X size={18} />
          </button>
          <img
            src={images[imageIndex]}
            alt={name}
            onError={onImageError}
            className="max-h-[78vh] w-auto rounded-[24px] object-contain"
            style={{ backgroundColor: tone.backdrop }}
          />
          {total > 1 && (
            <div className="mt-4 flex gap-2">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`h-16 w-12 overflow-hidden rounded-lg transition ${i === imageIndex ? "ring-2 ring-white" : "opacity-50"}`}
                >
                  <img src={optimiseImage(img, 160)} alt="" onError={onImageError} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <Modal open={sizeChart} onClose={() => setSizeChart(false)} label="Size guide" className="max-w-xl">
        <div className="rounded-t-[28px] bg-paper p-6 font-outfit sm:rounded-[28px] sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-2xl font-light tracking-tight">Size</p>
              <h2 className="text-4xl font-bold uppercase leading-none tracking-[-0.03em]">Guide</h2>
              <p className="mt-2 text-sm text-muted">Oversized fit — size down for a regular look.</p>
            </div>
            <button
              type="button"
              onClick={() => setSizeChart(false)}
              aria-label="Close"
              className="grid size-10 place-items-center rounded-full bg-ink text-white"
            >
              <X size={18} />
            </button>
          </div>
          <div className="mt-5 inline-flex rounded-full bg-canvas p-1">
            {["in", "cm"].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium uppercase transition ${unit === u ? "bg-ink text-white" : ""}`}
              >
                {u}
              </button>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-line">
            <table className="w-full text-sm">
              <thead className="bg-canvas text-left text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  {["Size", "Chest", "Length", "Shoulder", "Sleeve"].map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map(([size, values]) => (
                  <tr key={size} className={`border-t border-line ${size === selectedSize ? "bg-butter/50" : ""}`}>
                    <td className="px-4 py-3 font-semibold">{size}</td>
                    {values.map((v, i) => (
                      <td key={i} className="px-4 py-3 tabular-nums">
                        {unit === "in" ? `${v}"` : `${Math.round(v * 2.54 * 2) / 2} cm`}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProductDetails;
