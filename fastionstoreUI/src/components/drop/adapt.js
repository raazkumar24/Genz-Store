import {
  FALLBACK_IMAGE,
  colorToHex,
  getVariantImages,
  parseSizes,
  pickDefaultVariant,
  uniqueColors,
} from "../../utils/product";

/** Seamless-paper backdrops (cards) and soft washes (quick view) rotated across products. */
export const PALETTE = [
  { backdrop: "#e3a52f", tint: "#f4ead2" },
  { backdrop: "#ee8a74", tint: "#f6ddd4" },
  { backdrop: "#df4529", tint: "#f4d9cf" },
  { backdrop: "#6fb5e3", tint: "#dbe9f3" },
  { backdrop: "#f26a2e", tint: "#f6ddcf" },
  { backdrop: "#b69bd6", tint: "#e7e0f1" },
  { backdrop: "#9ccbb0", tint: "#dcede3" },
];

export const toneFor = (index) => PALETTE[((index % PALETTE.length) + PALETTE.length) % PALETTE.length];

export const productKey = (p) => String(p?._id || p?.id || p?.productId || "");

/** Stable backdrop per product, so a piece keeps its colour on every page. */
export const toneForProduct = (p) => {
  const key = productKey(p);
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return toneFor(Math.abs(hash));
};

const GROUPS = [
  ["Hoodies", /hood|sweatshirt|fleece/i],
  ["Bottoms", /cargo|pant|trouser|jogger|jean|short/i],
  ["Jackets", /jacket|windbreaker|outerwear|denim/i],
  ["Accessories", /\bbags?\b|\bcaps?\b|accessor/i],
  ["Tees", /t-?\s?shirts?|\btees?\b/i],
];

/** Groups free-form admin categories and product names into a few clean shop categories. */
export const primaryCategory = (p) => {
  const cats = [].concat(p?.category || []).join(" ");
  const hit = GROUPS.find(([, re]) => re.test(p?.name || "")) || GROUPS.find(([, re]) => re.test(cats));
  return hit ? hit[0] : "Other";
};

/** Marketplace-style titles get long; keep the part before the first separator, max six words. */
export const displayName = (p) => {
  const full = String(p?.name || "").trim();
  const head = full.split(/\s*(?:\|\||\||–|—|\(|,|\s-\s)\s*/)[0].split(/\s(?:for|with)\s/i)[0];
  const words = head.split(/\s+/).filter(Boolean);
  return words.slice(0, 6).join(" ") || full;
};

/** Asks Cloudinary for a right-sized, auto-format image instead of the full upload. */
export const optimiseImage = (url, width = 700) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(w_|f_auto|q_auto)/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
};

export const coverImage = (p, width = 700) =>
  optimiseImage(getVariantImages(pickDefaultVariant(p), p)[0], width) || FALLBACK_IMAGE;

/**
 * Groups a product's variants by colour so the UI can offer
 * colour swatches, per-colour images and per-colour sizes.
 */
export const colourOptions = (product) => {
  const variants = product?.variants || [];
  const colours = uniqueColors(product);
  return (colours.length ? colours : [""]).map((color) => {
    const own = variants.filter((v) => !color || v.color === color);
    const variant = own.find((v) => Number(v.stock) > 0) || own[0] || pickDefaultVariant(product);
    const bySize = new Map();
    own.forEach((v) =>
      parseSizes(v.size).forEach((s) => {
        const current = bySize.get(s);
        if (!current || (Number(current.stock) <= 0 && Number(v.stock) > 0)) bySize.set(s, v);
      }),
    );
    return {
      color,
      hex: colorToHex(color),
      variant,
      images: getVariantImages(variant, product),
      sizes: [...bySize.entries()].map(([size, v]) => ({
        size,
        variant: v,
        inStock: Number(v.stock) > 0,
      })),
    };
  });
};

export const stockNote = (variant) => {
  const stock = Number(variant?.stock);
  if (!Number.isFinite(stock)) return "";
  if (stock <= 0) return "Sold out";
  if (stock <= 15) return `Only ${stock} left`;
  return "In stock";
};

export const capitalise = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
