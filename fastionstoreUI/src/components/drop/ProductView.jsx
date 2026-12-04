import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate, useViewTransitionState } from "react-router-dom";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useToast } from "../../context/ToastContext";
import ProductAccordion from "../ProductAccordion";
import { formatPrice, getPricing, isNewArrival, onImageError } from "../../utils/product";
import {
  capitalise,
  colourOptions,
  coverImage,
  displayName,
  optimiseImage,
  primaryCategory,
  productKey,
  stockNote,
  toneForProduct,
} from "./adapt";

const SIZE_CHART = [
  ["S", [42, 28, 21, 8.5]],
  ["M", [44, 29, 22, 9]],
  ["L", [46, 30, 23, 9.5]],
  ["XL", [48, 31, 24, 10]],
  ["XXL", [50, 32, 25, 10.5]],
];

const GENERIC_TAGS = new Set(["men", "women", "unisex", "menswear", "womenswear"]);
const tagsOf = (p) =>
  []
    .concat(p?.collection || [])
    .filter(Boolean)
    .map((c) => String(c).toLowerCase().trim())
    .filter((c) => !GENERIC_TAGS.has(c));

/** Admin highlights arrive as "Fit typeOversized Fit": split into label and value where they run together. */
const splitHighlight = (text) => {
  const m = String(text).match(/^(.+?[a-z)])([A-Z0-9].*)$/);
  return m ? [m[1].trim(), m[2].trim()] : [null, String(text)];
};

