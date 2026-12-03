import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import ProductCard from "../components/ProductCard";

const Wishlist = () => {
  const { wishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const addAll = () => {
    let added = 0;
    wishlist.forEach((product) => {
      const variant = product.variants?.find((v) => v.stock > 0) || product.variants?.[0];
      if (variant) {
        addToCart(product, variant, 1);
        added++;
      }
    });
    if (added > 0)
      addToast(`Added ${added} saved ${added === 1 ? "fit" : "fits"} to your bag`, "success");
  };

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-blush">
          <Heart size={36} />
        </span>
        <h1 className="mt-6 font-display text-5xl font-extrabold tracking-[-0.04em]">
          No <span className="text-outline-primary">saves</span> yet
        </h1>
        <p className="mt-3 text-muted">
          Tap the heart on anything you love and it’ll wait for you here.
        </p>
        <Link
          to="/new-arrivals"
          className="group mt-8 inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-bold text-white hover:bg-brand"
        >
          Find your next fit
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
            <ArrowRight size={16} />
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="stagger-in mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
            Saved for later
          </p>
          <h1 className="mt-1 font-display text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl">
            Wish<span className="text-outline-primary">list</span>
          </h1>
          <p className="mt-2 text-sm font-semibold text-muted">
            {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-muted transition hover:border-brand hover:text-brand"
          >
            <Trash2 size={15} /> Clear
          </button>
          <button
            type="button"
            onClick={addAll}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand"
          >
            <ShoppingBag size={15} /> Add all to bag
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
        {wishlist.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
