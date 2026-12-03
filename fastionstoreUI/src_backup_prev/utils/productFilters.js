// Pure filtering/sorting engine shared by every catalog page.
// Standard Streetwear Color Options with Hex codes
export const FILTER_COLORS = [
  { name: "Black", hex: "#111111", border: "border-neutral-900" },
  { name: "White", hex: "#FFFFFF", border: "border-neutral-300" },
  { name: "Gray", hex: "#6B7280", border: "border-neutral-400" },
  { name: "Beige", hex: "#F5F5DC", border: "border-neutral-300" },
  { name: "Olive", hex: "#4D7C0F", border: "border-neutral-600" },
  { name: "Blue", hex: "#1E3A8A", border: "border-blue-800" },
  { name: "Red", hex: "#EF4444", border: "border-red-500" },
  { name: "Brown", hex: "#92400E", border: "border-amber-900" },
];

export const FILTER_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export const PRICE_PRESETS = [
  { id: "all", label: "All Prices", min: 0, max: Infinity },
  { id: "under-999", label: "Under ₹999", min: 0, max: 999 },
  { id: "999-1499", label: "₹999 - ₹1,499", min: 999, max: 1499 },
  { id: "1500-2499", label: "₹1,500 - ₹2,499", min: 1500, max: 2499 },
  { id: "2500-plus", label: "₹2,500+", min: 2500, max: Infinity },
];