/** Closest pieces first: same collection tag, then same category, then same gender. */
export function similarTo(product, all = [], count = 4) {
  const mine = tagsOf(product);
  const score = (p) =>
    (tagsOf(p).some((t) => mine.some((m) => t.includes(m) || m.includes(t))) ? 4 : 0) +
    (primaryCategory(p) === primaryCategory(product) ? 2 : 0) +
    (p.gender && p.gender === product.gender ? 1 : 0);
  return all
    .filter((p) => productKey(p) !== productKey(product))
    .map((p) => [p, score(p)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([p]) => p);
}

/**
 * The colour-washed product view shared by the quick view overlay and the
 * product page: gallery, buy box, an in-place "Full details" panel and
 * similar pieces. `onSelect(product)` decides what picking a similar piece does.
 * Set `animateIn={false}` when a parent already animates the swap.
 * Set `morphTarget` on the product page so a card's photo can morph into the gallery.
 */
export default function ProductView({
  product,
  products = [],
  eyebrow,
  initialVariantId,
  initialSize,
  onSelect,
  onPrev,
  onNext,
  animateIn = true,
  morphTarget = false,
}) {
  const navigate = useNavigate();
  // Arriving through a card-to-page morph: the morph is the entrance, so skip the rise/fade.
  const morphing = useViewTransitionState(`/products/${product._id}`);
  const [arrivedByMorph] = useState(() => morphTarget && morphing);
  const riseIn = animateIn && !arrivedByMorph;
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToast } = useToast();
  const tone = toneForProduct(product);
  const options = useMemo(() => colourOptions(product), [product]);
  const name = displayName(product);
  const panelId = useId();

  const [colourIdx, setColourIdx] = useState(() => {
    const start = (product.variants || []).find((v) => v._id === initialVariantId);
    return Math.max(0, start ? options.findIndex((o) => o.color === start.color) : 0);
  });
  const option = options[colourIdx] || options[0];
  const [size, setSize] = useState(() => {
    const sizes = option?.sizes || [];
    return sizes.find((s) => s.size === initialSize && s.inStock)?.size || sizes.find((s) => s.inStock)?.size || "";
  });
  const [imageIdx, setImageIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [unit, setUnit] = useState("in");
  const panelRef = useRef(null);
  const touchX = useRef(null);

  const pick = option?.sizes.find((s) => s.size === size);
  const variant = pick?.variant || option?.variant;
  const { final, price, onSale, discount } = getPricing(product, variant);
  const images = option?.images?.length ? option.images : [coverImage(product, 1000)];
  const total = images.length;
  const fav = isInWishlist(product._id);
  const similar = useMemo(() => similarTo(product, products), [product, products]);

  const details = product.productDetails || {};
  const highlights = details.topHighlights?.filter(Boolean) || [];
  const meta = [details.fit || product.fit, details.gsm || product.gsm, details.material || product.material].filter(Boolean);

  const step = (d) => setImageIdx((i) => (i + d + total) % total);
  const chooseColour = (i) => {
    setColourIdx(i);
    setImageIdx(0);
    setSize(options[i]?.sizes.find((s) => s.inStock)?.size || "");
  };

  const add = (thenCheckout = false) => {
    if (!pick) return addToast("Pick a size first", "error");
    if (!pick.inStock) return addToast("That size is sold out", "error");
    addToCart(product, pick.variant, 1, pick.size, pick.variant.color || option.color);
    if (thenCheckout) return navigate("/cart");
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  // Bring the details panel into view once it has rendered.
  useEffect(() => {
    if (detailsOpen) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [detailsOpen]);

  // Zoom viewer keys take priority over the quick view's own arrow/escape keys.
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e) => {
      if (!["Escape", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.stopPropagation();
      if (e.key === "Escape") setZoom(false);
      else step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const swipe = {
    onTouchStart: (e) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e) => {
      if (touchX.current == null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      touchX.current = null;
      if (total > 1 && Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    },
  };

  const hasProductNav = Boolean(onPrev && onNext);

  return (
    <>
      <div
        className={`mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 md:gap-14 ${
          hasProductNav ? "md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]" : "md:grid-cols-2"
        }`}
      >
        {hasProductNav && (
          <div className="hidden flex-col gap-2 md:flex">
            <RoundButton label="Previous piece" onClick={onPrev}>
              <ChevronLeft size={18} />
            </RoundButton>
            <RoundButton label="Next piece" onClick={onNext}>
              <ChevronRight size={18} />
            </RoundButton>
          </div>
        )}

        {/* Gallery */}
        <div className={`relative mx-auto w-full max-w-[360px] md:mr-0 md:max-w-[440px] ${riseIn ? "animate-rise" : ""}`}>
          <div
            className="relative aspect-[3/4] overflow-hidden rounded-[22px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.45)]"
            style={{ backgroundColor: tone.backdrop, viewTransitionName: morphTarget ? "product-hero" : undefined }}
            {...swipe}
          >
            <img
              key={images[imageIdx]}
              src={optimiseImage(images[imageIdx], 1000)}
              alt={`${name}${option?.color ? ` in ${option.color}` : ""}, view ${imageIdx + 1} of ${total}`}
              onError={onImageError}
              onClick={() => setZoom(true)}
              draggable={false}
              className={`size-full cursor-zoom-in object-cover ${arrivedByMorph ? "" : "animate-fade"}`}
            />

            <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
              {onSale && (
                <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold">-{discount}%</span>
              )}
              {isNewArrival(product) && (
                <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold text-white">New</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setZoom(true)}
              aria-label="Zoom image"
              className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/85 transition hover:bg-white"
            >
              <Maximize2 size={15} />
            </button>

            {total > 1 && (
              <>
                <div className="absolute inset-x-2 top-1/2 flex -translate-y-1/2 justify-between">
                  <RoundButton label="Previous image" onClick={() => step(-1)} small>
                    <ChevronLeft size={16} />
                  </RoundButton>
                  <RoundButton label="Next image" onClick={() => step(1)} small>
                    <ChevronRight size={16} />
                  </RoundButton>
                </div>
                <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
                  {images.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                        i === imageIdx ? "w-5 bg-white" : "w-1.5 bg-white/60"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {total > 1 && (
            <div className="hide-scrollbar mt-3 flex gap-2 overflow-x-auto p-1 md:justify-start">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setImageIdx(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === imageIdx}
                  className={`h-16 w-12 shrink-0 overflow-hidden rounded-lg transition md:h-[72px] md:w-14 ${
                    i === imageIdx ? "ring-2 ring-ink ring-offset-2" : "opacity-60 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: tone.backdrop, "--tw-ring-offset-color": tone.tint }}
                >
                  <img src={optimiseImage(img, 160)} alt="" loading="lazy" decoding="async" onError={onImageError} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Buy box */}
        <div className={`min-w-0 ${animateIn ? "animate-rise [animation-delay:80ms]" : ""}`}>
          <p className="text-[11px] text-ink/50">
            {eyebrow ||
              [primaryCategory(product), product.gender, isNewArrival(product) && "New this week"].filter(Boolean).join(" · ")}
          </p>
          <h1 className="mt-3 font-outfit text-4xl font-bold uppercase leading-[0.95] tracking-[-0.02em] md:text-5xl">
            {name}
          </h1>
          {name !== product.name && <p className="mt-2 line-clamp-2 max-w-md text-xs text-ink/50">{product.name}</p>}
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
                    className={`h-9 min-w-10 rounded-[10px] px-2.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through ${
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
              <div className="mt-2 flex flex-wrap gap-2.5">
                {options.map((o, i) => (
                  <button
                    key={o.color}
                    type="button"
                    aria-label={o.color}
                    aria-pressed={i === colourIdx}
                    onClick={() => chooseColour(i)}
                    className={`size-9 rounded-full ring-offset-2 transition ${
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
              onClick={() => add()}
              disabled={pick ? !pick.inStock : false}
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white transition-[transform,background-color] hover:scale-[1.03] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 ${
                added ? "bg-green-700" : "bg-ink"
              }`}
            >
              {added ? "Added to bag" : pick && !pick.inStock ? "Sold out" : `Add to bag · ${formatPrice(final)}`}
              {added ? <Check size={16} /> : <ShoppingBag size={16} />}
            </button>
            <button
              type="button"
              onClick={() => add(true)}
              className="rounded-full bg-white/80 px-5 py-3.5 text-sm font-medium transition hover:bg-white"
            >
              Buy now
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

          <button
            type="button"
            onClick={() => setDetailsOpen((o) => !o)}
            aria-expanded={detailsOpen}
            aria-controls={panelId}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-white"
          >
            {detailsOpen ? "Hide details" : "Full details"}
            <ChevronDown size={15} className={`transition-transform duration-300 ${detailsOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {/* Full details, opened in place */}
      {detailsOpen && (
        <section
          id={panelId}
          ref={panelRef}
          aria-label={`${name} details`}
          className="mx-auto mt-10 w-full max-w-6xl scroll-mt-24 animate-rise rounded-[28px] bg-white/75 p-5 md:mt-14 md:p-8"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-12">
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-4">
                <h2>
                  <span className="block text-2xl font-light tracking-tight">Made to</span>
                  <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-5xl">Last</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setDetailsOpen(false)}
                  aria-label="Close details"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-ink/5 transition hover:bg-ink hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
              {meta.length > 0 && <p className="mt-3 text-sm text-ink/60">{meta.join(" · ")}</p>}
              {highlights.length > 0 && (
                <dl className="mt-5 divide-y divide-line overflow-hidden rounded-2xl ring-1 ring-line">
                  {highlights.map((h) => {
                    const [label, value] = splitHighlight(h);
                    return (
                      <div key={h} className="flex items-baseline justify-between gap-4 px-4 py-2.5 text-sm">
                        {label ? (
                          <>
                            <dt className="text-ink/55">{label}</dt>
                            <dd className="text-right font-medium">{value}</dd>
                          </>
                        ) : (
                          <dd className="flex items-start gap-2 text-ink/75">
                            <Check size={14} className="mt-0.5 shrink-0" />
                            {value}
                          </dd>
                        )}
                      </div>
                    );
                  })}
                </dl>
              )}

              <ul className="mt-6 grid grid-cols-3 gap-2 text-center">
                {[
                  [Truck, "Free shipping", "over ₹999"],
                  [RotateCcw, "14-day", "exchange"],
                  [ShieldCheck, "Secure", "checkout"],
                ].map(([Icon, a, b]) => (
                  <li key={a} className="rounded-2xl px-2 py-3" style={{ backgroundColor: tone.tint }}>
                    <Icon size={17} className="mx-auto" />
                    <p className="mt-1.5 text-xs font-medium">{a}</p>
                    <p className="text-[11px] text-ink/50">{b}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">Size guide</p>
                  <div className="inline-flex rounded-full bg-canvas p-1">
                    {["in", "cm"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnit(u)}
                        aria-pressed={unit === u}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase transition-colors ${
                          unit === u ? "bg-ink text-white" : ""
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 overflow-x-auto rounded-2xl ring-1 ring-line">
                  <table className="w-full min-w-[300px] text-sm">
                    <thead className="bg-canvas text-left text-[10px] uppercase tracking-wider text-muted">
                      <tr>
                        {["Size", "Chest", "Length", "Shoulder", "Sleeve"].map((h) => (
                          <th key={h} className="px-3 py-2.5 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CHART.map(([s, values]) => (
                        <tr key={s} className={`border-t border-line ${s === size ? "bg-butter/50" : ""}`}>
                          <td className="px-3 py-2.5 font-semibold">{s}</td>
                          {values.map((v, i) => (
                            <td key={i} className="px-3 py-2.5 tabular-nums">
                              {unit === "in" ? `${v}"` : `${Math.round(v * 2.54 * 2) / 2}`}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-muted">Oversized fit. Size down for a regular look.</p>
              </div>
            </div>
            <div className="min-w-0">
              <ProductAccordion product={product} />
            </div>
          </div>
        </section>
      )}

      {/* Similar pieces */}
      {similar.length > 0 && (
        <section className="mx-auto mt-12 w-full max-w-6xl md:mt-16" aria-label="Similar products">
          <h2>
            <span className="block text-2xl font-light tracking-tight md:text-3xl">Pairs well</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-5xl">With this</span>
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-4">
            {similar.map((p) => {
              const pricing = getPricing(p);
              return (
                <button key={productKey(p)} type="button" onClick={() => onSelect?.(p)} className="group min-w-0 text-left">
                  <span
                    className="relative block aspect-[3/4] overflow-hidden rounded-[18px] shadow-[0_20px_40px_-24px_rgba(0,0,0,0.4)]"
                    style={{ backgroundColor: toneForProduct(p).backdrop }}
                  >
                    <img
                      src={coverImage(p, 500)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      onError={onImageError}
                      className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105"
                    />
                    {pricing.onSale && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold">
                        -{pricing.discount}%
                      </span>
                    )}
                  </span>
                  <span className="mt-2.5 block truncate text-sm font-medium">{displayName(p)}</span>
                  <span className="block text-sm tabular-nums text-ink/60">{formatPrice(pricing.final)}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Zoom viewer */}
      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          className="fixed inset-0 z-[120] flex animate-fade flex-col items-center justify-center bg-ink/90 p-4"
          onClick={() => setZoom(false)}
        >
          <button
            type="button"
            onClick={() => setZoom(false)}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white text-ink md:right-6 md:top-6"
          >
            <X size={18} />
          </button>
          <img
            key={images[imageIdx]}
            src={optimiseImage(images[imageIdx], 1600)}
            alt={name}
            onError={onImageError}
            onClick={(e) => e.stopPropagation()}
            {...swipe}
            className="max-h-[80svh] w-auto max-w-full animate-fade rounded-[22px] object-contain"
            style={{ backgroundColor: tone.backdrop }}
          />
          {total > 1 && (
            <div className="mt-4 flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
              <RoundButton label="Previous image" onClick={() => step(-1)}>
                <ChevronLeft size={18} />
              </RoundButton>
              <span className="text-sm tabular-nums text-white/80">
                {imageIdx + 1} / {total}
              </span>
              <RoundButton label="Next image" onClick={() => step(1)}>
                <ChevronRight size={18} />
              </RoundButton>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export function RoundButton({ label, onClick, small = false, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid place-items-center rounded-full bg-white/85 shadow-sm transition-colors hover:bg-ink hover:text-white ${
        small ? "size-8" : "size-10"
      }`}
    >
      {children}
    </button>
  );
}
