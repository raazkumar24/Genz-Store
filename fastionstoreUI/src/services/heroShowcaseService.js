import axios from 'axios';
import { API_URL } from './api';

/**
 * Master Hero & Homepage Configuration Service
 * Controls all Hero bento grid components:
 * 1. Main Hero Editorial Slides (Left 8-col slider)
 * 2. Right Bento Spotlight Card (Oversized Boxy Showcase)
 * 3. Right Bento Tactical Drop Card
 * 4. Archived Catalog Lifestyle Lookbook Carousel (Matches Streetwear Drops UI)
 */

const SPOTLIGHT_STORAGE_KEY = "genz_hero_spotlight_config";
const MASTER_STORAGE_KEY = "genz_hero_master_config";
export const HERO_CHANNEL_NAME = "genz_hero_channel";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
});

export const formatHeroImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads')) {
    const base = API_URL.replace(/\/api$/, '');
    return `${base}${url}`;
  }
  return url;
};

export const DEFAULT_HERO_SLIDES = [
  {
    id: "slide-1",
    number: "01",
    badge: "DROP 04 - 2026",
    tag: "OVERSIZED FIT",
    title: "Heavyweight Boxy Streetwear.",
    specHeadline: "Clear Silhouettes",
    specDetail:
      "280 GSM combed organic cotton with relaxed drop-shoulder cut and anti-fade reactive dye.",
    primaryCta: "Explore Drop 04",
    primaryLink: "/new-arrivals",
    accentBadge: "100% Supima Cotton",
    stats: "280 GSM • Heavy Combed",
    image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png",
  },
  {
    id: "slide-2",
    number: "02",
    badge: "NEW SEASON",
    tag: "TECHNICAL FLEECE",
    title: "Urban Relaxed Hoodies & Cargos.",
    specHeadline: "Weatherproof Weave",
    specDetail:
      "Architectural drape with double-needle ribbed hems and ultra-comfortable brushed interior fleece.",
    primaryCta: "Explore Hoodies",
    primaryLink: "/collections/hoodies",
    accentBadge: "Thermal Fleece",
    stats: "380 GSM • Brushed Interior",
    image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088755/clothing_store_products/ph2uzjgyhjneushkxijh.png",
  },
  {
    id: "slide-3",
    number: "03",
    badge: "LIMITED RELEASE",
    tag: "STREET ESSENTIALS",
    title: "Tactical Minimal Daily Rotation.",
    specHeadline: "Pre-Shrunk Silhouette",
    specDetail:
      "Pre-shrunk custom milled tactical jersey built for daily rotation across any weather.",
    primaryCta: "Shop Essentials",
    primaryLink: "/collections/oversized-tees",
    accentBadge: "Custom Cut",
    stats: "320 GSM • Anti-Fade Dye",
    image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793071314/clothing_store_products/jwxuxf8ducjotbuypppa.png",
  },
];

export const DEFAULT_HERO_SPOTLIGHT = {
  productId: "",
  targetCategory: "hoodie",
  badgeText: "HEAVYWEIGHT 380 GSM",
  title: "TAGAS HOODIE FOR MEN SWEATSHIRT",
  subtitle: "Drop shoulder & double-needle ribbed hem.",
  tagPill: "SIGNATURE FIT",
  customPrice: "549",
  customImage: "",
  cardTheme: "dark",
};

export const DEFAULT_TACTICAL_DROP = {
  tag: "TRENDING CARGO",
  badgeText: "HEAVYWEIGHT 280 GSM",
  title: "SAMFOR PARACHUTE CARGO",
  subtitle: "Raw Ecru • Relaxed Fit",
  brand: "GENZ ARCHIVE",
  image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1792942402/clothing_store_products/ap3eg8gt2lkjtkppwc4t.png",
  link: "/collections/cargos",
  price: "479",
  originalPrice: "799",
};

