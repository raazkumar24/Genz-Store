import { API_URL } from "../services/api";

export const FALLBACK_IMAGE =
  "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png";

/** Resolves backend-relative upload paths so images work outside the Vite proxy. */
export const resolveImage = (url) => {
  if (!url || typeof url !== "string") return "";
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  if (url.startsWith("/uploads")) return `${API_URL.replace(/\/api$/, "")}${url}`;
  return url;
};

export const onImageError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMAGE;
};

export const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export const parseSizes = (size) =>
  String(size || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const COLOR_HEX = [
  ["carbon", "#1a1a1a"],
  ["pitch", "#0a0a0a"],
  ["black", "#141414"],
  ["noir", "#141414"],
  ["swan", "#f5f5f0"],
  ["ivory", "#fffff0"],
  ["white", "#ffffff"],
  ["ecru", "#f1ece1"],
  ["cream", "#ede6d6"],
  ["beige", "#d8c3a5"],
  ["khaki", "#c3b091"],
  ["sand", "#d9c7a7"],
  ["oxblood", "#4a0e17"],
  ["maroon", "#800020"],
  ["wine", "#722f37"],
  ["crimson", "#dc2626"],
  ["red", "#e5484d"],
  ["coffee", "#4b2e1e"],
  ["mocha", "#5c3a21"],
  ["brown", "#7a4b2a"],
  ["glacier", "#a9cdf5"],
  ["sky", "#8ec5f7"],
  ["navy", "#1e2a5a"],
  ["blue", "#3b6fd8"],
  ["olive", "#5b6b2f"],
  ["sage", "#9caf88"],
  ["green", "#2f9e62"],
  ["mint", "#a8e6cf"],
  ["mustard", "#d4a017"],
  ["yellow", "#f2c94c"],
  ["pink", "#f49ac1"],
  ["lavender", "#c7b5f0"],
  ["lilac", "#c8a2c8"],
  ["purple", "#8b5cf6"],
  ["orange", "#ff7a2f"],
  ["rust", "#b7410e"],
  ["charcoal", "#36454f"],
  ["grey", "#8a8a8a"],
  ["gray", "#8a8a8a"],
  ["silver", "#c0c0c0"],
];

export const colorToHex = (name) => {
  if (!name) return "#e5e5e5";
  const lower = String(name).toLowerCase();
  const hit = COLOR_HEX.find(([key]) => lower.includes(key));
  return hit ? hit[1] : name;
};

const isSaleVariant = (v) =>
  v && Number(v.salePrice) > 0 && Number(v.salePrice) < Number(v.price || 0);

export const pickDefaultVariant = (product) =>
  product?.displayVariant ||
  product?.matchedVariant ||
  product?.variants?.find((v) => v.stock > 0) ||
  product?.variants?.[0] ||
  null;

/** Price information for a product, optionally for a specific variant. */
export const getPricing = (product, variant = pickDefaultVariant(product)) => {
  const price = Number(variant?.price || product?.price || 0);
  let sale = 0;
  if (isSaleVariant(variant)) sale = Number(variant.salePrice);
  else if (Number(product?.salePrice) > 0 && Number(product.salePrice) < price)
    sale = Number(product.salePrice);
  const onSale = sale > 0 && sale < price;
  return {
    price,
    final: onSale ? sale : price,
    onSale,
    discount: onSale ? Math.round(((price - sale) / price) * 100) : 0,
  };
};

export const getVariantImages = (variant, product) => {
  const own = (variant?.images || []).filter(Boolean);
  if (own.length) return own.map(resolveImage);
  const any = product?.variants?.find((v) => v.images?.length)?.images || product?.images || [];
  if (any.length) return any.map(resolveImage);
  return product?.image ? [resolveImage(product.image)] : [FALLBACK_IMAGE];
};

export const uniqueColors = (product) => [
  ...new Set((product?.variants || []).map((v) => v.color).filter(Boolean)),
];

export const isTrending = (product) =>
  (product?.variants || []).some(
    (v) => v.isTrending || (v.keywords || []).some((k) => String(k).toLowerCase() === "hot"),
  );

export const isNewArrival = (product) => (product?.variants || []).some((v) => v.isNewArrival);

export const isOutOfStock = (product) =>
  (product?.variants?.length || 0) > 0 && product.variants.every((v) => Number(v.stock) <= 0);
