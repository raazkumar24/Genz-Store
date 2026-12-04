import React, { useState, useEffect, useCallback, useRef } from "react";
import { ProductContext } from "./ProductContext";
import { fetchAllProducts } from "../services/productService";
import { subscribeTabEvents } from "../utils/tabSync";

// The API sleeps on Render's free tier, so the last catalogue is kept locally and
// shown instantly while a fresh copy loads in the background.
const CACHE_KEY = "genz:products-cache:v1";
const MAX_CACHE_CHARS = 2_000_000;

const readCache = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCache = (list) => {
  try {
    const json = JSON.stringify(list);
    if (json.length <= MAX_CACHE_CHARS) localStorage.setItem(CACHE_KEY, json);
  } catch {
    // Storage full or blocked (private mode): the live API still works.
  }
};

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(readCache);
  // With a cached catalogue on screen, refreshing is silent: no skeletons.
  const [loading, setLoading] = useState(() => products.length === 0);
  const [error, setError] = useState(null);
  const hasProducts = useRef(products.length > 0);
  hasProducts.current = products.length > 0;

  const loadProducts = useCallback(async () => {
    try {
      if (!hasProducts.current) setLoading(true);
      setError(null);
      const data = await fetchAllProducts();
      if (Array.isArray(data)) {
        setProducts(data);
      } else if (data && Array.isArray(data.products)) {
        setProducts(data.products);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Failed to load products from API:", err);
      setError(err?.response?.data?.message || err?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    return subscribeTabEvents({
      PRODUCTS_UPDATED: () => {
        loadProducts();
      },
    });
  }, [loadProducts]);

  // Keep the cache in step with the API and with admin edits made in this tab.
  useEffect(() => {
    if (products.length) writeCache(products);
  }, [products]);

  const getProductById = useCallback(
    (id) => {
      if (!id) return null;
      return products.find(
        (p) => String(p._id) === String(id) || String(p.id) === String(id)
      ) || null;
    },
    [products]
  );

  const addProduct = useCallback((newProduct) => {
    if (!newProduct) return;
    setProducts((prev) => [
      newProduct,
      ...prev.filter((p) => String(p._id) !== String(newProduct._id)),
    ]);
  }, []);

  const replaceProduct = useCallback((updatedProduct) => {
    if (!updatedProduct) return;
    setProducts((prev) =>
      prev.map((p) =>
        String(p._id) === String(updatedProduct._id) || String(p.id) === String(updatedProduct._id)
          ? updatedProduct
          : p
      )
    );
  }, []);

  const removeProduct = useCallback((id) => {
    if (!id) return;
    setProducts((prev) =>
      prev.filter((p) => String(p._id) !== String(id) && String(p.id) !== String(id))
    );
  }, []);

  return (
    <ProductContext.Provider
      value={{
        products,
        setProducts,
        loading,
        error,
        getProductById,
        addProduct,
        replaceProduct,
        removeProduct,
        refetch: loadProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