export const DEFAULT_ARCHIVED_CATALOG = {
  campaignTag: "02 - CURATED CAMPAIGN LOOKBOOK",
  sectionTitle: "THIS SEASON'S",
  sectionSubtitle: "winter drops",
  seeAllText: "VIEW COMPLETE ARCHIVE (09)",
  seeAllLink: "/new-arrivals",
  cards: [
    {
      id: "card-1",
      badgeLeft: "LOOK 01 • MONOCHROME SET",
      badgeRight: "2 ITEMS IN LOOK",
      title: "SIMPLE CASUAL HEAVY FLEECE",
      subtitle: "Hand-picked monochrome winter silhouettes for effortless studio layering.",
      buttonText: "SHOP THIS LOOK",
      image: "/lookbook/dayoff-morning.webp",
      link: "/collections/oversized-tees",
    },
    {
      id: "card-2",
      badgeLeft: "LOOK 02 • FLUID DRAPE",
      badgeRight: "3 ITEMS IN LOOK",
      title: "WEEKEND HANGOUT EDIT",
      subtitle: "Relaxed breathable silhouettes engineered for all-day movement.",
      buttonText: "SHOP THIS LOOK",
      image: "/lookbook/dayoff-afternoon.webp",
      link: "/new-arrivals",
    },
    {
      id: "card-3",
      badgeLeft: "LOOK 03 • STUDIO",
      badgeRight: "LIMITED DROP",
      title: "COZY ANYWHERE PLEATS",
      subtitle: "Tailored wide-leg architecture meets streetwear comfort.",
      buttonText: "SHOP THIS LOOK",
      image: "/lookbook/dayoff-evening.webp",
      link: "/collections/hoodies",
    },
  ],
};

export const DEFAULT_OFF_DAYS_HERO = {
  leadText: "Made for",
  headline: "Off days",
  description: "No seasons. New pieces every Friday, in small runs, until they're gone.",
  primaryCta: "Explore the drop",
  primaryLink: "#catalog",
  secondaryCta: "New in",
  secondaryLink: "/new-arrivals",
  showDiscountSticker: true,
  showNewArrivalsSticker: true,
  showReviews: false,
  fanProductIds: [],
  tickerItems: [
    "New pieces every Friday",
    "Free shipping over ₹999",
    "Small runs only",
    "14-day doorstep exchange",
    "Heavyweight cotton",
  ],
};

export const DEFAULT_NEXT_DROP = {
  enabled: true,
  eyebrow: "Next drop",
  heading: "Friday, 6pm",
  targetMode: "weekly",
  dropDay: 5,
  dropTime: "18:00",
  customTargetIso: "",
  description:
    "New pieces, made once. Make an account so your bag and wishlist are ready when they go live.",
  primaryCta: "Create account",
  primaryLink: "/register",
  secondaryCta: "Shop new arrivals",
  secondaryLink: "/new-arrivals",
};

