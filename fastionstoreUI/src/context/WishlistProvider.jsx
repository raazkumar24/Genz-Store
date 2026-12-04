import React, { useState, useEffect, useRef } from "react";
import { WishlistContext } from "./WishlistContext";
import { useToast } from "./ToastContext";
import { displayName } from "../components/drop/adapt";
import { emitTabEvent, subscribeTabEvents } from "../utils/tabSync";

const readWishlist = () => {
  try {
    const saved = localStorage.getItem("genz_wishlist");
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_e) {
    return [];
  }
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(readWishlist);
  const hasMountedRef = useRef(false);
  const skipBroadcastRef = useRef(false);

  const { addToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem("genz_wishlist", JSON.stringify(wishlist));
    } catch (_e) {
      console.error("Failed to save wishlist to localStorage", _e);
    }

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (skipBroadcastRef.current) {
      skipBroadcastRef.current = false;
      return;
    }
    emitTabEvent("WISHLIST_UPDATED", wishlist);
  }, [wishlist]);

  useEffect(() => {
    return subscribeTabEvents(
      {
        WISHLIST_UPDATED: (items) => {
          if (Array.isArray(items)) {
            skipBroadcastRef.current = true;
            setWishlist(items);
          }
        },
        STORAGE: () => {
          skipBroadcastRef.current = true;
          setWishlist(readWishlist());
        },
      },
      { storageKeys: ["genz_wishlist"] },
    );
  }, []);

  const toggleWishlist = (product) => {
    if (!product || !product._id) return;

    // Toast outside the state updater: updaters can run twice in dev, which doubled it.
    const exists = wishlist.some((item) => item._id === product._id);
    const image = product.variants?.find((v) => v.images?.length)?.images?.[0] || product.images?.[0] || "";
    setWishlist((prev) =>
      exists ? prev.filter((item) => item._id !== product._id) : [...prev.filter((item) => item._id !== product._id), product],
    );
    addToast(displayName(product), exists ? "info" : "heart", {
      icon: exists ? "heart-off" : "heart",
      title: exists ? "Removed from wishlist" : "Saved to wishlist",
      image,
      action: exists ? null : { label: "View", to: "/wishlist" },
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
