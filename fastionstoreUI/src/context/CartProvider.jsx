import React, { useState, useEffect, useCallback, useRef } from "react";
import { CartContext } from "./CartContext";
import { useToast } from "./ToastContext";
import { displayName } from "../components/drop/adapt";
import { emitTabEvent, subscribeTabEvents } from "../utils/tabSync";
import {
  addToCartAPI,
  updateCartAPI,
  removeFromCartAPI,
  fetchCartAPI,
  clearCartAPI,
  syncCartAPI,
  getGuestId,
} from "../services/cartService";

const normalizeCartItem = (item) => {
  if (!item || typeof item !== "object") return null;

  const productId = String(item.productId || item._id || item.id || "").trim();
  if (!productId) return null;

  const variantId = String(item.variantId || "").trim();
  const product = item.product || {};
  const variant =
    product.variants?.find((v) => String(v._id) === variantId) ||
    product.variants?.[0] || {};

  const fallbackImg =
    variant.images?.[0] ||
    (Array.isArray(product.images) ? product.images[0] : "") ||
    "";
  const fallbackPrice =
    variant.isSale && variant.salePrice
      ? Number(variant.salePrice)
      : Number(variant.price || product.price || 0);

  const name = (item.name && item.name !== "Streetwear Drop")
    ? item.name
    : (product.name || item.name || "Streetwear Drop");

  const image = (item.image && typeof item.image === "string" && item.image.trim() !== "")
    ? item.image
    : (fallbackImg || (Array.isArray(item.images) ? item.images[0] : "") || "");

  const price = Number(item.price) > 0 ? Number(item.price) : (Number(fallbackPrice) || 0);
  const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
  const size = String(item.size || item.selectedSize || variant.size || "").trim();
  const color = String(item.color || item.selectedColor || variant.color || "").trim();
  const maxStock = Math.max(1, Number(item.maxStock) || Number(variant.stock) || 99);

  return {
    _id: productId, // backwards compatibility
    productId,
    variantId,
    name,
    image,
    price,
    quantity,
    size,
    color,
    maxStock,
  };
};

