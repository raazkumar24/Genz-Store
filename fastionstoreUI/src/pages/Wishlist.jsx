import React from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import ProductCard from "../components/ProductCard";
import EmptyDrop from "../components/ui/EmptyDrop";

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
      <EmptyDrop
        offset={8}
        title="No saves"
        accent="Yet"
        text="Tap the heart on anything you love and it’ll wait for you here."
        primary={{ to: "/new-arrivals", label: "Find your next fit" }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-10 pt-8 font-outfit sm:px-6 md:pt-14 lg:px-8">
      <div className="stagger-in mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1>
          <span className="block text-[11px] uppercase tracking-[0.2em] text-muted">
            Saved for later · {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"}
          </span>
          <span className="mt-2 block text-3xl font-light tracking-tight md:text-5xl">Your</span>
          <span className="block text-6xl font-bold uppercase leading-[0.9] tracking-[-0.035em] md:text-8xl">Wishlist</span>
        </h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-medium text-muted ring-1 ring-black/5 transition hover:text-brand"
          >
            <Trash2 size={14} /> Clear
          </button>
          <button
            type="button"
            onClick={addAll}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            <ShoppingBag size={15} /> Add all to bag
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
        {wishlist.map((product, i) => (
          <div key={product._id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
