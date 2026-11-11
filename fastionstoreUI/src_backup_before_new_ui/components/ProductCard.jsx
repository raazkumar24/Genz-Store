import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { Heart } from "lucide-react";
import { motion, useAnimationControls } from "motion/react";

// Simple color mapper for swatches
const colorMap = {
  black: "#111111",
  "carbon black": "#1A1A1A",
  "pitch black": "#0A0A0A",
  white: "#FFFFFF",
  swanwhite: "#F5F5F0",
  red: "#EF4444",
  crimson: "#DC2626",
  "crimson red": "#DC2626",
  wine: "#7F1D1D",
  "wine red": "#7F1D1D",
  maroon: "#800000",
  "oxblood maroon": "#4A0E17",
  brown: "#78350F",
  coffee: "#4B2E1E",
  "coffee brown": "#4B2E1E",
  mocha: "#5C3A21",
  blue: "#2563EB",
  sky: "#38BDF8",
  "sky blue": "#38BDF8",
  "glacier blue": "#93C5FD",
  navy: "#1E3A8A",
  green: "#22C55E",
  olive: "#4D7C0F",
  yellow: "#EAB308",
  pink: "#EC4899",
  purple: "#A855F7",
  orange: "#FF3B00",
  gray: "#6B7280",
  grey: "#6B7280",
  beige: "#D4B996",
  cream: "#EDE6D6",
  "raw ecru": "#F4F0EA",
};