export const DEFAULT_LETTER_HERO = {
  enabled: true,
  description:
    "Heavyweight basics, loud graphics and small-batch drops. Built for the off days.",
  buttonText: "Scroll through the letters",
  letters: [
    { char: "G", bg: "#ee8a74", image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373281/clothing_store_products/cymvogtuimjs4qpc8rym.png" },
    { char: "E", bg: "#6fb5e3", image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373302/clothing_store_products/pjk4iua0ithz8zlqlitj.png" },
    { char: "N", bg: "#b69bd6", image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373321/clothing_store_products/ulv8bu67kkxkzl5avunr.png" },
    { char: "Z", bg: "#e3a52f", image: "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373358/clothing_store_products/eone2gxjwhzknsbmegk3.png" },
  ],
};

export const DEFAULT_MASTER_CONFIG = {
  slides: DEFAULT_HERO_SLIDES,
  spotlight: DEFAULT_HERO_SPOTLIGHT,
  tactical: DEFAULT_TACTICAL_DROP,
  archivedCatalog: DEFAULT_ARCHIVED_CATALOG,
  offDaysHero: DEFAULT_OFF_DAYS_HERO,
  nextDrop: DEFAULT_NEXT_DROP,
  letterHero: DEFAULT_LETTER_HERO,
};

const parseCompatPayload = (raw) => {
  if (raw?.spotlight?.cardTheme === "off_days_v1" && raw.spotlight.customImage) {
    try {
      const parsed = JSON.parse(raw.spotlight.customImage);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      // Ignore malformed compatibility JSON
    }
  }
  return null;
};

const extractOffDaysHero = (raw) => {
  const compat = parseCompatPayload(raw);
  const src =
    raw?.offDaysHero && typeof raw.offDaysHero === "object"
      ? raw.offDaysHero
      : compat;

  if (src) {
    const { __nextDrop: _ignored, __letterHero: _ignoredLetter, ...rest } = src;
    return {
      ...DEFAULT_OFF_DAYS_HERO,
      ...rest,
      fanProductIds: Array.isArray(rest.fanProductIds)
        ? rest.fanProductIds
        : DEFAULT_OFF_DAYS_HERO.fanProductIds,
      tickerItems: Array.isArray(rest.tickerItems)
        ? rest.tickerItems
        : DEFAULT_OFF_DAYS_HERO.tickerItems,
    };
  }
  return DEFAULT_OFF_DAYS_HERO;
};

const extractNextDrop = (raw) => {
  const compat = parseCompatPayload(raw);
  const src =
    raw?.nextDrop && typeof raw.nextDrop === "object"
      ? raw.nextDrop
      : compat?.__nextDrop && typeof compat.__nextDrop === "object"
        ? compat.__nextDrop
        : null;

  if (src) {
    return {
      ...DEFAULT_NEXT_DROP,
      ...src,
      enabled: src.enabled !== false,
      dropDay: Number.isFinite(Number(src.dropDay)) ? Number(src.dropDay) : DEFAULT_NEXT_DROP.dropDay,
    };
  }
  return DEFAULT_NEXT_DROP;
};

const extractLetterHero = (raw) => {
  const compat = parseCompatPayload(raw);
  const src =
    raw?.letterHero && typeof raw.letterHero === "object"
      ? raw.letterHero
      : compat?.__letterHero && typeof compat.__letterHero === "object"
        ? compat.__letterHero
        : null;

  if (src) {
    const rawLetters = Array.isArray(src.letters) && src.letters.length > 0
      ? src.letters
      : DEFAULT_LETTER_HERO.letters;
    return {
      ...DEFAULT_LETTER_HERO,
      ...src,
      enabled: src.enabled !== false,
      letters: rawLetters.map((item, i) => ({
        ...DEFAULT_LETTER_HERO.letters[i % DEFAULT_LETTER_HERO.letters.length],
        ...(item || {}),
        char: String(item?.char || DEFAULT_LETTER_HERO.letters[i % DEFAULT_LETTER_HERO.letters.length].char)
          .slice(0, 1)
          .toUpperCase(),
      })),
    };
  }
  return DEFAULT_LETTER_HERO;
};

const LEGACY_PUBLIC_IMAGE_MAP = {
  "/models/model1.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png",
  "/models/model2.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1793071314/clothing_store_products/jwxuxf8ducjotbuypppa.png",
  "/models/model3.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088755/clothing_store_products/ph2uzjgyhjneushkxijh.png",
  "/models/model4.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1786109235/clothing_store_products/orqg6rod6yiqsfhysch7.png",
  "/models/squad_5_models.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1786107769/clothing_store_products/veppdiwnzkrpyqqm1myy.png",
  "/models/model1.webp":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373281/clothing_store_products/cymvogtuimjs4qpc8rym.png",
  "/models/model2.webp":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373321/clothing_store_products/ulv8bu67kkxkzl5avunr.png",
  "/models/model3.webp":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373302/clothing_store_products/pjk4iua0ithz8zlqlitj.png",
  "/collections/oversized_tees.webp":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373358/clothing_store_products/eone2gxjwhzknsbmegk3.png",
  "/collections/oversized_tees.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1786107540/clothing_store_products/qhla7geaik9lnvxk2cy8.png",
  "/collections/baggy_pants.png":
    "https://res.cloudinary.com/jjnebbsj/image/upload/v1792942402/clothing_store_products/ap3eg8gt2lkjtkppwc4t.png",
};

const upgradeImage = (url) => LEGACY_PUBLIC_IMAGE_MAP[url] || url;

const LEGACY_DAYOFF_IMAGE_MAP = {
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85":
    "/lookbook/dayoff-morning.webp",
  "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=85":
    "/lookbook/dayoff-afternoon.webp",
  "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=85":
    "/lookbook/dayoff-evening.webp",
};

/**
 * Sanitizes and fills any missing fields with defaults
 */
const sanitizeConfig = (raw) => {
  if (!raw || typeof raw !== 'object') return DEFAULT_MASTER_CONFIG;
  const rawCards =
    Array.isArray(raw.archivedCatalog?.cards) && raw.archivedCatalog.cards.length > 0
      ? raw.archivedCatalog.cards.map((card) => ({
          ...card,
          image: upgradeImage(LEGACY_DAYOFF_IMAGE_MAP[card?.image] || card?.image || ""),
        }))
      : DEFAULT_ARCHIVED_CATALOG.cards;
  const rawSlides =
    Array.isArray(raw.slides) && raw.slides.length > 0
      ? raw.slides.map((s) => ({ ...s, image: upgradeImage(s?.image || "") }))
      : DEFAULT_HERO_SLIDES;
  const rawLetterHero = extractLetterHero(raw);
  const letterHero = {
    ...rawLetterHero,
    letters: (rawLetterHero.letters || []).map((l) => ({
      ...l,
      image: upgradeImage(l?.image || ""),
    })),
  };
  return {
    slides: rawSlides,
    spotlight: { ...DEFAULT_HERO_SPOTLIGHT, ...(raw.spotlight || {}) },
    tactical: {
      ...DEFAULT_TACTICAL_DROP,
      ...(raw.tactical || {}),
      image: upgradeImage(raw.tactical?.image || DEFAULT_TACTICAL_DROP.image),
    },
    archivedCatalog: {
      ...DEFAULT_ARCHIVED_CATALOG,
      ...(raw.archivedCatalog || {}),
      cards: rawCards,
    },
    offDaysHero: extractOffDaysHero(raw),
    nextDrop: extractNextDrop(raw),
    letterHero,
  };
};

/**
 * Synchronous local retrieval for instant mount (avoids layout shift)
 */
export const getHeroMasterConfig = () => {
  try {
    const raw = localStorage.getItem(MASTER_STORAGE_KEY);
    if (!raw) {
      const legacySpotlight = localStorage.getItem(SPOTLIGHT_STORAGE_KEY);
      if (legacySpotlight) {
        try {
          return {
            ...DEFAULT_MASTER_CONFIG,
            spotlight: {
              ...DEFAULT_HERO_SPOTLIGHT,
              ...JSON.parse(legacySpotlight),
            },
          };
        } catch {}
      }
      return DEFAULT_MASTER_CONFIG;
    }
    const parsed = JSON.parse(raw);
    return sanitizeConfig(parsed);
  } catch (e) {
    console.error("Error reading hero master config:", e);
    return DEFAULT_MASTER_CONFIG;
  }
};

/**
 * Asynchronous fetch from backend database with localStorage fallback
 */
export const fetchHeroMasterConfig = async () => {
  try {
    const response = await axios.get(`${API_URL}/hero-config`, { timeout: 10000 });
    if (response.data) {
      const sanitized = sanitizeConfig(response.data);
      // Cache in localStorage for instant subsequent loads
      try {
        localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(sanitized));
        localStorage.setItem(SPOTLIGHT_STORAGE_KEY, JSON.stringify(sanitized.spotlight));
      } catch (storageErr) {
        console.warn("Could not cache to localStorage:", storageErr.message);
      }

      // Dispatch live update events
      window.dispatchEvent(new CustomEvent("heroConfigUpdated", { detail: sanitized }));
      window.dispatchEvent(new CustomEvent("heroSpotlightUpdated", { detail: sanitized.spotlight }));

      return sanitized;
    }
  } catch (err) {
    console.warn("Failed to fetch hero config from backend, using local fallback:", err.message);
  }
  return getHeroMasterConfig();
};

/**
 * Upload an image file for Hero slide/card directly to backend / Cloudinary
 * Returns permanent URL (e.g. https://res.cloudinary.com/... or /uploads/...)
 */
export const uploadHeroImageFile = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await axios.post(`${API_URL}/hero-config/upload-image`, formData, {
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "multipart/form-data",
    },
    timeout: 30000,
  });

  if (!response.data?.url) {
    throw new Error(response.data?.message || "Failed to get image URL from server");
  }

  return response.data.url;
};

