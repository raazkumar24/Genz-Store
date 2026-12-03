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
import { CardSkeleton } from "../components/ProductGrid";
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
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:px-8">
        <CardSkeleton />
        <div className="space-y-4 pt-4">
          {[60, 90, 40, 100, 70].map((w) => (
            <div
              key={w}
              className="h-6 animate-pulse rounded-full bg-[#e9e3d9]"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Fit not found</h1>
        <p className="mt-3 text-muted">
          This piece may have sold out or moved. Plenty more in the rotation though.
        </p>
        <Link
          to="/new-arrivals"
          className="mt-8 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white hover:bg-brand"
        >
          Browse new arrivals
        </Link>
      </div>
    );
  }

  const details = product.productDetails || {};
  const highlights = details.topHighlights?.filter(Boolean) || [];
  const meta = [
    details.fit || product.fit,
    details.gsm || product.gsm,
    details.material || product.material,
  ].filter(Boolean);
  const step = (d) => setQuantity((q) => Math.min(Math.max(1, q + d), Math.max(1, stock || 1)));

  return (
    <div className="w-full pb-28 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-1 text-xs font-semibold text-muted"
        >
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
          <ChevronRight size={13} />
          <Link to="/new-arrivals" className="hover:text-ink">
            Shop
          </Link>
          <ChevronRight size={13} />
          <span className="line-clamp-1 text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          {/* Gallery */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-[32px] bg-[#ece6dc]">
              <div className="aspect-[4/5]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={images[imageIndex]}
                    src={images[imageIndex]}
                    alt={`${product.name} — view ${imageIndex + 1}`}
                    onError={onImageError}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="h-full w-full cursor-zoom-in object-cover object-top"
                    onClick={() => setLightbox(true)}
                  />
                </AnimatePresence>
              </div>
              <div className="absolute left-4 top-4 flex gap-2">
                {pricing.onSale && (
                  <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white">
                    -{pricing.discount}%
                  </span>
                )}
                {colorVariant?.isNewArrival && (
                  <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold">New</span>
                )}
              </div>
              <div className="absolute right-4 top-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={fav ? "Remove from wishlist" : "Add to wishlist"}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm transition hover:scale-105"
                >
                  <Heart size={19} className={fav ? "fill-brand text-brand" : ""} />
                </button>
                <button
                  type="button"
                  onClick={share}
                  aria-label="Share"
                  className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm transition hover:scale-105"
                >
                  <Share2 size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox(true)}
                  aria-label="Zoom"
                  className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm transition hover:scale-105"
                >
                  <ZoomIn size={18} />
                </button>
              </div>
              {images.length > 1 && (
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => setImageIndex((i) => (i - 1 + images.length) % images.length)}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/90 backdrop-blur"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold tabular-nums backdrop-blur">
                    {imageIndex + 1} / {images.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setImageIndex((i) => (i + 1) % images.length)}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/90 backdrop-blur"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto hide-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setImageIndex(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#ece6dc] transition sm:h-24 sm:w-20 ${
                      i === imageIndex
                        ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                        : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      onError={onImageError}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Buy box */}
          <div className="lg:pt-2">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">
                  {product.brand}
                </span>
              )}
              {product.gender && (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">
                  {product.gender}
                </span>
              )}
            </div>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-5xl">
              {product.name}
            </h1>
            {meta.length > 0 && (
              <p className="mt-3 text-sm font-semibold text-muted">{meta.join(" · ")}</p>
            )}

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold">
                {formatPrice(pricing.final)}
              </span>
              {pricing.onSale && (
                <>
                  <span className="text-lg text-muted line-through">
                    {formatPrice(pricing.price)}
                  </span>
                  <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-green-800">
                    You save {formatPrice(pricing.price - pricing.final)}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>

            {colors.length > 0 && (
              <div className="mt-8">
                <p className="mb-3 text-sm font-bold">
                  Colour:{" "}
                  <span className="font-semibold capitalize text-muted">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      title={c}
                      aria-label={c}
                      aria-pressed={c === selectedColor}
                      onClick={() => selectColor(c)}
                      className={`h-11 w-11 rounded-full border border-black/10 transition ${
                        c === selectedColor
                          ? "ring-2 ring-ink ring-offset-[3px] ring-offset-canvas"
                          : "hover:scale-110"
                      }`}
                      style={{ backgroundColor: colorToHex(c) }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold">
                  Size: <span className="font-semibold text-muted">{selectedSize || "Select"}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSizeChart(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline"
                >
                  <Ruler size={15} /> Size guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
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
                      className={`relative h-12 min-w-14 rounded-2xl border px-4 text-sm font-bold transition ${
                        active
                          ? "border-ink bg-ink text-white"
                          : out
                            ? "cursor-not-allowed border-line bg-transparent text-muted/50 line-through"
                            : "border-line bg-white hover:border-ink"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {selectedVariant && stock > 0 && stock <= 5 && (
                <p className="mt-3 text-sm font-bold text-brand">Only {stock} left in this size</p>
              )}
            </div>

            <div className="mt-8 hidden gap-3 md:flex">
              <div className="flex items-center rounded-full border border-line bg-white">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Decrease quantity"
                  className="grid h-14 w-12 place-items-center"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Increase quantity"
                  className="grid h-14 w-12 place-items-center"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                type="button"
                onClick={handleAdd}
                className={`inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full text-sm font-bold text-white transition ${
                  justAdded ? "bg-green-600" : "bg-ink hover:bg-ink-soft"
                }`}
              >
                {justAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
                {justAdded ? "Added to bag" : "Add to bag"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleBuy}
              className="mt-3 hidden h-14 w-full items-center justify-center rounded-full bg-brand text-sm font-bold text-white transition hover:bg-brand-dark md:flex"
            >
              Buy now
            </button>

            <form
              onSubmit={checkPincode}
              className="mt-8 rounded-[24px] border border-line bg-white p-5"
            >
              <label htmlFor="pincode" className="flex items-center gap-2 text-sm font-bold">
                <MapPin size={16} /> Check delivery
              </label>
              <div className="mt-3 flex gap-2">
                <input
                  id="pincode"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value.replace(/\D/g, ""));
                    setPincodeOk(false);
                  }}
                  placeholder="Enter pincode"
                  className="h-11 flex-1 rounded-full border border-line bg-canvas px-4 text-sm font-semibold outline-none focus:border-ink"
                />
                <button
                  type="submit"
                  className="rounded-full bg-ink px-5 text-sm font-bold text-white hover:bg-brand"
                >
                  Check
                </button>
              </div>
              {pincodeOk && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-green-700">
                  <Check size={15} /> Delivery in 3–5 days. Free shipping over ₹999.
                </p>
              )}
            </form>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                [Truck, "Free shipping", "over ₹999"],
                [RotateCcw, "14-day", "exchange"],
                [ShieldCheck, "Secure", "checkout"],
              ].map(([Icon, a, b]) => (
                <div
                  key={a}
                  className="flex flex-col items-center rounded-[20px] bg-white/60 px-2 py-4 text-center"
                >
                  <Icon size={19} />
                  <p className="mt-2 text-xs font-bold">{a}</p>
                  <p className="text-[11px] text-muted">{b}</p>
                </div>
              ))}
            </div>

            {(product.description || highlights.length > 0) && (
              <div className="mt-8">
                {product.description && (
                  <p className="text-[15px] leading-relaxed text-ink/80">{product.description}</p>
                )}
                {highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-sm">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-butter">
                          <Check size={12} />
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-16">
          <ProductAccordion product={product} />
        </div>
      </div>

      <SimilarProducts currentProduct={product} allProducts={products} />

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 p-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 pl-1">
            <p className="font-display text-xl font-extrabold leading-none">
              {formatPrice(pricing.final)}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">
              {selectedSize ? `Size ${selectedSize}` : "Select size"} · {selectedColor}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            aria-label="Add to bag"
            className={`grid h-12 w-12 place-items-center rounded-full text-white ${justAdded ? "bg-green-600" : "bg-ink"}`}
          >
            {justAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
          </button>
          <button
            type="button"
            onClick={handleBuy}
            className="h-12 rounded-full bg-brand px-6 text-sm font-bold text-white"
          >
            Buy now
          </button>
        </div>
      </div>

      <Modal
        open={lightbox}
        onClose={() => setLightbox(false)}
        label="Image viewer"
        className="max-w-4xl"
      >
        <div className="relative mx-auto flex max-h-[92vh] flex-col items-center p-4">
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Close"
            className="absolute right-6 top-6 z-10 grid h-11 w-11 place-items-center rounded-full bg-white"
          >
            <X size={18} />
          </button>
          <img
            src={images[imageIndex]}
            alt={product.name}
            onError={onImageError}
            className="max-h-[78vh] w-auto rounded-[28px] object-contain"
          />
          {images.length > 1 && (
            <div className="mt-4 flex gap-2">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`h-16 w-14 overflow-hidden rounded-xl ${i === imageIndex ? "ring-2 ring-white" : "opacity-50"}`}
                >
                  <img
                    src={img}
                    alt=""
                    onError={onImageError}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={sizeChart}
        onClose={() => setSizeChart(false)}
        label="Size guide"
        className="max-w-xl"
      >
        <div className="rounded-t-[28px] bg-white p-6 sm:rounded-[28px] sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold">Size guide</h2>
              <p className="mt-1 text-sm text-muted">
                Oversized fit — size down for a regular look.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSizeChart(false)}
              aria-label="Close"
              className="grid h-10 w-10 place-items-center rounded-full bg-canvas"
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
                className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase ${unit === u ? "bg-ink text-white" : ""}`}
              >
                {u}
              </button>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-canvas text-left text-xs font-bold uppercase tracking-wider text-muted">
                <tr>
                  {["Size", "Chest", "Length", "Shoulder", "Sleeve"].map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map(([size, values]) => (
                  <tr
                    key={size}
                    className={`border-t border-line ${size === selectedSize ? "bg-butter/50" : ""}`}
                  >
                    <td className="px-4 py-3 font-bold">{size}</td>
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