const ProductCard = ({ product, highlight: highlightProp = false, dark = false }) => {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [added, setAdded] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const heartControls = useAnimationControls();

  // Sync / reset manual swatch selection when product or active display variant changes
  useEffect(() => {
    setSelectedVariantId(null);
  }, [product._id, product.displayVariant?._id, product.matchedVariant?._id]);

  const isFav = isInWishlist(product._id);

  // Active variant resolution
  const activeVariant =
    (selectedVariantId && product.variants?.find((v) => v._id === selectedVariantId)) ||
    product.displayVariant ||
    product.matchedVariant ||
    product.variants?.find((variant) => variant.stock > 0) ||
    product.variants?.[0];

  const isItemInCart = isInCart(product._id, activeVariant?._id) || isInCart(product._id);

  const isOutOfStock =
    product.variants?.length > 0 &&
    product.variants.every((variant) => variant.stock === 0) &&
    product.stock === 0;

  // Base retail display price
  const displayPrice = Number(activeVariant?.price || product.price || 0);

  const colors = [
    ...new Set((product.variants || []).map((v) => v.color).filter(Boolean)),
  ].slice(0, 5);

  const isProductTrending =
    activeVariant?.isTrending ||
    (activeVariant?.keywords &&
      activeVariant.keywords.some((k) => k.toLowerCase() === "hot"));

  const isHighlight = highlightProp || isProductTrending;

  // Check if active variant has an active discounted salePrice
  const isVariantOnSale = Boolean(
    (activeVariant?.isSale || (activeVariant?.salePrice && Number(activeVariant.salePrice) > 0)) &&
    Number(activeVariant?.salePrice) > 0 &&
    Number(activeVariant?.salePrice) < displayPrice
  );

  // Check if any variant is on sale when no specific variant has been selected
  const hasAnySaleVariant = Boolean(
    !selectedVariantId &&
    (product.variants || []).some(
      (v) => (v.isSale || (v.salePrice && Number(v.salePrice) > 0)) &&
             Number(v.salePrice) > 0 &&
             Number(v.salePrice) < Number(v.price || displayPrice)
    )
  );

  let salePrice = 0;
  if (isVariantOnSale) {
    salePrice = Number(activeVariant.salePrice);
  } else if (hasAnySaleVariant) {
    const saleVariants = (product.variants || []).filter(
      (v) => (v.isSale || (v.salePrice && Number(v.salePrice) > 0)) &&
             Number(v.salePrice) > 0 &&
             Number(v.salePrice) < Number(v.price || displayPrice)
    );
    if (saleVariants.length > 0) {
      salePrice = Math.min(...saleVariants.map((v) => Number(v.salePrice)));
    }
  } else if (
    product.isSale &&
    product.salePrice &&
    Number(product.salePrice) > 0 &&
    Number(product.salePrice) < displayPrice
  ) {
    salePrice = Number(product.salePrice);
  }

  const isSaleActive = Boolean(salePrice > 0 && displayPrice > salePrice);

  // Dynamically calculate exact discount percentage from actual retail price and sale price.
  // Never default or fallback to random 20% discount.
  const discountPercent = isSaleActive
    ? Math.round(((displayPrice - salePrice) / displayPrice) * 100)
    : 0;

  const primaryImage =
    activeVariant?.images?.length > 0
      ? activeVariant.images[0]
      : product.image || "/models/model1.png";
  const secondaryImage =
    activeVariant?.images?.length > 1
      ? activeVariant.images[1]
      : primaryImage;

  const productUrl = `/products/${product._id}${
    activeVariant && activeVariant._id ? `?variant=${activeVariant._id}` : ""
  }`;

  // Active color string
  const activeColorName = activeVariant?.color || colors[0] || "Black";

  const fmt = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
  const extraColors = Math.max(0, new Set((product.variants || []).map((v) => v.color).filter(Boolean)).size - colors.length);

  const resolveSwatch = (c) => {
    const cleanColor = c.split(/[- ]+/).pop().toLowerCase();
    const directColor = c.replace(/[^a-zA-Z]/g, "").toLowerCase();
    return colorMap[c.toLowerCase()] || colorMap[directColor] || colorMap[cleanColor] || c;
  };

  const textMain = dark ? "text-white" : "text-[var(--color-text)]";
  const textMuted = dark ? "text-white/50" : "text-[var(--color-text-muted)]";

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col"
    >
      <div className={`relative aspect-[3/4] w-full overflow-hidden select-none ${dark ? "bg-white/5" : "bg-[var(--color-surface)]"}`}>
        <Link to={productUrl} className="block h-full w-full" aria-label={product.name}>
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              secondaryImage !== primaryImage && isHovered ? "opacity-0" : "opacity-100"
            } ${isHovered ? "scale-[1.04]" : "scale-100"}`}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/models/model1.png";
            }}
          />
          {secondaryImage !== primaryImage && (
            <img
              src={secondaryImage}
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isHovered ? "opacity-100 scale-[1.04]" : "opacity-0 scale-100"
              }`}
            />
          )}
        </Link>

        {/* Labels */}
        <div className="pointer-events-none absolute left-0 top-0 z-20 flex flex-col items-start">
          {isSaleActive && discountPercent > 0 && (
            <span className="bg-[var(--color-primary)] text-white px-2 py-1 text-[11px] font-bold tabular-nums">
              −{discountPercent}%
            </span>
          )}
          {isHighlight && (
            <span className="bg-[var(--color-text)] text-white px-2 py-1 text-[11px] font-semibold">Hot</span>
          )}
          {(added || isItemInCart) && (
            <span className="bg-[var(--color-volt)] text-[var(--color-text)] px-2 py-1 text-[11px] font-semibold">
              {added ? "Added" : "In bag"}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
            heartControls.start({ scale: [1, 1.35, 0.9, 1], transition: { duration: 0.45 } });
          }}
          className="absolute top-1.5 right-1.5 z-30 flex h-9 w-9 items-center justify-center"
          title={isFav ? "Remove from wishlist" : "Add to wishlist"}
          aria-label={isFav ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isFav}
        >
          <motion.span animate={heartControls} className="flex">
            <Heart
              size={18}
              strokeWidth={1.8}
              className={`transition-colors ${isFav ? "fill-[var(--color-primary)] text-[var(--color-primary)]" : "text-[var(--color-text)]"}`}
            />
          </motion.span>
        </button>

        {/* Quick add (pointer devices) */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 hidden sm:block bg-[var(--color-bg)] border-t border-[var(--color-text)] p-2.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isHovered ? "translate-y-0" : "translate-y-[calc(100%+2px)]"
          }`}
        >
          <div className="flex items-center justify-between mb-2 text-[11px]">
            <span className="font-semibold text-[var(--color-text)]">{added ? "Added to bag" : "Quick add"}</span>
            <span className="font-mono text-[var(--color-text-subtle)] capitalize">{activeColorName}</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {["S", "M", "L", "XL", "XXL"].map((sz) => {
              const szVariant =
                product.variants?.find(
                  (v) => v.size?.toUpperCase() === sz && v.color?.toLowerCase() === activeVariant?.color?.toLowerCase(),
                ) || product.variants?.find((v) => v.size?.toUpperCase() === sz);

              const isSzInStock = szVariant ? szVariant.stock > 0 : true;
              const isSzInCart = szVariant && isInCart(product._id, szVariant._id);

              return (
                <button
                  key={sz}
                  type="button"
                  disabled={!isSzInStock}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const targetVariant = szVariant || activeVariant;
                    if (targetVariant) {
                      addToCart(product, targetVariant, 1);
                      setAdded(true);
                      setTimeout(() => setAdded(false), 2000);
                    }
                  }}
                  className={`h-8 text-[11px] font-semibold border transition-colors ${
                    isSzInCart
                      ? "bg-[var(--color-text)] text-white border-[var(--color-text)]"
                      : isSzInStock
                        ? "border-[var(--color-border)] text-[var(--color-text)] hover:border-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-white"
                        : "border-[var(--color-border)] text-[var(--color-text-subtle)] line-through cursor-not-allowed"
                  }`}
                  title={isSzInCart ? `${sz} in bag` : isSzInStock ? `Add ${sz}` : `${sz} sold out`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--color-bg)]/70">
            <span className="bg-[var(--color-text)] text-white px-3 py-1.5 text-[12px] font-semibold">Sold out</span>
          </div>
        )}
      </div>

      <div className="pt-3 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <Link to={productUrl} className="min-w-0">
            <h3 className={`text-[13px] sm:text-[14px] font-semibold leading-snug line-clamp-1 ${textMain} group-hover:underline underline-offset-2 decoration-1`} title={product.name}>
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-baseline gap-2 text-[13px] sm:text-[14px] tabular-nums">
          {isSaleActive ? (
            <>
              <span className={`font-bold ${textMain}`}>{fmt(salePrice)}</span>
              <span className={`text-[12px] line-through ${textMuted}`}>{fmt(displayPrice)}</span>
            </>
          ) : (
            <span className={`font-bold ${textMain}`}>{fmt(displayPrice)}</span>
          )}
        </div>

        {colors.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            {colors.map((c, i) => {
              const matchedV = product.variants?.find((v) => v.color?.toLowerCase() === c.toLowerCase());
              const isSelected = activeVariant?.color?.toLowerCase() === c.toLowerCase();
              return (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (matchedV?._id) setSelectedVariantId(matchedV._id);
                  }}
                  className={`swatch-dot h-3.5 w-3.5 border transition-transform ${
                    isSelected
                      ? `${dark ? "ring-white ring-offset-[#111]" : "ring-[var(--color-text)] ring-offset-[var(--color-bg)]"} ring-1 ring-offset-2 border-transparent`
                      : `${dark ? "border-white/30" : "border-black/20"} hover:scale-125`
                  }`}
                  style={{ backgroundColor: resolveSwatch(c) }}
                  title={c}
                  aria-label={`Colour ${c}`}
                />
              );
            })}
            {extraColors > 0 && <span className={`text-[11px] ${textMuted}`}>+{extraColors}</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