/**
 * Save master configuration to backend database and update local state
 */
export const saveHeroMasterConfig = async (config) => {
  const current = getHeroMasterConfig();
  const nextOffDaysHero = {
    ...DEFAULT_OFF_DAYS_HERO,
    ...(current.offDaysHero || {}),
    ...(config.offDaysHero || {}),
  };
  const nextDropConfig = {
    ...DEFAULT_NEXT_DROP,
    ...(current.nextDrop || {}),
    ...(config.nextDrop || {}),
  };
  const nextLetterHero = extractLetterHero({
    letterHero: {
      ...DEFAULT_LETTER_HERO,
      ...(current.letterHero || {}),
      ...(config.letterHero || {}),
    },
  });
  const merged = {
    slides:
      Array.isArray(config.slides) && config.slides.length > 0
        ? config.slides
        : current.slides || DEFAULT_HERO_SLIDES,
    spotlight: {
      ...current.spotlight,
      ...(config.spotlight || {}),
      cardTheme: "off_days_v1",
      customImage: JSON.stringify({
        ...nextOffDaysHero,
        __nextDrop: nextDropConfig,
        __letterHero: nextLetterHero,
      }),
    },
    tactical: { ...current.tactical, ...(config.tactical || {}) },
    archivedCatalog: {
      ...current.archivedCatalog,
      ...(config.archivedCatalog || {}),
    },
    offDaysHero: nextOffDaysHero,
    nextDrop: nextDropConfig,
    letterHero: nextLetterHero,
  };

  // 1. Optimistic local cache & event trigger for instant preview
  try {
    localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(merged));
    localStorage.setItem(SPOTLIGHT_STORAGE_KEY, JSON.stringify(merged.spotlight));
  } catch (err) {
    console.warn("Could not write to localStorage (quota or disabled):", err.message);
  }

  window.dispatchEvent(new CustomEvent("heroConfigUpdated", { detail: merged }));
  window.dispatchEvent(new CustomEvent("heroSpotlightUpdated", { detail: merged.spotlight }));

  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(HERO_CHANNEL_NAME);
      channel.postMessage({ type: "HERO_CONFIG_UPDATED", config: merged });
      channel.close();
    } catch {}
  }

  // 2. Persist to Backend MongoDB
  try {
    const response = await axios.put(`${API_URL}/hero-config`, merged, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      timeout: 15000,
    });

    if (response.data?.config) {
      const sanitized = sanitizeConfig(response.data.config);
      localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(sanitized));
      return { success: true, config: sanitized };
    }
    return { success: true, config: merged };
  } catch (backendErr) {
    console.error("Backend error saving hero config:", backendErr);
    let errMsg = backendErr.response?.data?.message || backendErr.message;
    if (backendErr.response?.status === 413) {
      errMsg = "Payload too large (413). Server body limit exceeded by large image data URLs.";
    } else if (backendErr.response?.status === 401) {
      errMsg = "Admin session expired or invalid (401). Please log in again to persist changes to the server.";
    }
    // Return partial success if saved locally, with error message
    return {
      success: true,
      savedLocally: true,
      backendError: errMsg,
      config: merged,
    };
  }
};

