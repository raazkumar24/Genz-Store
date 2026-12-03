import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, ShoppingBag, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatPrice, getPricing, isNewArrival, onImageError } from "../../utils/product";
import { capitalise, colourOptions, coverImage, displayName, optimiseImage, primaryCategory, productKey, stockNote, toneForProduct } from "./adapt";

/** Full-screen, colour-washed product view (rendered in a portal above route transitions). */
export default function QuickView({ products, index, onIndex, onClose }) {
  if (index == null || !products[index]) return null;
  return createPortal(
    <Body key={productKey(products[index])} products={products} index={index} onIndex={onIndex} onClose={onClose} />,
    document.body,
  );
}

function Body({ products, index, onIndex, onClose }) {
  const product = products[index];
  const tone = toneForProduct(product);
  const options = colourOptions(product);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const closeRef = useRef(null);

  const [colourIdx, setColourIdx] = useState(0);
  const option = options[colourIdx] || options[0];
  const [size, setSize] = useState(() => option?.sizes.find((s) => s.inStock)?.size || "");
  const [imageIdx, setImageIdx] = useState(0);

  const pick = option?.sizes.find((s) => s.size === size);
  const variant = pick?.variant || option?.variant;
  const { final, price, onSale, discount } = getPricing(product, variant);
  const images = option?.images || [];
  const fav = isInWishlist(product._id);

  const go = (delta) => onIndex((index + delta + products.length) % products.length);
  const chooseColour = (i) => {
    setColourIdx(i);
    setImageIdx(0);
    setSize(options[i]?.sizes.find((s) => s.inStock)?.size || "");
  };

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const add = () => {
    if (!pick?.inStock) return;
    addToCart(product, pick.variant, 1, pick.size, pick.variant.color || option.color);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayName(product)}
      className="fixed inset-0 z-[100] animate-fade overflow-y-auto font-outfit text-ink transition-colors duration-500"
      style={{ backgroundColor: tone.tint }}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="fixed right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-ink text-white transition-transform hover:scale-110 md:right-6 md:top-6"
      >
        <X size={18} />
      </button>

      <div className="flex min-h-full flex-col justify-center px-5 pb-8 pt-16 md:px-12">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] md:gap-14">
          <div className="hidden flex-col gap-2 md:flex">
            <NavButton label="Previous piece" onClick={() => go(-1)}>
              <ChevronLeft size={18} />
            </NavButton>
            <NavButton label="Next piece" onClick={() => go(1)}>
              <ChevronRight size={18} />
            </NavButton>
          </div>

          <div className="relative mx-auto w-full max-w-[340px] md:mr-0 md:max-w-[420px]">
            <div
              key={`${option?.color}-${imageIdx}`}
              className="aspect-[3/4] animate-rise overflow-hidden rounded-[22px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.45)]"
              style={{ backgroundColor: tone.backdrop }}
            >
              <img
                src={optimiseImage(images[imageIdx] || images[0], 1000)}
                alt={`${displayName(product)}${option?.color ? ` in ${option.color}` : ""}`}
                onError={onImageError}
                className="size-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImageIdx(i)}
                    aria-label={`Image ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === imageIdx ? "w-5 bg-white" : "w-1.5 bg-white/60"}`}
                  />
                ))}
              </div>
            )}
            <div className="absolute -inset-x-3 inset-y-0 flex items-center justify-between md:hidden">
              <NavButton label="Previous piece" onClick={() => go(-1)}>
                <ChevronLeft size={18} />
              </NavButton>
              <NavButton label="Next piece" onClick={() => go(1)}>
                <ChevronRight size={18} />
              </NavButton>
            </div>
          </div>

          <div className="animate-rise">
            <p className="text-[11px] text-ink/50">
              <span className="font-semibold tabular-nums text-ink">{String(index + 1).padStart(2, "0")}</span> /{" "}
              {String(products.length).padStart(2, "0")} · {primaryCategory(product)}
              {isNewArrival(product) ? " · New this week" : ""}
            </p>
            <h2 className="mt-3 font-outfit text-4xl font-bold uppercase leading-[0.95] tracking-[-0.02em] md:text-5xl">
              {displayName(product)}
            </h2>
            {displayName(product) !== product.name && (
              <p className="mt-2 line-clamp-2 max-w-md text-xs text-ink/50">{product.name}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-xl font-semibold tabular-nums">{formatPrice(final)}</span>
              {onSale && (
                <>
                  <span className="text-sm tabular-nums text-ink/45 line-through">{formatPrice(price)}</span>
                  <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">-{discount}%</span>
                </>
              )}
              <span className="text-xs text-ink/55">{stockNote(variant)}</span>
            </div>
            {product.description && (
              <p className="mt-4 line-clamp-4 max-w-md text-sm leading-relaxed text-ink/65">{product.description}</p>
            )}

            {option?.sizes.length > 0 && (
              <fieldset className="mt-6">
                <legend className="text-[11px] font-semibold uppercase tracking-[0.12em]">Size</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {option.sizes.map((s) => (
                    <button
                      key={s.size}
                      type="button"
                      disabled={!s.inStock}
                      aria-pressed={size === s.size}
                      onClick={() => setSize(s.size)}
                      className={`h-9 min-w-10 rounded-[10px] px-2.5 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through ${
                        size === s.size ? "bg-ink text-white" : "bg-white/80 hover:bg-white"
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {options.length > 0 && option?.color && (
              <fieldset className="mt-5">
                <legend className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                  Colour <span className="font-normal normal-case tracking-normal text-ink/50">· {capitalise(option.color)}</span>
                </legend>
                <div className="mt-2 flex gap-2.5">
                  {options.map((o, i) => (
                    <button
                      key={o.color}
                      type="button"
                      aria-label={o.color}
                      aria-pressed={i === colourIdx}
                      onClick={() => chooseColour(i)}
                      className={`size-9 rounded-full ring-offset-2 transition-all ${
                        i === colourIdx ? "ring-2 ring-ink" : "ring-1 ring-black/15 hover:scale-110"
                      }`}
                      style={{ backgroundColor: o.hex, "--tw-ring-offset-color": tone.tint }}
                    />
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={add}
                disabled={!pick?.inStock}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition-transform hover:scale-[1.03] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                {pick?.inStock ? `Add to bag · ${formatPrice(final)}` : "Sold out"}
                <ShoppingBag size={16} />
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={fav ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={fav}
                className="grid size-12 place-items-center rounded-full bg-white/80 transition hover:bg-white"
              >
                <Heart size={18} className={fav ? "fill-brand text-brand" : ""} />
              </button>
            </div>
            <Link
              to={`/products/${product._id}${variant?._id ? `?variant=${variant._id}` : ""}`}
              onClick={onClose}
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
            >
              Full details <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-2 md:mt-14">
          {products.map((p, i) => (
            <button
              key={productKey(p)}
              type="button"
              onClick={() => onIndex(i)}
              aria-label={displayName(p)}
              aria-current={i === index}
              className={`h-12 w-9 overflow-hidden rounded-lg transition-all md:h-14 md:w-11 ${
                i === index ? "-translate-y-1 ring-2 ring-ink" : "opacity-60 hover:opacity-100"
              }`}
              style={{ backgroundColor: toneForProduct(p).backdrop }}
            >
              <img src={coverImage(p, 120)} alt="" onError={onImageError} className="size-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function NavButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 place-items-center rounded-full bg-white/80 shadow-sm backdrop-blur transition hover:bg-ink hover:text-white"
    >
      {children}
    </button>
  );
}
