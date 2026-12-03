import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Plus, Check, Flame } from "lucide-react";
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

const ProductCard = ({ product }) => {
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

  const quickAdd = (size, variant) => {
    addToCart(product, variant, 1, size, variant.color);
    setAddedSize(size);
    setTimeout(() => {
      setAddedSize("");
      setSheetOpen(false);
    }, 1400);
  };

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#ece6dc]">
        <Link to={url} className="absolute inset-0" aria-label={product.name}>
          <img
            src={primary}
            alt={product.name}
            loading="lazy"
            onError={onImageError}
            className={`h-full w-full object-cover object-top transition duration-700 ease-out group-hover:scale-[1.04] ${
              secondary ? "group-hover:opacity-0" : ""
            }`}
          />
          {secondary && (
            <img
              src={secondary}
              alt=""
              loading="lazy"
              onError={onImageError}
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {onSale && (
            <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">
              -{discount}%
            </span>
          )}
          {trending && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink backdrop-blur">
              <Flame size={12} className="text-brand" /> Hot
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={fav ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={fav}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition hover:scale-110 active:scale-95"
        >
          <Heart size={17} className={fav ? "fill-brand text-brand" : ""} />
        </button>

        {soldOut && (
          <div className="absolute inset-0 grid place-items-center bg-canvas/70 backdrop-blur-[2px]">
            <span className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white">
              Sold out
            </span>
          </div>
        )}

        {/* Quick add: hover on desktop, toggle sheet on touch */}
        {!soldOut && sizeOptions.length > 0 && (
          <>
            <div
              className={`absolute inset-x-2 bottom-2 rounded-2xl bg-white/95 p-2.5 shadow-lg backdrop-blur transition duration-300 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 ${
                sheetOpen
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-3 opacity-0 md:pointer-events-auto"
              }`}
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-[11px] font-semibold text-muted">
                  {addedSize ? `Added size ${addedSize} to bag` : "Quick add — pick a size"}
                </p>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="text-[11px] font-bold text-ink md:hidden"
                >
                  Close
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sizeOptions.map(([size, variant]) => {
                  const out = variant.stock <= 0;
                  const done = addedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={out}
                      onClick={() => quickAdd(size, variant)}
                      className={`min-w-10 flex-1 rounded-full px-2 py-1.5 text-xs font-bold transition ${
                        done
                          ? "bg-brand text-white"
                          : out
                            ? "cursor-not-allowed bg-canvas text-muted/50 line-through"
                            : "bg-canvas text-ink hover:bg-ink hover:text-white"
                      }`}
                    >
                      {done ? <Check size={14} className="mx-auto" /> : size}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Quick add"
              className={`absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-ink text-white shadow-lg transition active:scale-95 md:hidden ${sheetOpen ? "hidden" : ""}`}
            >
              {inBag ? <Check size={18} /> : <Plus size={18} />}
            </button>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-3">
        <div className="flex items-start justify-between gap-3">
          <Link
            to={url}
            className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition hover:text-brand sm:text-[15px]"
          >
            {product.name}
          </Link>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-base font-bold text-ink sm:text-lg">
            {formatPrice(final)}
          </span>
          {onSale && (
            <span className="text-xs text-muted line-through sm:text-sm">{formatPrice(price)}</span>
          )}
        </div>
        {colors.length > 1 && (
          <div className="flex items-center gap-1.5 pt-0.5">
            {colors.slice(0, 5).map((c) => (
              <button
                key={c}
                type="button"
                title={c}
                aria-label={`Show ${c}`}
                onClick={() => setSelectedColor(c)}
                className={`h-4 w-4 rounded-full border border-black/10 transition ${
                  c === activeColor
                    ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas"
                    : "hover:scale-110"
                }`}
                style={{ backgroundColor: colorToHex(c) }}
              />
            ))}
            {colors.length > 5 && (
              <span className="text-[11px] font-semibold text-muted">+{colors.length - 5}</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