/**
 * Reset all Hero configurations to pristine defaults both on backend and locally
 */
export const resetHeroMasterConfig = async () => {
  try {
    // 1. Backend reset call
    try {
      await axios.post(
        `${API_URL}/hero-config/reset`,
        {},
        {
          headers: getAuthHeaders(),
          timeout: 10000,
        }
      );
    } catch (backendErr) {
      console.warn("Backend reset failed, resetting local store:", backendErr.message);
    }

    // 2. Clear localStorage
    localStorage.removeItem(MASTER_STORAGE_KEY);
    localStorage.removeItem(SPOTLIGHT_STORAGE_KEY);

    // 3. Dispatch events
    window.dispatchEvent(
      new CustomEvent("heroConfigUpdated", { detail: DEFAULT_MASTER_CONFIG })
    );
    window.dispatchEvent(
      new CustomEvent("heroSpotlightUpdated", {
        detail: DEFAULT_HERO_SPOTLIGHT,
      })
    );

    if (typeof BroadcastChannel !== "undefined") {
      try {
        const channel = new BroadcastChannel(HERO_CHANNEL_NAME);
        channel.postMessage({
          type: "HERO_CONFIG_UPDATED",
          config: DEFAULT_MASTER_CONFIG,
        });
        channel.close();
      } catch {}
    }

    return true;
  } catch (e) {
    console.error("Error resetting hero master config:", e);
    return false;
  }
};

// Legacy exports for backwards compatibility
export const getHeroSpotlightConfig = () => {
  return getHeroMasterConfig().spotlight;
};

export const saveHeroSpotlightConfig = (config) => {
  const master = getHeroMasterConfig();
  return saveHeroMasterConfig({ ...master, spotlight: config });
};

export const resetHeroSpotlightConfig = () => {
  return resetHeroMasterConfig();
};