export const CATEGORY_TABS = [
  { id: "all", label: "All Drops" },
  { id: "oversized-tees", label: "Oversized Tees" },
  { id: "hoodies", label: "Hoodies" },
  { id: "cargos", label: "Cargos & Bottoms" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
];

export const SORT_OPTIONS = [
  { id: "latest", label: "Latest Drops (Newest)" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "name-asc", label: "Name: A to Z" },
  { id: "discount-desc", label: "Biggest Discount %" },
];

export const COLOR_FAMILIES = {
  red: ["red", "wine", "crimson", "maroon", "burgundy", "ruby", "scarlet"],
  brown: ["brown", "coffee", "mocha", "chocolate", "espresso"],
  white: ["white", "swanwhite", "ivory", "snow"],
  blue: ["blue", "sky", "navy", "cobalt", "cyan", "teal", "indigo"],
  black: ["black", "noir", "dark", "jet", "pitch"],
  grey: ["grey", "gray", "charcoal", "slate", "ash", "silver"],
  gray: ["grey", "gray", "charcoal", "slate", "ash", "silver"],
  beige: ["beige", "cream", "khaki", "sand", "tan", "nude"],
  green: ["green", "olive", "sage", "forest", "emerald", "lime"],
  orange: ["orange", "rust", "tangerine", "peach"],
  yellow: ["yellow", "mustard", "amber", "gold"],
  purple: ["purple", "lavender", "violet", "lilac"],
  pink: ["pink", "rose", "fuchsia", "magenta"],
};

export const matchesColorFamily = (vColor, target) => {
  if (!vColor || !target) return false;
  const v = String(vColor).toLowerCase().trim();
  const t = String(target).toLowerCase().trim();
  if (v === t || v.includes(t) || t.includes(v)) return true;

  const familyKeywords = COLOR_FAMILIES[t];
  if (familyKeywords && familyKeywords.some((kw) => v.includes(kw))) {
    return true;
  }

  for (const [fam, kws] of Object.entries(COLOR_FAMILIES)) {
    if ((fam === t || kws.includes(t)) && kws.some((kw) => v.includes(kw))) {
      return true;
    }
  }

  const vWords = v.split(/[\s-_]+/);
  const tWords = t.split(/[\s-_]+/);
  return vWords.some((vw) => tWords.includes(vw)) || tWords.some((tw) => vWords.includes(tw));
};

/**
 * Filter Engine: Filters and sorts products based on the filter state
 */
export const applyProductFilters = (products = [], filters = {}) => {
  if (!products || !Array.isArray(products)) return [];

  const {
    searchQuery = "",
    category = "all",
    gender = "all",
    priceRange = "all",
    minPrice = 0,
    maxPrice = Infinity,
    size = "all",
    color = "all",
    inStockOnly = false,
    onSaleOnly = false,
    sortBy = "latest",
  } = filters;

  let result = products.filter((product) => {
    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const matchedVariant = product.variants?.some((v) => {
        const vText = [v.color, v.size, ...(v.keywords || [])].join(" ").toLowerCase();
        return vText.includes(q);
      });

      const pText = [
        product.name,
        product.description,
        product.gender,
        product.brand,
        Array.isArray(product.collection) ? product.collection.join(" ") : product.collection,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (!pText.includes(q) && !matchedVariant) return false;
    }

    // 2. Category / Silhouette Filter
    if (category && category !== "all") {
      const catLower = category.toLowerCase().trim();
      const collections = Array.isArray(product.collection)
        ? product.collection.map((c) => String(c).toLowerCase())
        : [String(product.collection || "").toLowerCase()];
      const pGender = String(product.gender || "").toLowerCase();
      const pName = String(product.name || "").toLowerCase();

      let match = false;
      if (catLower === "women" || catLower === "womens") {
        // Exclude strictly Men items
        const isExplicitMenTitle =
          /\b(men|man|mens|men's|mans)\b/i.test(pName) &&
          !/\b(women|woman|womens|women's)\b/i.test(pName);
        if (pGender !== "men" && !isExplicitMenTitle) {
          const hasWomenCollection = collections.some(
            (c) => c === "women" || c === "womens" || c === "womenswear" || c === "female",
          );
          const hasWomenInName = /\b(women|woman|womens|women's)\b/i.test(pName);
          if (pGender === "women" || hasWomenCollection || hasWomenInName) {
            match = true;
          }
        }
      } else if (catLower === "men" || catLower === "mens") {
        // Exclude strictly Women items
        const isExplicitWomenTitle = /\b(women|woman|womens|women's)\b/i.test(pName);
        if (pGender !== "women" && !isExplicitWomenTitle) {
          const hasMenCollection = collections.some(
            (c) => c === "men" || c === "mens" || c === "menswear" || c === "male",
          );
          const hasMenInName = /\b(men|man|mens|men's|mans)\b/i.test(pName);
          if (pGender === "men" || pGender === "unisex" || hasMenCollection || hasMenInName) {
            match = true;
          }
        }
      } else if (catLower.includes("oversized") || catLower.includes("tee")) {
        if (
          collections.some((c) => c.includes("oversized") || c.includes("tee")) ||
          pName.includes("oversized") ||
          pName.includes("tee")
        )
          match = true;
      } else if (catLower.includes("hoodie") || catLower.includes("sweatshirt")) {
        if (
          collections.some((c) => c.includes("hoodie") || c.includes("sweatshirt")) ||
          pName.includes("hoodie") ||
          pName.includes("sweatshirt")
        )
          match = true;
      } else if (
        catLower.includes("cargo") ||
        catLower.includes("bottom") ||
        catLower.includes("pant") ||
        catLower.includes("trouser")
      ) {
        if (
          collections.some(
            (c) =>
              c.includes("cargo") ||
              c.includes("baggy") ||
              c.includes("pant") ||
              c.includes("trouser"),
          ) ||
          pName.includes("cargo") ||
          pName.includes("pant") ||
          pName.includes("trouser")
        )
          match = true;
      } else {
        // Exact token match or word boundary to prevent substring bugs like 'women'.includes('men')
        match =
          collections.some((c) => {
            if (c === catLower) return true;
            const cWords = c.split(/[\s-_]+/);
            const catWords = catLower.split(/[\s-_]+/);
            return (
              cWords.some((w) => catWords.includes(w)) || catWords.some((w) => cWords.includes(w))
            );
          }) || pName.includes(catLower.replace(/-/g, " "));
      }

      if (!match) return false;
    }

    // 3. Gender Filter
    if (gender && gender !== "all") {
      const pGender = String(product.gender || "").toLowerCase();
      const targetGender = gender.toLowerCase().trim();
      const pName = String(product.name || "").toLowerCase();
      const collections = Array.isArray(product.collection)
        ? product.collection.map((c) => String(c).toLowerCase())
        : [String(product.collection || "").toLowerCase()];

      if (targetGender === "women" || targetGender === "womens") {
        if (pGender === "men") return false;
        const isExplicitMenTitle =
          /\b(men|man|mens|men's|mans)\b/i.test(pName) &&
          !/\b(women|woman|womens|women's)\b/i.test(pName);
        if (isExplicitMenTitle) return false;
        const hasWomen =
          pGender === "women" ||
          collections.some(
            (c) => c === "women" || c === "womens" || c === "womenswear" || c === "female",
          ) ||
          /\b(women|woman|womens|women's)\b/i.test(pName);
        if (!hasWomen) return false;
      } else if (targetGender === "men" || targetGender === "mens") {
        if (pGender === "women") return false;
        const isExplicitWomenTitle = /\b(women|woman|womens|women's)\b/i.test(pName);
        if (isExplicitWomenTitle) return false;
        const hasMen =
          pGender === "men" ||
          pGender === "unisex" ||
          collections.some(
            (c) => c === "men" || c === "mens" || c === "menswear" || c === "male",
          ) ||
          /\b(men|man|mens|men's|mans)\b/i.test(pName);
        if (!hasMen) return false;
      } else {
        if (pGender !== "unisex" && pGender !== targetGender) return false;
      }
    }

    // 4. Price Filter
    let effectivePrice = product.price || 0;
    const saleVar = product.variants?.find((v) => v.isSale && v.salePrice > 0);
    if (saleVar) {
      effectivePrice = saleVar.salePrice;
    } else if (product.variants?.[0]?.price) {
      effectivePrice = product.variants[0].price;
    }

    let min = 0;
    let max = Infinity;

    if (priceRange !== "all") {
      const preset = PRICE_PRESETS.find((p) => p.id === priceRange);
      if (preset) {
        min = preset.min;
        max = preset.max;
      }
    } else {
      if (minPrice > 0) min = minPrice;
      if (maxPrice && maxPrice < Infinity) max = maxPrice;
    }

    if (effectivePrice < min || effectivePrice > max) return false;

    // 5. Size Filter
    if (size && size !== "all") {
      const hasSize = product.variants?.some((v) => {
        const vSize = String(v.size || "").toUpperCase();
        return vSize === size.toUpperCase() && (inStockOnly ? v.stock > 0 : true);
      });
      if (!hasSize) return false;
    }

    // 6. Color Filter
    if (color && color !== "all") {
      const hasColor = product.variants?.some((v) => matchesColorFamily(v.color, color));
      if (!hasColor) return false;
    }

    // 7. In-Stock Only Filter
    if (inStockOnly) {
      const hasStock =
        (product.variants || []).some((v) => v.stock > 0) || (product.stock && product.stock > 0);
      if (!hasStock) return false;
    }

    // 8. On-Sale Only Filter
    if (onSaleOnly) {
      const hasSale =
        (product.variants || []).some((v) => v.isSale || (v.salePrice && v.salePrice > 0)) ||
        product.isSale;
      if (!hasSale) return false;
    }

    return true;
  });

  // Attach the best-matched variant to each product for display (e.g. chosen color/size/sale)
  result = result.map((product) => {
    if (!product.variants || product.variants.length === 0) return product;

    let targetVariant = null;

    // Helper for fuzzy color match
    const matchesColor = (vColor, target) => matchesColorFamily(vColor, target);

    // 1. If color filter is active (highest visual priority)
    if (color && color !== "all") {
      // If both size and color filters are selected
      if (size && size !== "all") {
        const sTarget = size.toUpperCase().trim();
        targetVariant =
          product.variants.find((v) => {
            const vSize = String(v.size || "")
              .toUpperCase()
              .trim();
            return (
              matchesColor(v.color, color) &&
              vSize === sTarget &&
              (inStockOnly ? v.stock > 0 : true)
            );
          }) ||
          product.variants.find((v) => {
            const vSize = String(v.size || "")
              .toUpperCase()
              .trim();
            return matchesColor(v.color, color) && vSize === sTarget;
          });
      }

      // If no combo match found, find by color
      if (!targetVariant) {
        targetVariant =
          product.variants.find((v) => {
            return matchesColor(v.color, color) && (inStockOnly ? v.stock > 0 : true);
          }) || product.variants.find((v) => matchesColor(v.color, color));
      }
    }
    // 2. If size filter is active without color filter
    else if (size && size !== "all") {
      const sTarget = size.toUpperCase().trim();
      targetVariant =
        product.variants.find((v) => {
          const vSize = String(v.size || "")
            .toUpperCase()
            .trim();
          return vSize === sTarget && (inStockOnly ? v.stock > 0 : true);
        }) ||
        product.variants.find((v) => {
          const vSize = String(v.size || "")
            .toUpperCase()
            .trim();
          return vSize === sTarget;
        });
    }
    // 3. If search query is active
    else if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      targetVariant =
        product.variants.find((v) => {
          const vText = [v.color, v.size, ...(v.keywords || [])].join(" ").toLowerCase();
          return vText.includes(q) && (inStockOnly ? v.stock > 0 : true);
        }) ||
        product.variants.find((v) => {
          const vText = [v.color, v.size, ...(v.keywords || [])].join(" ").toLowerCase();
          return vText.includes(q);
        });
    }
    // 4. If on-sale filter is active
    else if (onSaleOnly) {
      targetVariant =
        product.variants.find((v) => {
          return (
            (v.isSale || (v.salePrice && v.salePrice > 0)) && (inStockOnly ? v.stock > 0 : true)
          );
        }) || product.variants.find((v) => v.isSale || (v.salePrice && v.salePrice > 0));
    }

    // Default fallback: in-stock variant or first variant
    if (!targetVariant) {
      targetVariant = inStockOnly
        ? product.variants.find((v) => v.stock > 0) || product.variants[0]
        : product.variants.find((v) => v.stock > 0) || product.variants[0];
    }

    return {
      ...product,
      matchedVariant: targetVariant,
      displayVariant: targetVariant,
    };
  });

  // Sorting
  if (sortBy === "price-asc") {
    result.sort((a, b) => {
      const priceA =
        a.displayVariant?.isSale && a.displayVariant?.salePrice
          ? a.displayVariant.salePrice
          : a.displayVariant?.price || a.price || 0;
      const priceB =
        b.displayVariant?.isSale && b.displayVariant?.salePrice
          ? b.displayVariant.salePrice
          : b.displayVariant?.price || b.price || 0;
      return priceA - priceB;
    });
  } else if (sortBy === "price-desc") {
    result.sort((a, b) => {
      const priceA =
        a.displayVariant?.isSale && a.displayVariant?.salePrice
          ? a.displayVariant.salePrice
          : a.displayVariant?.price || a.price || 0;
      const priceB =
        b.displayVariant?.isSale && b.displayVariant?.salePrice
          ? b.displayVariant.salePrice
          : b.displayVariant?.price || b.price || 0;
      return priceB - priceA;
    });
  } else if (sortBy === "name-asc") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "discount-desc") {
    result.sort((a, b) => {
      const getDisc = (p) => {
        const v = p.displayVariant || p.variants?.[0];
        if (v && v.isSale && v.price && v.salePrice) {
          return (v.price - v.salePrice) / v.price;
        }
        return 0;
      };
      return getDisc(b) - getDisc(a);
    });
  }

  return result;
};
