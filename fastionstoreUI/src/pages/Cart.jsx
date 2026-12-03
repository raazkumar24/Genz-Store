import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatPrice, onImageError, resolveImage } from "../utils/product";
import { displayName, optimiseImage, toneForProduct } from "../components/drop/adapt";
import EmptyDrop from "../components/ui/EmptyDrop";

const FREE_SHIPPING_AT = 999;
const SHIPPING_FEE = 79;

// Promo codes advertised across the store (announcement bar, sale page)
const COUPONS = {
  GENZ10: { type: "percent", value: 10, label: "10% off" },
  FIRST10: { type: "percent", value: 10, label: "10% off" },
  STREET20: { type: "percent", value: 20, min: 1999, label: "20% off" },
  SUMMER20: { type: "percent", value: 20, min: 1499, label: "Extra 20% off" },
  BLOWOUT500: { type: "flat", value: 500, min: 2499, label: "₹500 off" },
  FREESHIP: { type: "shipping", label: "Free shipping" },
};

const Cart = () => {
  const { cartItems, cartTotal, cartQuantity, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const { addToast } = useToast();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");

  const coupon = applied ? COUPONS[applied] : null;
  const couponValid = coupon && (!coupon.min || cartTotal >= coupon.min);
  const discount = !couponValid
    ? 0
    : coupon.type === "percent"
      ? Math.round((cartTotal * coupon.value) / 100)
      : coupon.type === "flat"
        ? Math.min(coupon.value, cartTotal)
        : 0;
  const freeShip = cartTotal >= FREE_SHIPPING_AT || (couponValid && coupon.type === "shipping");
  const shipping = cartItems.length === 0 || freeShip ? 0 : SHIPPING_FEE;
  const total = Math.max(0, cartTotal - discount + shipping);
  const progress = Math.min(100, Math.round((cartTotal / FREE_SHIPPING_AT) * 100));

  const applyCoupon = (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    const found = COUPONS[c];
    if (!found) return addToast("That code isn’t valid", "error");
    if (found.min && cartTotal < found.min)
      return addToast(`${c} needs a bag of ${formatPrice(found.min)} or more`, "error");
    setApplied(c);
    setCode("");
    addToast(`${c} applied — ${found.label}`, "success");
  };

  if (cartItems.length === 0) {
    return (
      <EmptyDrop
        offset={1}
        title="Your bag is"
        accent="Empty"
        text="Nothing in here yet — let’s fix that. Fresh drops land every Friday."
        primary={{ to: "/new-arrivals", label: "Shop new in" }}
        secondary={{ to: "/wishlist", label: "View wishlist" }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-32 pt-8 font-outfit sm:px-6 md:pb-12 md:pt-14 lg:px-8">
      <div className="stagger-in mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1>
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted">
            Checkout · {cartQuantity} {cartQuantity === 1 ? "item" : "items"}
          </span>
          <span className="mt-2 block text-3xl font-light tracking-tight md:text-5xl">Your</span>
          <span className="block text-6xl font-bold uppercase leading-[0.9] tracking-[-0.035em] md:text-8xl">Bag</span>
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-muted ring-1 ring-black/5 transition hover:text-brand"
        >
          <Trash2 size={15} /> Clear bag
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start">
        <div className="space-y-3">
          <div className="rounded-[22px] bg-white p-5">
            <div className="flex items-center gap-3 text-sm">
              <Truck size={18} className={freeShip ? "text-green-600" : ""} />
              {freeShip ? (
                <span>
                  You’ve unlocked <span className="font-semibold text-green-700">free shipping</span>
                </span>
              ) : (
                <span>
                  Add <span className="font-semibold">{formatPrice(FREE_SHIPPING_AT - cartTotal)}</span>{" "}
                  more for free shipping
                </span>
              )}
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-canvas">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-500"
                style={{ width: `${freeShip ? 100 : progress}%` }}
              />
            </div>
          </div>

          {cartItems.map((item) => {
            const key = `${item.productId}-${item.variantId}-${item.size}-${item.color}`;
            const atMax = item.quantity >= (item.maxStock || 99);
            return (
              <article key={key} className="flex animate-rise gap-4 rounded-[22px] bg-white p-3 sm:p-4">
                <Link
                  to={`/products/${item.productId}${item.variantId ? `?variant=${item.variantId}` : ""}`}
                  className="h-32 w-24 shrink-0 overflow-hidden rounded-[14px] sm:h-40 sm:w-32"
                  style={{ backgroundColor: toneForProduct(item).backdrop }}
                >
                  <img
                    src={optimiseImage(resolveImage(item.image), 320) || "/models/model1.png"}
                    alt={item.name}
                    onError={onImageError}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-1">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      to={`/products/${item.productId}`}
                      title={item.name}
                      className="line-clamp-2 text-sm font-medium leading-snug hover:text-brand sm:text-base"
                    >
                      {displayName({ name: item.name })}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() =>
                        removeFromCart(item.productId, item.variantId, item.size, item.color)
                      }
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-canvas hover:text-brand"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    {item.size && (
                      <span className="rounded-full bg-canvas px-2.5 py-1">Size {item.size}</span>
                    )}
                    {item.color && (
                      <span className="rounded-full bg-canvas px-2.5 py-1 capitalize">
                        {item.color}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-full bg-canvas">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.size,
                            item.quantity - 1,
                            item.color,
                          )
                        }
                        className="grid h-9 w-9 place-items-center"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-sm font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={atMax}
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.size,
                            item.quantity + 1,
                            item.color,
                          )
                        }
                        className="grid h-9 w-9 place-items-center disabled:opacity-30"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-muted">{formatPrice(item.price)} each</p>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24">
          <div className="rounded-[24px] bg-white p-6">
            <h2 className="text-2xl font-semibold tracking-tight">Order summary</h2>

            <form onSubmit={applyCoupon} className="mt-5">
              <label htmlFor="promo" className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
                <Tag size={15} /> Promo code
              </label>
              <div className="flex gap-2">
                <input
                  id="promo"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. GENZ10"
                  className="h-11 min-w-0 flex-1 rounded-full bg-canvas px-4 text-sm uppercase outline-none ring-1 ring-transparent transition placeholder:normal-case focus:ring-ink/30"
                />
                <button
                  type="submit"
                  className="rounded-full bg-ink px-5 text-sm font-medium text-white transition hover:bg-brand"
                >
                  Apply
                </button>
              </div>
              {applied && (
                <div
                  className={`mt-3 flex items-center justify-between rounded-2xl px-3 py-2 text-sm font-semibold ${couponValid ? "bg-mint" : "bg-blush"}`}
                >
                  <span className="flex items-center gap-2">
                    <Check size={15} /> {applied}{" "}
                    {couponValid ? `· ${coupon.label}` : `· needs ${formatPrice(coupon.min)}+`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setApplied("")}
                    aria-label="Remove promo code"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </form>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums">{formatPrice(cartTotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <dt>Discount</dt>
                  <dd className="font-bold">-{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-bold">
                  {shipping === 0 ? (
                    <span className="text-green-700">Free</span>
                  ) : (
                    formatPrice(shipping)
                  )}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="font-medium">Total</dt>
                <dd className="text-3xl font-semibold tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => addToast("Proceeding to secure checkout…", "info")}
              className="mt-6 hidden h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-white transition-transform hover:scale-[1.02] active:scale-95 md:flex"
            >
              Checkout <ArrowRight size={17} />
            </button>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-muted">
              <ShieldCheck size={14} /> Secure payments · UPI, cards & COD
            </p>
          </div>
          <Link
            to="/new-arrivals"
            className="block rounded-full bg-white py-3 text-center text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
          >
            Continue shopping
          </Link>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 bg-canvas/95 p-3 shadow-[0_-12px_30px_-20px_rgba(0,0,0,0.3)] md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex-1 pl-1">
            <p className="text-[11px] font-semibold text-muted">Total</p>
            <p className="text-xl font-semibold leading-none tabular-nums">{formatPrice(total)}</p>
          </div>
          <button
            type="button"
            onClick={() => addToast("Proceeding to secure checkout…", "info")}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-sm font-medium text-white"
          >
            Checkout <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