const loadSavedCart = () => {
  try {
    const saved =
      localStorage.getItem("genz_cart") ||
      localStorage.getItem("fashionstore_cart");
    if (!saved) return [];

    let parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      if (parsed && Array.isArray(parsed.items)) {
        parsed = parsed.items;
      } else if (parsed && Array.isArray(parsed.cart)) {
        parsed = parsed.cart;
      } else {
        return [];
      }
    }

    return parsed.map(normalizeCartItem).filter(Boolean);
  } catch (e) {
    console.error("Failed to load cart from localStorage", e);
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(loadSavedCart);
  const { addToast } = useToast();

  // Track if backend sync / writes are in-flight to prevent races or loops
  const syncTimeout = useRef(null);
  const qtyTimeoutRef = useRef(null);
  const hasMountedRef = useRef(false);
  const skipBroadcastRef = useRef(false);
  const pendingWritesRef = useRef(0);
  const lastMutationAtRef = useRef(0);
  const lastBackendSyncAtRef = useRef(0);
  const cartItemsRef = useRef(cartItems);
  cartItemsRef.current = cartItems;

  // ─── Save to localStorage whenever cartItems changes ───────────────────────
  useEffect(() => {
    try {
      localStorage.setItem("genz_cart", JSON.stringify(cartItems));
      window.dispatchEvent(new Event("cartChange"));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (skipBroadcastRef.current) {
      skipBroadcastRef.current = false;
      return;
    }
    emitTabEvent("CART_UPDATED", cartItems);
  }, [cartItems]);

  const syncFromBackend = useCallback(async ({ mergeGuest = false, force = false } = {}) => {
    const now = Date.now();
    if (!force) {
      if (pendingWritesRef.current > 0) return;
      if (now - lastMutationAtRef.current < 3000) return;
      if (now - lastBackendSyncAtRef.current < 4000) return;
    }

    try {
      const token = localStorage.getItem("token");
      const hasToken = Boolean(token && token !== "undefined" && token !== "null");
      const userRaw = localStorage.getItem("user");
      const user = userRaw ? JSON.parse(userRaw) : null;
      const userId = (hasToken && (user?.id || user?._id)) || getGuestId();

      // When signing in with local guest items, push them to the account cart first
      if (mergeGuest && hasToken && cartItemsRef.current.length > 0) {
        await syncCartAPI(cartItemsRef.current);
      }

      const data = await fetchCartAPI(userId);
      if (data && Array.isArray(data.items)) {
        lastBackendSyncAtRef.current = Date.now();
        // Skip applying stale fetch if user mutated cart while this request was in flight
        if (pendingWritesRef.current > 0 || Date.now() - lastMutationAtRef.current < 2500) {
          return;
        }
        const backendItems = data.items.map(normalizeCartItem).filter(Boolean);
        setCartItems((prev) => {
          // For authenticated sessions, server is source-of-truth so cross-device updates/removals apply cleanly
          if (hasToken && !mergeGuest) {
            return JSON.stringify(prev) === JSON.stringify(backendItems) ? prev : backendItems;
          }
          // Initial / guest merge keeps local items not yet pushed
          const merged = [...backendItems];
          prev.forEach((localItem) => {
            const localProdId = String(localItem.productId || localItem._id || "").trim();
            const exists = merged.some(
              (bi) =>
                String(bi.productId || bi._id || "").trim() === localProdId &&
                String(bi.variantId || "") === String(localItem.variantId || "") &&
                String(bi.size || "").toLowerCase() === String(localItem.size || "").toLowerCase() &&
                String(bi.color || "").toLowerCase() === String(localItem.color || "").toLowerCase(),
            );
            if (!exists) merged.push(localItem);
          });
          return JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged;
        });
      }
    } catch (e) {
      console.warn("Backend cart fetch failed, using localStorage.", e.message);
    }
  }, []);

  // ─── On mount, auth change, tab focus, and active cross-device sync ────────
  useEffect(() => {
    syncFromBackend({ force: true });

    const clearOnLogout = () => {
      if (syncTimeout.current) clearTimeout(syncTimeout.current);
      if (qtyTimeoutRef.current) clearTimeout(qtyTimeoutRef.current);
      skipBroadcastRef.current = true;
      setCartItems([]);
      try {
        localStorage.removeItem("genz_cart");
        localStorage.removeItem("fashionstore_cart");
      } catch (e) {
        console.error(e);
      }
    };

    const handleAuthChange = () => {
      const token = localStorage.getItem("token");
      if (token && token !== "undefined" && token !== "null") {
        syncFromBackend({ mergeGuest: true, force: true });
      } else {
        clearOnLogout();
      }
    };

    const syncIfLoggedIn = () => {
      const token = localStorage.getItem("token");
      if (token && token !== "undefined" && token !== "null" && document.visibilityState === "visible") {
        syncFromBackend();
      }
    };

    window.addEventListener("authChange", handleAuthChange);
    const intervalId = window.setInterval(syncIfLoggedIn, 20_000);
    const unsubscribe = subscribeTabEvents(
      {
        AUTH_LOGIN: () => syncFromBackend({ mergeGuest: true, force: true }),
        AUTH_LOGOUT: clearOnLogout,
        CART_UPDATED: (items) => {
          if (Array.isArray(items)) {
            skipBroadcastRef.current = true;
            setCartItems(items.map(normalizeCartItem).filter(Boolean));
          }
        },
        STORAGE: () => {
          skipBroadcastRef.current = true;
          setCartItems(loadSavedCart());
        },
      },
      { storageKeys: ["genz_cart", "fashionstore_cart"], onFocus: syncIfLoggedIn },
    );

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("authChange", handleAuthChange);
      unsubscribe();
    };
  }, [syncFromBackend]);

  // ─── Debounced backend sync ──────────────────────────────────────────────────
  const debouncedSync = useCallback((items) => {
    if (syncTimeout.current) clearTimeout(syncTimeout.current);
    syncTimeout.current = setTimeout(async () => {
      try {
        await syncCartAPI(items);
      } catch (_e) {
        // silent — localStorage already saved
      }
    }, 800);
  }, []);

  // ─── addToCart ───────────────────────────────────────────────────────────────
  const addToCart = (
    product,
    variantOrQuantity = 1,
    maybeQty = 1,
    maybeSize = null,
    maybeColor = null
  ) => {
    if (!product) return;

    let variant = null;
    let quantity = 1;
    let size = "";
    let color = "";

    if (variantOrQuantity && typeof variantOrQuantity === "object") {
      variant = variantOrQuantity;
      quantity = typeof maybeQty === "number" ? Math.max(1, maybeQty) : 1;
      size = maybeSize || (variant.size ? variant.size.split(",")[0].trim() : "");
      color = maybeColor || variant.color || "";
    } else {
      quantity = typeof variantOrQuantity === "number" ? Math.max(1, variantOrQuantity) : 1;
      size = typeof maybeQty === "string" ? maybeQty : "";
      variant = product.variants?.[0] || null;
      color = variant?.color || "";
    }

    const productId = String(product._id || product.id || "").trim();
    if (!productId) return;

    const variantId = String(variant?._id || "").trim();
    const name = product.name || "Streetwear Drop";
    const image = variant?.images?.[0] || product.images?.[0] || "";
    const isSale = variant?.isSale || false;
    const price =
      isSale && variant?.salePrice
        ? Number(variant.salePrice)
        : Number(variant?.price || product.price || 0);
    const maxStock = Number(variant?.stock ?? product.stock ?? 99);

    const normSize = String(size || "").trim().toLowerCase();
    const normColor = String(color || "").trim().toLowerCase();

    lastMutationAtRef.current = Date.now();
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => {
        const itemProdId = String(item.productId || item._id || "").trim();
        const itemVarId = String(item.variantId || "").trim();
        const itemSize = String(item.size || "").trim().toLowerCase();
        const itemColor = String(item.color || "").trim().toLowerCase();

        return (
          itemProdId === productId &&
          itemVarId === variantId &&
          itemSize === normSize &&
          itemColor === normColor
        );
      });

      let next;
      if (existingIndex > -1) {
        next = [...prev];
        const newQty = next[existingIndex].quantity + quantity;
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: maxStock ? Math.min(newQty, maxStock) : newQty,
          price: price || next[existingIndex].price,
          image: image || next[existingIndex].image,
        };
      } else {
        const newItem = {
          _id: productId,
          productId,
          variantId,
          name,
          image,
          price,
          quantity,
          size,
          color,
          maxStock,
        };
        next = [...prev, newItem];
      }

      return next;
    });

    // Lets the fly-to-bag animation (and the navbar) react without coupling to cart state.
    window.dispatchEvent(new CustomEvent("genz:cart-add", { detail: { image } }));

    addToast([size && `Size ${String(size).toUpperCase()}`, displayName(product)].filter(Boolean).join(" · "), "cart", {
      icon: "cart",
      title: "Added to bag",
      image,
      action: { label: "View bag", to: "/cart" },
    });

    // Async backend save with tracking & fallback full-cart sync if cold-start failed
    pendingWritesRef.current += 1;
    addToCartAPI({
      productId,
      variantId,
      name,
      image,
      price,
      color,
      size,
      quantity,
      maxStock,
    })
      .then((res) => {
        if (!res) debouncedSync(cartItemsRef.current);
      })
      .catch(() => {
        debouncedSync(cartItemsRef.current);
      })
      .finally(() => {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      });
  };

  // ─── removeFromCart ──────────────────────────────────────────────────────────
  const removeFromCart = (productId, variantId = null, size = null, color = null) => {
    if (!productId) return;
    lastMutationAtRef.current = Date.now();
    const prodIdStr = String(productId).trim();
    const targetSize = size ? String(size).trim().toLowerCase() : null;
    const targetVariant = variantId ? String(variantId).trim() : null;
    const targetColor = color ? String(color).trim().toLowerCase() : null;

    setCartItems((prev) => {
      const next = prev.filter((item) => {
        const itemProdId = String(item.productId || item._id || "").trim();
        if (itemProdId !== prodIdStr) return true;

        if (targetVariant && item.variantId) {
          if (String(item.variantId).trim() !== targetVariant) return true;
        }

        if (targetSize && item.size) {
          if (String(item.size).trim().toLowerCase() !== targetSize) return true;
        }

        if (targetColor && item.color) {
          if (String(item.color).trim().toLowerCase() !== targetColor) return true;
        }

        return false;
      });
      return next;
    });

    addToast("Item removed from your bag", "info");

    // Backend remove
    pendingWritesRef.current += 1;
    removeFromCartAPI({ productId: prodIdStr, variantId, size, color })
      .catch(() => {})
      .finally(() => {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      });
  };

  // ─── updateQuantity ──────────────────────────────────────────────────────────
  const updateQuantity = (productId, variantId, size, newQuantity, color = null) => {
    const nextQty = parseInt(newQuantity, 10);
    if (isNaN(nextQty) || nextQty <= 0) {
      removeFromCart(productId, variantId, size, color);
      return;
    }

    lastMutationAtRef.current = Date.now();
    const prodIdStr = String(productId || "").trim();
    const targetSize = size ? String(size).trim().toLowerCase() : null;
    const targetVariant = variantId ? String(variantId).trim() : null;

    let itemColor = color;

    setCartItems((prev) =>
      prev.map((item) => {
        const itemProdId = String(item.productId || item._id || "").trim();
        const matchProduct = itemProdId === prodIdStr;
        const matchVariant =
          !targetVariant || !item.variantId || String(item.variantId).trim() === targetVariant;
        const matchSize =
          !targetSize || !item.size || String(item.size).trim().toLowerCase() === targetSize;

        if (matchProduct && matchVariant && matchSize) {
          const maxStock = Number(item.maxStock) || 99;
          const validQty = Math.min(nextQty, maxStock);
          itemColor = item.color;
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );

    // Backend update (debounced)
    if (qtyTimeoutRef.current) clearTimeout(qtyTimeoutRef.current);
    qtyTimeoutRef.current = setTimeout(() => {
      pendingWritesRef.current += 1;
      updateCartAPI({
        productId: prodIdStr,
        variantId,
        size,
        color: itemColor,
        quantity: nextQty,
      })
        .catch(() => {})
        .finally(() => {
          pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
        });
    }, 450);
  };

  // ─── clearCart ───────────────────────────────────────────────────────────────
  const clearCart = () => {
    lastMutationAtRef.current = Date.now();
    setCartItems([]);
    try {
      localStorage.removeItem("genz_cart");
      localStorage.removeItem("fashionstore_cart");
    } catch (e) {
      console.error(e);
    }
    pendingWritesRef.current += 1;
    clearCartAPI()
      .catch(() => {})
      .finally(() => {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      });
  };

  // ─── isInCart ────────────────────────────────────────────────────────────────
  const isInCart = (productId, variantId = null) => {
    if (!productId) return false;
    const prodIdStr = String(productId).trim();
    const varIdStr = variantId ? String(variantId).trim() : null;

    return cartItems.some((item) => {
      const itemProdId = String(item.productId || item._id || "").trim();
      if (itemProdId !== prodIdStr) return false;
      if (varIdStr && item.variantId && String(item.variantId).trim() !== varIdStr) {
        return false;
      }
      return true;
    });
  };

  // ─── Computed values ─────────────────────────────────────────────────────────

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );

  // ✅ cartCount = number of UNIQUE items (not sum of quantities)
  const cartCount = cartItems.length;

  // Total quantity (for order summary text like "3 items in bag")
  const cartQuantity = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart: cartItems,
        cartItems,
        cartCount,
        cartQuantity,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
