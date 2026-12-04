import React, { useEffect, useMemo, useState } from "react";
import { Link, useViewTransitionState } from "react-router-dom";
import { Heart, Plus, Check, Flame, X } from "lucide-react";
import { displayName, optimiseImage, primaryCategory } from "./drop/adapt";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import {
  colorToHex,
  formatPrice,
  getPricing,
  getVariantImages,
  isOutOfStock,
  onImageError,
  parseSizes,
  pickDefaultVariant,
  uniqueColors,
} from "../utils/product";

const ProductCard = ({ product, onQuickView }) => {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [selectedColor, setSelectedColor] = useState(null);
  const [addedSize, setAddedSize] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setSelectedColor(null);
  }, [product._id, product.displayVariant?._id, product.matchedVariant?._id]);

  const defaultVariant = pickDefaultVariant(product);
  const colors = uniqueColors(product);
  const activeColor = selectedColor || defaultVariant?.color || colors[0] || "";

  const activeVariant = useMemo(() => {
    if (!selectedColor) return defaultVariant;
    const sameColor = (product.variants || []).filter((v) => v.color === selectedColor);
    return sameColor.find((v) => v.stock > 0) || sameColor[0] || defaultVariant;
  }, [selectedColor, defaultVariant, product.variants]);

  // Size -> variant map for the active color, used by quick add
  const sizeOptions = useMemo(() => {
    const map = new Map();
    (product.variants || [])
      .filter((v) => !activeColor || v.color === activeColor)
      .forEach((v) =>
        parseSizes(v.size).forEach((s) => {
          if (!map.has(s) || (map.get(s).stock <= 0 && v.stock > 0)) map.set(s, v);
        }),
      );
    return [...map.entries()].slice(0, 6);
  }, [product.variants, activeColor]);

  const { final, price, onSale, discount } = getPricing(product, activeVariant);
  const images = getVariantImages(activeVariant, product);
  const primary = images[0];
  const secondary = images[1];
  const soldOut = isOutOfStock(product);
  const fav = isInWishlist(product._id);
  const trending = activeVariant?.isTrending;
  const inBag = isInCart(product._id);
  const url = `/products/${product._id}${activeVariant?._id ? `?variant=${activeVariant._id}` : ""}`;
  // Only the card being opened carries the shared name, so its photo morphs into the product page.
  const morphing = useViewTransitionState(`/products/${product._id}`);

  const quickAdd = (size, variant) => {
    addToCart(product, variant, 1, size, variant.color);
    setAddedSize(size);
    setTimeout(() => {
      setAddedSize("");
      setSheetOpen(false);
    }, 1400);
  };

  const name = displayName(product);
  const openImage = onQuickView
    ? { as: "button", props: { type: "button", onClick: () => onQuickView(product) } }
    : { as: Link, props: { to: url, viewTransition: true } };
  const ImageTarget = openImage.as;

  return (
    <article className="group relative flex flex-col font-outfit">
      <div
        className="relative aspect-[3/4] overflow-hidden rounded-[18px] bg-line"
        style={morphing ? { viewTransitionName: "product-hero" } : undefined}
      >
        <ImageTarget
          {...openImage.props}
          data-cursor={onQuickView ? "Quick view" : "View"}
          className="absolute inset-0 block size-full"
          aria-label={`View ${name}`}
        >
          <img
            src={optimiseImage(primary, 640)}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={onImageError}
            className={`h-full w-full object-cover transition duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] ${
              secondary ? "group-hover:opacity-0" : ""
            } ${soldOut ? "opacity-60 grayscale" : ""}`}
          />
          {secondary && (
            <img
              src={optimiseImage(secondary, 640)}
              alt=""
              loading="lazy"
              decoding="async"
              onError={onImageError}
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] group-hover:opacity-100"
            />
          )}
        </ImageTarget>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {soldOut ? (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold text-white">Sold out</span>
          ) : (
            <>
              {onSale && (
                <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold">-{discount}%</span>
              )}
              {trending && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold">
                  <Flame size={11} className="text-brand" /> Hot
                </span>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={fav ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={fav}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:scale-110 active:scale-95"
        >
          <Heart size={16} className={fav ? "fill-brand text-brand" : ""} />
        </button>

        {/* Quick add: slides up on hover (desktop) or opens from the + button (touch) */}
        {!soldOut && sizeOptions.length > 0 && (
          <>
            <div
              className={`absolute inset-x-2.5 bottom-2.5 rounded-full bg-white p-1 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.35)] transition duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 ${
                sheetOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0 md:pointer-events-auto"
              }`}
            >
              <div className="flex items-center gap-1">
                {sizeOptions.map(([size, variant]) => {
                  const out = variant.stock <= 0;
                  const done = addedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={out}
                      onClick={() => quickAdd(size, variant)}
                      aria-label={`Add size ${size} to bag`}
                      className={`h-8 min-w-8 flex-1 rounded-full px-1.5 text-[11px] font-semibold transition ${
                        done
                          ? "bg-ink text-white"
                          : out
                            ? "cursor-not-allowed text-muted/50 line-through"
                            : "hover:bg-ink hover:text-white"
                      }`}
                    >
                      {done ? <Check size={13} className="mx-auto" /> : size}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close quick add"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted md:hidden"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Quick add"
              className={`absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-white text-ink shadow-md transition active:scale-95 md:hidden ${
                sheetOpen ? "hidden" : ""
              }`}
            >
              {inBag ? <Check size={16} /> : <Plus size={16} />}
            </button>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <Link to={url} viewTransition title={product.name} className="line-clamp-1 text-sm font-medium transition-colors hover:text-brand md:text-[15px]">
            {name}
          </Link>
          <p className="shrink-0 text-sm tabular-nums">
            {onSale && <span className="mr-1.5 hidden text-xs text-muted line-through sm:inline">{formatPrice(price)}</span>}
            {formatPrice(final)}
          </p>
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
          {colors.length > 0 && (
            <span className="flex items-center gap-1">
              {colors.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  title={c}
                  aria-label={`Show ${c}`}
                  aria-pressed={c === activeColor}
                  onClick={() => setSelectedColor(c)}
                  className={`size-3.5 rounded-full ring-black/10 transition ${
                    c === activeColor ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas" : "ring-1 hover:scale-125"
                  }`}
                  style={{ backgroundColor: colorToHex(c) }}
                />
              ))}
              {colors.length > 4 && <span className="ml-0.5">+{colors.length - 4}</span>}
            </span>
          )}
          <span>{primaryCategory(product)}</span>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
