import React, { useState, useEffect } from "react";
import { WishlistContext } from "./WishlistContext";
import { useToast } from "./ToastContext";

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("genz_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch (_e) {
      return [];
    }
  });

  const { addToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem("genz_wishlist", JSON.stringify(wishlist));
    } catch (_e) {
      console.error("Failed to save wishlist to localStorage", _e);
    }
  }, [wishlist]);

  const toggleWishlist = (product) => {
    if (!product || !product._id) return;

    setWishlist((prev) => {
      const exists = prev.some((item) => item._id === product._id);
      if (exists) {
        addToast(`Removed "${product.name.slice(0, 20)}..." from Wishlist`, "info");
        return prev.filter((item) => item._id !== product._id);
      } else {
        addToast(`Added "${product.name.slice(0, 25)}..." to Wishlist`, "success", "heart");
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item._id === productId);
  };

  const removeFromWishlist = (productId) => {
    setWishlist((prev) => prev.filter((item) => item._id !== productId));
    addToast("Item removed from Wishlist", "info");
  };

  const clearWishlist = () => {
    setWishlist([]);
    addToast("Wishlist cleared", "info");
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        clearWishlist,
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
