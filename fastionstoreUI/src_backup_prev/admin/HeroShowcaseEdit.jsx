import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Eye,
  Image as ImageIcon,
  Layers,
  LayoutPanelLeft,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";
import {
  DEFAULT_ARCHIVED_CATALOG,
  DEFAULT_HERO_SLIDES,
  DEFAULT_OFF_DAYS_HERO,
  DEFAULT_TACTICAL_DROP,
  fetchHeroMasterConfig,
  formatHeroImageUrl,
  getHeroMasterConfig,
  resetHeroMasterConfig,
  saveHeroMasterConfig,
  uploadHeroImageFile,
} from "../services/heroShowcaseService";
import { formatPrice, getPricing, isNewArrival, resolveImage } from "../utils/product";
import { softCase } from "../components/home/useHeroConfig";
import { coverImage, displayName, optimiseImage, productKey, toneFor } from "../components/drop/adapt";
import DayOff from "../components/drop/DayOff";

const MODEL_PRESETS = [
  { name: "Model 1", path: "/models/model1.png" },
  { name: "Model 2", path: "/models/model2.png" },
  { name: "Model 3", path: "/models/model3.png" },
  { name: "Model 4", path: "/models/model4.png" },
  { name: "Squad", path: "/models/squad_5_models.png" },
];

const LOOKBOOK_PRESETS = {
  winter: {
    label: "Winter drops",
    campaignTag: "Curated lookbook",
    sectionTitle: "This season’s",
    sectionSubtitle: "winter drops",
    seeAllLink: "/new-arrivals",
    cards: [
      {
        id: "card-1",
        badgeLeft: "Look 01",
        badgeRight: "09:00 · Fleece",
        title: "Simple casual",
        subtitle: "Monochrome heavyweight fleece for effortless layering.",
        buttonText: "Shop this look",
        image:
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85",
        link: "/collections/oversized-tees",
      },
      {
        id: "card-2",
        badgeLeft: "Look 02",
        badgeRight: "13:30 · Relaxed",
        title: "Weekend hangout",
        subtitle: "Relaxed, breathable silhouettes for all-day movement.",
        buttonText: "Shop this look",
        image:
          "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=85",
        link: "/new-arrivals",
      },
      {
        id: "card-3",
        badgeLeft: "Look 03",
        badgeRight: "18:00 · Hoodies",
        title: "Cozy anywhere",
        subtitle: "Wide-leg structure meets streetwear comfort.",
        buttonText: "Shop this look",
        image:
          "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=85",
        link: "/collections/hoodies",
      },
    ],
  },
  summer: {
    label: "Summer essentials",
    campaignTag: "Summer edit",
    sectionTitle: "Summer",
    sectionSubtitle: "essentials",
    seeAllLink: "/collections/oversized-tees",
    cards: [
      {
        id: "card-s1",
        badgeLeft: "Look 01",
        badgeRight: "280 GSM",
        title: "Heavyweight tees",
        subtitle: "280 GSM combed cotton in a relaxed drop-shoulder cut.",
        buttonText: "Shop tees",
        image:
          "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85",
        link: "/collections/oversized-tees",
      },
      {
        id: "card-s2",
        badgeLeft: "Look 02",
        badgeRight: "French terry",
        title: "Relaxed shorts",
        subtitle: "French-terry raw-edge sweatshorts with drawstring.",
        buttonText: "Shop shorts",
        image:
          "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=1000&q=85",
        link: "/collections/cargos",
      },
      {
        id: "card-s3",
        badgeLeft: "Look 03",
        badgeRight: "Daily carry",
        title: "Minimal extras",
        subtitle: "Crossbody bags and stainless streetwear jewellery.",
        buttonText: "Shop extras",
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
        link: "/new-arrivals",
      },
    ],
  },
};

const MOODS_VISIBLE = 5;
const DAYOFF_VISIBLE = 5;
const COUNT_WORDS = ["zero", "one", "two", "three", "four", "five", "six"];

const inputCls =
  "w-full rounded-[16px] bg-canvas px-4 py-2.5 text-sm font-medium text-ink ring-1 ring-black/5 placeholder:text-muted/70 focus:bg-white focus:outline-none focus:ring-ink";

const Field = ({ label, hint, count, max, className = "", children }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
      {label}
      {typeof count === "number" && (
        <span
          className={`text-[11px] font-semibold tabular-nums ${max && count > max ? "text-brand" : "text-muted"}`}
        >
          {count}
          {max ? ` / ${max}` : ""}
        </span>
      )}
    </span>
    {children}
    {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
  </label>
);

const Panel = ({ title, description, actions, children, className = "" }) => (
  <section className={`rounded-[26px] bg-white p-5 ring-1 ring-black/5 sm:p-6 ${className}`}>
    {(title || actions) && (
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          {title && <h3 className="text-xl font-bold tracking-tight">{title}</h3>}
          {description && <p className="mt-0.5 text-xs text-muted sm:text-sm">{description}</p>}
        </div>
        {actions}
      </div>
    )}
    {children}
  </section>
);

/** Compresses an image locally when cloud upload fails. */
const compressLocally = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1200;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/webp", 0.85));
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });

/** Upload to cloud or paste URL with quick picks. */
const ImageField = ({
  label = "Image",
  value = "",
  onChange,
  presets,
  products,
  fit = "cover",
}) => {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const { addToast } = useToast();

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast("Image must be under 10MB.", "warning");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadHeroImageFile(file);
      if (url) {
        onChange(url);
        addToast("Image uploaded — publish to make it live.", "success");
      }
    } catch (err) {
      addToast(
        err.response?.status === 401
          ? "Session expired — log in again to upload to the cloud. Attached locally for now."
          : "Cloud upload failed — attached a compressed copy instead.",
        "warning",
      );
      onChange(await compressLocally(file));
    } finally {
      setUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      <div className="flex gap-3">
        <span className="grid h-28 w-24 shrink-0 place-items-center overflow-hidden rounded-[16px] bg-line">
          {value ? (
            <img
              src={formatHeroImageUrl(value)}
              alt=""
              className={`size-full ${fit === "cover" ? "object-cover" : "object-contain object-bottom"}`}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/models/model1.png";
              }}
            />
          ) : (
            <ImageIcon size={20} className="text-muted" />
          )}
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="relative">
            <input
              type="text"
              value={value?.startsWith("data:") ? "" : value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                value?.startsWith("data:")
                  ? "Uploaded file (local copy)"
                  : "Paste image URL or /models/…"
              }
              className={`${inputCls} pr-10`}
            />
            {value && (
              <button
                type="button"
                aria-label="Clear image"
                onClick={() => onChange("")}
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <input
            type="file"
            ref={fileRef}
            onChange={handleUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? "Uploading…" : "Upload file"}
          </button>
        </div>
      </div>

      {(presets?.length > 0 || products?.length > 0) && (
        <div className="hide-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="shrink-0 pr-1 text-xs font-medium text-muted">Quick pick</span>
          {(presets || []).map((p) => (
            <button
              key={p.path}
              type="button"
              title={p.name}
              onClick={() => onChange(p.path)}
              className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-canvas transition ${
                value === p.path ? "border-ink" : "border-transparent hover:border-ink/30"
              }`}
            >
              <img src={p.path} alt="" className="size-full object-contain" />
            </button>
          ))}
          {(products || []).slice(0, 8).map((p) => {
            const img = p.variants?.[0]?.images?.[0] || p.image;
            if (!img) return null;
            return (
              <button
                key={p._id}
                type="button"
                title={p.name}
                onClick={() => onChange(img)}
                className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-canvas transition ${
                  value === img ? "border-ink" : "border-transparent hover:border-ink/30"
                }`}
              >
                <img
                  src={resolveImage(img)}
                  alt=""
                  className="size-full object-cover object-top"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const LivePreview = ({ children, note }) => (
  <div className="overflow-hidden rounded-[26px] bg-canvas ring-1 ring-black/5">
    <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-3">
      <span className="flex items-center gap-2 text-xs font-semibold">
        <Eye size={14} className="text-brand" /> Storefront preview
      </span>
      {note && <span className="truncate text-xs text-muted">{note}</span>}
    </div>
    <div className="relative overflow-hidden py-6">{children}</div>
  </div>
);

/** Interactive preview of the storefront "One drop, N moods" section. */
const MoodsPreview = ({ slides = [], activeIndex, onSelect }) => {
  const moods = slides.filter((s) => s?.image).slice(0, MOODS_VISIBLE);
  if (!moods.length) {
    return (
      <p className="px-6 py-10 text-center text-sm text-muted">
        Add an image to at least one mood slide to preview it here.
      </p>
    );
  }
  const active = Math.min(activeIndex, moods.length - 1);
  const mood = moods[active];
  const word = (s) => softCase(s.tag || s.badge || "Mood").split(/\s+/)[0];

  return (
    <div className="relative mx-auto max-w-6xl px-6 py-6 font-outfit">
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center text-[14vw] font-black uppercase leading-none tracking-[-0.05em] text-ink/[0.045]"
      >
        {word(mood)}
      </p>

      <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto_1fr]">
        <div className="text-center md:text-left">
          <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted">Style it up</p>
          <h2 className="text-3xl font-semibold leading-[0.95] tracking-tight md:text-5xl">
            One drop,
            <br />
            {COUNT_WORDS[moods.length] || moods.length} moods
          </h2>
          <p className="mx-auto mt-3 hidden max-w-[240px] text-xs leading-relaxed text-muted md:mx-0 md:block">
            Click a mood on the right to preview how shoppers scroll through them.
          </p>
        </div>

        <div className="relative mx-auto aspect-[3/4] w-52 sm:w-60">
          {moods.map((m, i) => {
            const offset = i - active;
            return (
              <div
                key={m.id || i}
                className="absolute inset-0 overflow-hidden rounded-[22px] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.4)] transition-all duration-500"
                style={{
                  backgroundColor: toneFor(i + 2).backdrop,
                  opacity: offset === 0 ? 1 : 0,
                  transform: `translateY(${offset * 24}px) rotate(${offset === 0 ? -2 : offset * 6}deg) scale(${
                    offset === 0 ? 1 : 0.92
                  })`,
                  zIndex: 5 - Math.abs(offset),
                }}
              >
                <img
                  src={optimiseImage(formatHeroImageUrl(m.image), 700)}
                  alt=""
                  className="size-full object-cover"
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-4 md:items-start">
          <ol className="flex flex-wrap justify-center gap-2 md:flex-col md:gap-2">
            {moods.map((m, i) => (
              <li key={m.id || i}>
                <button
                  type="button"
                  onClick={() => onSelect(i)}
                  className={`flex items-center gap-3 rounded-full px-3 py-1 text-sm transition md:px-0 md:py-0 md:text-xl ${
                    i === active
                      ? "bg-ink font-semibold text-white md:bg-transparent md:text-ink"
                      : "text-ink/35 hover:text-ink/70"
                  }`}
                >
                  <span className="hidden text-xs tabular-nums md:inline">0{i + 1}</span>
                  {word(m)}
                </button>
              </li>
            ))}
          </ol>
          <div className="text-center md:text-left">
            <p className="text-base font-semibold leading-tight">{softCase(mood.title)}</p>
            {mood.specDetail && (
              <p className="mt-1 line-clamp-2 max-w-[260px] text-xs text-muted">{mood.specDetail}</p>
            )}
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white">
              {softCase(mood.primaryCta || "Shop the look")} <ArrowUpRight size={13} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Compact preview of the storefront "Made for Off days" hero section. */
const OffDaysHeroPreview = ({ products = [], config }) => {
  const hero = { ...DEFAULT_OFF_DAYS_HERO, ...(config || {}) };
  const ids = Array.isArray(hero.fanProductIds) ? hero.fanProductIds.filter(Boolean) : [];
  const fan =
    ids.length > 0
      ? ids
          .map((id) => products.find((p) => productKey(p) === String(id)))
          .filter(Boolean)
          .slice(0, 6)
      : products.slice(0, 6);
  const resolvedFan = fan.length > 0 ? fan : products.slice(0, 6);
  const maxDiscount = Math.max(0, ...products.map((p) => getPricing(p).discount));
  const newCount = products.filter(isNewArrival).length;
  const ticker = (hero.tickerItems || []).map((t) => String(t).trim()).filter(Boolean);

  return (
    <div className="relative flex flex-col items-center px-6 pb-12 pt-4 text-center font-outfit">
      <p className="text-2xl font-light tracking-tight sm:text-3xl">
        {hero.leadText || DEFAULT_OFF_DAYS_HERO.leadText}
      </p>
      <h2 className="text-5xl font-bold uppercase leading-[0.9] tracking-[-0.03em] sm:text-7xl">
        {hero.headline || DEFAULT_OFF_DAYS_HERO.headline}
      </h2>

      {resolvedFan.length > 0 && (
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-2 sm:flex-nowrap">
          {hero.showDiscountSticker !== false && maxDiscount > 0 && (
            <span className="-rotate-6 rounded-full bg-sky px-3 py-1 text-[10px] font-semibold text-white shadow-sm">
              Up to {maxDiscount}% off
            </span>
          )}
          <div className="flex items-center justify-center -space-x-3 sm:-space-x-4">
            {resolvedFan.map((p, i) => {
              const c = i - (resolvedFan.length - 1) / 2;
              return (
                <div
                  key={productKey(p)}
                  className="aspect-[3/4] w-20 overflow-hidden rounded-[14px] bg-line shadow-lg ring-1 ring-black/5 sm:w-24"
                  style={{ transform: `translateY(${c * c * 3}px) rotate(${c * 4}deg)` }}
                >
                  <img src={coverImage(p, 300)} alt={displayName(p)} className="size-full object-cover" />
                </div>
              );
            })}
          </div>
          {hero.showNewArrivalsSticker !== false && newCount > 0 && (
            <span className="rotate-6 rounded-full bg-marigold px-3 py-1 text-[10px] font-semibold text-white shadow-sm">
              {newCount} new arrivals
            </span>
          )}
        </div>
      )}

      {hero.description && (
        <p className="mt-6 max-w-xs text-xs leading-snug text-ink/70 sm:text-sm">{hero.description}</p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <span className="rounded-full bg-ink px-5 py-2 text-xs font-medium text-white">
          {hero.primaryCta || DEFAULT_OFF_DAYS_HERO.primaryCta}
        </span>
        {hero.secondaryCta && (
          <span className="rounded-full bg-white px-5 py-2 text-xs font-medium ring-1 ring-black/5">
            {hero.secondaryCta}
          </span>
        )}
      </div>
      {ticker.length > 0 && (
        <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-ink/10 pt-3 text-[10px] uppercase tracking-[0.18em] text-ink/55">
          {ticker.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-2">
              {item}
              <span className="size-1 rounded-full bg-brand" />
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

const TABS = [
  { id: "hero", label: "Hero (Off days)", icon: Sparkles },
  { id: "slides", label: "Moods (Slides)", icon: LayoutPanelLeft },
  { id: "lookbook", label: "A day off (Lookbook)", icon: Layers },
  { id: "side", label: "Legacy side card", icon: ImageIcon },
];

const moveItem = (list, from, to) => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

const HeroShowcaseEdit = () => {
  const { products } = useProducts();
  const { addToast } = useToast();

  const [activeTab, setActiveTabState] = useState(() => {
    const saved = sessionStorage.getItem("heroStudioTab");
    return TABS.some((t) => t.id === saved) ? saved : "hero";
  });
  const setActiveTab = (id) => {
    sessionStorage.setItem("heroStudioTab", id);
    setActiveTabState(id);
  };

  const [masterConfig, setMasterConfig] = useState(getHeroMasterConfig);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(getHeroMasterConfig()));
  const [saving, setSaving] = useState(false);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    let alive = true;
    fetchHeroMasterConfig().then((cfg) => {
      if (alive && cfg) {
        setMasterConfig(cfg);
        setSavedJson(JSON.stringify(cfg));
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const dirty = JSON.stringify(masterConfig) !== savedJson;

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const slides = masterConfig.slides || DEFAULT_HERO_SLIDES;
  const activeSlide = slides[selectedSlideIndex] || slides[0] || {};
  const offDaysHero = masterConfig.offDaysHero || DEFAULT_OFF_DAYS_HERO;
  const tactical = masterConfig.tactical || DEFAULT_TACTICAL_DROP;
  const catalog = masterConfig.archivedCatalog || DEFAULT_ARCHIVED_CATALOG;
  const lookbookCards = catalog.cards || [];

  const handleOffDaysChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      offDaysHero: { ...(prev.offDaysHero || DEFAULT_OFF_DAYS_HERO), [field]: val },
    }));

  const fanIds = useMemo(
    () => (Array.isArray(offDaysHero.fanProductIds) ? offDaysHero.fanProductIds : []),
    [offDaysHero.fanProductIds],
  );
  const selectedFanProducts = useMemo(
    () =>
      fanIds
        .map((id) => (products || []).find((p) => productKey(p) === String(id)))
        .filter(Boolean),
    [fanIds, products],
  );

  const toggleHeroFanProduct = (product) => {
    const id = productKey(product);
    if (fanIds.includes(id)) {
      handleOffDaysChange(
        "fanProductIds",
        fanIds.filter((x) => x !== id),
      );
      return;
    }
    if (fanIds.length >= 6) {
      addToast("You can select up to 6 cards for the hero fan.", "warning");
      return;
    }
    handleOffDaysChange("fanProductIds", [...fanIds, id]);
  };

  const tickerItems = Array.isArray(offDaysHero.tickerItems)
    ? offDaysHero.tickerItems
    : DEFAULT_OFF_DAYS_HERO.tickerItems;

  const handleTickerChange = (index, val) =>
    handleOffDaysChange(
      "tickerItems",
      tickerItems.map((item, i) => (i === index ? val : item)),
    );

  const handleAddTicker = () => handleOffDaysChange("tickerItems", [...tickerItems, "New promise"]);

  const handleRemoveTicker = (index) => {
    if (tickerItems.length <= 1) return addToast("Keep at least one ticker item.", "warning");
    handleOffDaysChange(
      "tickerItems",
      tickerItems.filter((_, i) => i !== index),
    );
  };

  const setSlides = (next) => setMasterConfig((prev) => ({ ...prev, slides: next }));

  const handleSlideChange = (field, val) =>
    setMasterConfig((prev) => {
      const list = [...(prev.slides || DEFAULT_HERO_SLIDES)];
      if (list[selectedSlideIndex]) {
        list[selectedSlideIndex] = { ...list[selectedSlideIndex], [field]: val };
      }
      return { ...prev, slides: list };
    });

  const handleAddSlide = () => {
    const n = String(slides.length + 1).padStart(2, "0");
    setSlides([
      ...slides,
      {
        id: `slide-${Date.now()}`,
        number: n,
        badge: `Drop ${n}`,
        tag: "Oversized fit",
        title: "New heavyweight drop.",
        specDetail: "280 GSM combed cotton with a relaxed drop-shoulder cut.",
        primaryCta: "Shop the drop",
        primaryLink: "/new-arrivals",
        image: MODEL_PRESETS[slides.length % 4].path,
      },
    ]);
    setSelectedSlideIndex(slides.length);
  };

  const handleRemoveSlide = () => {
    if (slides.length <= 1) return addToast("Moods needs at least one slide.", "warning");
    setSlides(slides.filter((_, i) => i !== selectedSlideIndex));
    setSelectedSlideIndex((i) => Math.max(0, Math.min(i, slides.length - 2)));
  };

  const handleMoveSlide = (dir) => {
    const to = selectedSlideIndex + dir;
    if (to < 0 || to >= slides.length) return;
    setSlides(moveItem(slides, selectedSlideIndex, to));
    setSelectedSlideIndex(to);
  };

  const handleTacticalChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      tactical: { ...(prev.tactical || DEFAULT_TACTICAL_DROP), [field]: val },
    }));

  const pickableProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return (products || [])
      .filter((p) => !q || [p.name, ...(p.collection || [])].join(" ").toLowerCase().includes(q))
      .slice(0, 12);
  }, [products, productSearch]);

  const handleUseProduct = (product) => {
    const v = product.variants?.[0] || {};
    const sale = v.isSale && Number(v.salePrice) > 0;
    setMasterConfig((prev) => ({
      ...prev,
      tactical: {
        ...(prev.tactical || DEFAULT_TACTICAL_DROP),
        title: product.name,
        price: String(sale ? v.salePrice : v.price || ""),
        originalPrice: sale ? String(v.price) : "",
        image: v.images?.[0] || product.image || "",
        link: `/products/${product._id}`,
      },
    }));
    addToast(`Side card now features “${product.name}”`, "info");
  };

  const handleLookbookMetaChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      archivedCatalog: { ...(prev.archivedCatalog || DEFAULT_ARCHIVED_CATALOG), [field]: val },
    }));

  const setCards = (cards) => handleLookbookMetaChange("cards", cards);

  const handleCardChange = (index, field, val) =>
    setCards(lookbookCards.map((c, i) => (i === index ? { ...c, [field]: val } : c)));

  const handleAddCard = () =>
    setCards([
      ...lookbookCards,
      {
        id: `card-${Date.now()}`,
        badgeLeft: `Look ${String(lookbookCards.length + 1).padStart(2, "0")}`,
        badgeRight: "",
        title: "New look",
        subtitle: "",
        buttonText: "Shop this look",
        image: "",
        link: "/new-arrivals",
      },
    ]);

  const handleRemoveCard = (index) => {
    if (lookbookCards.length <= 1)
      return addToast("The lookbook needs at least one card.", "warning");
    setCards(lookbookCards.filter((_, i) => i !== index));
  };

  const handleApplyPreset = (key) => {
    const { label, ...preset } = LOOKBOOK_PRESETS[key];
    setMasterConfig((prev) => ({
      ...prev,
      archivedCatalog: { ...prev.archivedCatalog, ...preset },
    }));
    addToast(`Loaded the “${label}” preset — publish to make it live.`, "info");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await saveHeroMasterConfig(masterConfig);
      const cfg = result?.config || getHeroMasterConfig();
      setMasterConfig(cfg);
      setSavedJson(JSON.stringify(cfg));
      if (result?.backendError) {
        addToast(
          `Saved on this device, but the server sync failed: ${result.backendError}`,
          "warning",
        );
      } else {
        addToast("Published — the homepage is updated.", "success");
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Couldn’t publish. Check your connection.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    const saved = JSON.parse(savedJson);
    setMasterConfig(saved);
    setSelectedSlideIndex((i) => Math.min(i, (saved.slides || []).length - 1));
  };

  const handleReset = async () => {
    if (
      !window.confirm("Reset Moods slides, Day Off lookbook and legacy side card to defaults?")
    )
      return;
    setSaving(true);
    await resetHeroMasterConfig();
    const cfg = getHeroMasterConfig();
    setMasterConfig(cfg);
    setSavedJson(JSON.stringify(cfg));
    setSelectedSlideIndex(0);
    setSaving(false);
    addToast("Homepage content reset to defaults.", "info");
  };

  return (
    <div className="w-full space-y-4 pb-28 font-outfit">
      {/* Tabs + defaults */}
      <div className="flex flex-col gap-3 rounded-[26px] bg-white p-2.5 ring-1 ring-black/5 sm:flex-row sm:items-center sm:justify-between">
        <div className="hide-scrollbar flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === id ? "bg-ink text-white" : "text-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold text-muted transition hover:bg-line hover:text-ink sm:self-auto"
          title="Reset to default content"
        >
          <RotateCcw size={13} />
          Defaults
        </button>
      </div>

      {/* ---------------- Hero (Made for Off days) ---------------- */}
      {activeTab === "hero" && (
        <>
          <LivePreview
            note={
              fanIds.length > 0
                ? `${fanIds.length} custom fan ${fanIds.length === 1 ? "card" : "cards"} selected`
                : "Auto-showing latest 6 products in the fan"
            }
          >
            <OffDaysHeroPreview products={products} config={offDaysHero} />
          </LivePreview>

          <div className="grid items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
            <div className="space-y-4">
              <Panel
                title="Headline & buttons"
                description="Top editorial hero shown when shoppers land on the homepage."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Lead-in line" hint="Animated light text above headline">
                    <input
                      className={inputCls}
                      value={offDaysHero.leadText ?? ""}
                      onChange={(e) => handleOffDaysChange("leadText", e.target.value)}
                      placeholder="Made for"
                    />
                  </Field>
                  <Field label="Main headline" hint="Large bold uppercase title">
                    <input
                      className={inputCls}
                      value={offDaysHero.headline ?? ""}
                      onChange={(e) => handleOffDaysChange("headline", e.target.value)}
                      placeholder="Off days"
                    />
                  </Field>
                  <Field label="Subtitle" className="sm:col-span-2">
                    <textarea
                      rows={2}
                      className={`${inputCls} resize-none`}
                      value={offDaysHero.description ?? ""}
                      onChange={(e) => handleOffDaysChange("description", e.target.value)}
                      placeholder="No seasons. New pieces every Friday, in small runs, until they're gone."
                    />
                  </Field>
                  <Field label="Primary button text">
                    <input
                      className={inputCls}
                      value={offDaysHero.primaryCta ?? ""}
                      onChange={(e) => handleOffDaysChange("primaryCta", e.target.value)}
                      placeholder="Explore the drop"
                    />
                  </Field>
                  <Field label="Primary button link" hint="Use #catalog to scroll down">
                    <input
                      className={inputCls}
                      value={offDaysHero.primaryLink ?? ""}
                      onChange={(e) => handleOffDaysChange("primaryLink", e.target.value)}
                      placeholder="#catalog"
                    />
                  </Field>
                  <Field label="Secondary button text" hint="Leave blank to hide">
                    <input
                      className={inputCls}
                      value={offDaysHero.secondaryCta ?? ""}
                      onChange={(e) => handleOffDaysChange("secondaryCta", e.target.value)}
                      placeholder="New in"
                    />
                  </Field>
                  <Field label="Secondary button link">
                    <input
                      className={inputCls}
                      value={offDaysHero.secondaryLink ?? ""}
                      onChange={(e) => handleOffDaysChange("secondaryLink", e.target.value)}
                      placeholder="/new-arrivals"
                    />
                  </Field>
                </div>

                <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-4 text-xs">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={offDaysHero.showDiscountSticker !== false}
                      onChange={(e) =>
                        handleOffDaysChange("showDiscountSticker", e.target.checked)
                      }
                      className="size-3.5 cursor-pointer accent-brand"
                    />
                    <span className="font-semibold">Show “Up to X% off” sticker</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={offDaysHero.showNewArrivalsSticker !== false}
                      onChange={(e) =>
                        handleOffDaysChange("showNewArrivalsSticker", e.target.checked)
                      }
                      className="size-3.5 cursor-pointer accent-brand"
                    />
                    <span className="font-semibold">Show “New arrivals” sticker</span>
                  </label>
                </div>
              </Panel>

              <Panel
                title="Bottom promise ticker"
                description="Scrolling strip at the bottom of the hero."
                actions={
                  <button
                    type="button"
                    onClick={handleAddTicker}
                    className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold transition hover:bg-ink hover:text-white"
                  >
                    <Plus size={13} /> Add item
                  </button>
                }
              >
                <div className="space-y-2">
                  {tickerItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        className={inputCls}
                        value={item}
                        onChange={(e) => handleTickerChange(i, e.target.value)}
                        placeholder="e.g. Free shipping over ₹999"
                      />
                      <button
                        type="button"
                        aria-label="Remove ticker item"
                        onClick={() => handleRemoveTicker(i)}
                        className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-blush hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>

            <Panel
              title="Fan cards (up to 6)"
              description={
                selectedFanProducts.length > 0
                  ? `${selectedFanProducts.length} pinned products — reorder or clear to return to auto.`
                  : "Currently automatic (first 6 products). Tap products below to hand-pick."
              }
              actions={
                selectedFanProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOffDaysChange("fanProductIds", [])}
                    className="rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold text-muted transition hover:bg-ink hover:text-white"
                  >
                    Reset to auto
                  </button>
                )
              }
            >
              {selectedFanProducts.length > 0 && (
                <div className="mb-4 space-y-1.5 rounded-[18px] bg-canvas p-2.5">
                  {selectedFanProducts.map((p, i) => (
                    <div
                      key={productKey(p)}
                      className="flex items-center gap-2.5 rounded-[14px] bg-white p-2 ring-1 ring-black/5"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                      <img
                        src={coverImage(p, 160)}
                        alt=""
                        className="h-10 w-8 shrink-0 rounded-lg bg-line object-cover"
                      />
                      <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                        {displayName(p)}
                      </span>
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={i === 0}
                        onClick={() =>
                          handleOffDaysChange("fanProductIds", moveItem(fanIds, i, i - 1))
                        }
                        className="grid size-7 place-items-center rounded-full bg-canvas disabled:opacity-30"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={i === selectedFanProducts.length - 1}
                        onClick={() =>
                          handleOffDaysChange("fanProductIds", moveItem(fanIds, i, i + 1))
                        }
                        className="grid size-7 place-items-center rounded-full bg-canvas disabled:opacity-30"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove from fan"
                        onClick={() => toggleHeroFanProduct(p)}
                        className="grid size-7 place-items-center rounded-full text-muted hover:bg-blush hover:text-red-600"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className="relative mb-3 block">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products to pin…"
                  className="w-full rounded-full bg-canvas py-2.5 pl-11 pr-4 text-xs font-semibold ring-1 ring-black/5 placeholder:font-normal placeholder:text-muted focus:bg-white focus:outline-none focus:ring-ink"
                />
              </label>

              <div className="max-h-[360px] space-y-1 overflow-y-auto">
                {pickableProducts.length === 0 && (
                  <p className="rounded-2xl bg-canvas px-4 py-6 text-center text-sm text-muted">
                    No products found.
                  </p>
                )}
                {pickableProducts.map((p) => {
                  const id = productKey(p);
                  const selected = fanIds.includes(id);
                  const { final } = getPricing(p);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleHeroFanProduct(p)}
                      className={`flex w-full items-center gap-3 rounded-[16px] p-2 text-left transition ${
                        selected ? "bg-ink text-white" : "hover:bg-canvas"
                      }`}
                    >
                      <span className="h-12 w-10 shrink-0 overflow-hidden rounded-[10px] bg-line">
                        <img
                          src={coverImage(p, 160)}
                          alt=""
                          className="size-full object-cover object-top"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">
                          {displayName(p)}
                        </span>
                        <span
                          className={`text-[11px] tabular-nums ${
                            selected ? "text-white/60" : "text-muted"
                          }`}
                        >
                          {formatPrice(final)}
                        </span>
                      </span>
                      {selected && <Check size={15} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- Moods (Slides) ---------------- */}
      {activeTab === "slides" && (
        <>
          <LivePreview
            note={`Homepage “One drop, ${COUNT_WORDS[Math.min(slides.length, MOODS_VISIBLE)] || slides.length} moods” shows up to ${MOODS_VISIBLE} slides`}
          >
            <MoodsPreview
              slides={slides}
              activeIndex={selectedSlideIndex}
              onSelect={setSelectedSlideIndex}
            />
          </LivePreview>

          <div className="grid items-start gap-4 lg:grid-cols-[270px_1fr]">
            <Panel title="Moods" description={`First ${MOODS_VISIBLE} show on homepage.`}>
              <div className="space-y-1.5">
                {slides.map((s, i) => {
                  const hidden = i >= MOODS_VISIBLE;
                  return (
                    <button
                      key={s.id || i}
                      type="button"
                      onClick={() => setSelectedSlideIndex(i)}
                      className={`flex w-full items-center gap-3 rounded-[18px] p-2 text-left transition ${
                        i === selectedSlideIndex ? "bg-ink text-white" : "hover:bg-canvas"
                      } ${hidden ? "opacity-55" : ""}`}
                    >
                      <span className="grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-line">
                        <img
                          src={formatHeroImageUrl(s.image) || "/models/model1.png"}
                          alt=""
                          className="size-full object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[11px] font-medium ${i === selectedSlideIndex ? "text-white/60" : "text-muted"}`}
                        >
                          0{i + 1} · {(s.tag || s.badge || "Mood").split(/\s+/)[0]}
                          {hidden ? " (hidden)" : ""}
                        </span>
                        <span className="line-clamp-2 text-xs font-semibold leading-tight">
                          {s.title || "Untitled"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleAddSlide}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-ink/25 py-2.5 text-xs font-semibold transition hover:border-ink hover:bg-canvas"
              >
                <Plus size={14} /> Add mood
              </button>
            </Panel>

            <Panel
              title={`Edit mood 0${selectedSlideIndex + 1}`}
              description="First word of Tag becomes the giant watermark & numbered label on the storefront."
              actions={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move slide earlier"
                    onClick={() => handleMoveSlide(-1)}
                    disabled={selectedSlideIndex === 0}
                    className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move slide later"
                    onClick={() => handleMoveSlide(1)}
                    disabled={selectedSlideIndex === slides.length - 1}
                    className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                  >
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveSlide}
                    className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-red-600 transition hover:bg-blush"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tag (Mood label)" hint="First word appears in the mood list & backdrop">
                  <input
                    className={inputCls}
                    value={activeSlide.tag || ""}
                    onChange={(e) => handleSlideChange("tag", e.target.value)}
                    placeholder="e.g. Oversized fit"
                  />
                </Field>
                <Field label="Badge (Fallback)" hint="Used if Tag is empty">
                  <input
                    className={inputCls}
                    value={activeSlide.badge || ""}
                    onChange={(e) => handleSlideChange("badge", e.target.value)}
                    placeholder="e.g. Drop 04"
                  />
                </Field>
                <Field
                  label="Headline"
                  count={(activeSlide.title || "").length}
                  max={40}
                  className="sm:col-span-2"
                >
                  <input
                    className={inputCls}
                    value={activeSlide.title || ""}
                    onChange={(e) => handleSlideChange("title", e.target.value)}
                    placeholder="Heavyweight boxy streetwear."
                  />
                </Field>
                <Field
                  label="Description"
                  count={(activeSlide.specDetail || "").length}
                  max={120}
                  hint="Shows up to 3 lines under the headline."
                  className="sm:col-span-2"
                >
                  <textarea
                    rows={2}
                    className={`${inputCls} resize-none`}
                    value={activeSlide.specDetail || ""}
                    onChange={(e) => handleSlideChange("specDetail", e.target.value)}
                  />
                </Field>
                <Field label="Button text">
                  <input
                    className={inputCls}
                    value={activeSlide.primaryCta || ""}
                    onChange={(e) => handleSlideChange("primaryCta", e.target.value)}
                    placeholder="Shop the look"
                  />
                </Field>
                <Field label="Button link">
                  <input
                    className={inputCls}
                    value={activeSlide.primaryLink || ""}
                    onChange={(e) => handleSlideChange("primaryLink", e.target.value)}
                    placeholder="/new-arrivals"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <ImageField
                    label="Mood portrait image"
                    fit="cover"
                    value={activeSlide.image}
                    onChange={(v) => handleSlideChange("image", v)}
                    presets={MODEL_PRESETS}
                    products={products}
                  />
                </div>
              </div>
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- A day off (Lookbook) ---------------- */}
      {activeTab === "lookbook" && (
        <>
          <LivePreview note={`“A day off” shows up to ${DAYOFF_VISIBLE} hour-by-hour cards`}>
            <div inert className="pointer-events-none select-none">
              <DayOff catalog={catalog} />
            </div>
          </LivePreview>

          <Panel
            title="Section intro"
            description="Shown beside the “A day off” heading on the homepage."
            actions={
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(LOOKBOOK_PRESETS).map(([key, p]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleApplyPreset(key)}
                    className="rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold transition hover:bg-ink hover:text-white"
                  >
                    Load “{p.label}”
                  </button>
                ))}
              </div>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Season prefix">
                <input
                  className={inputCls}
                  value={catalog.sectionTitle || ""}
                  onChange={(e) => handleLookbookMetaChange("sectionTitle", e.target.value)}
                  placeholder="This season’s"
                />
              </Field>
              <Field label="Season name">
                <input
                  className={inputCls}
                  value={catalog.sectionSubtitle || ""}
                  onChange={(e) => handleLookbookMetaChange("sectionSubtitle", e.target.value)}
                  placeholder="winter drops"
                />
              </Field>
              <Field label="Link text">
                <input
                  className={inputCls}
                  value={catalog.seeAllText || ""}
                  onChange={(e) => handleLookbookMetaChange("seeAllText", e.target.value)}
                  placeholder="See everything"
                />
              </Field>
              <Field label="Link URL">
                <input
                  className={inputCls}
                  value={catalog.seeAllLink || ""}
                  onChange={(e) => handleLookbookMetaChange("seeAllLink", e.target.value)}
                  placeholder="/new-arrivals"
                />
              </Field>
            </div>
          </Panel>

          <div className="grid gap-4 xl:grid-cols-2">
            {lookbookCards.map((card, i) => {
              const hidden = i >= DAYOFF_VISIBLE;
              const times = ["09:00", "13:30", "18:00", "21:30", "23:45"];
              return (
                <Panel
                  key={card.id || i}
                  className={hidden ? "opacity-65" : ""}
                  title={times[i] ? `${times[i]} · Card ${i + 1}` : `Card ${i + 1}`}
                  description={
                    hidden
                      ? `Hidden — only the first ${DAYOFF_VISIBLE} show on the homepage`
                      : "Visible in “A day off” on the homepage"
                  }
                  actions={
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Move card up"
                        onClick={() => setCards(moveItem(lookbookCards, i, i - 1))}
                        disabled={i === 0}
                        className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move card down"
                        onClick={() => setCards(moveItem(lookbookCards, i, i + 1))}
                        disabled={i === lookbookCards.length - 1}
                        className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove card"
                        onClick={() => handleRemoveCard(i)}
                        className="grid size-9 place-items-center rounded-full text-red-600 transition hover:bg-blush"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Title" className="sm:col-span-2">
                      <input
                        className={inputCls}
                        value={card.title || ""}
                        onChange={(e) => handleCardChange(i, "title", e.target.value)}
                      />
                    </Field>
                    <Field label="Caption" className="sm:col-span-2">
                      <input
                        className={inputCls}
                        value={card.subtitle || ""}
                        onChange={(e) => handleCardChange(i, "subtitle", e.target.value)}
                      />
                    </Field>
                    <Field label="Corner pill" hint="Bottom-left badge on photo">
                      <input
                        className={inputCls}
                        value={card.badgeRight || ""}
                        onChange={(e) => handleCardChange(i, "badgeRight", e.target.value)}
                        placeholder="e.g. 280 GSM fleece"
                      />
                    </Field>
                    <Field label="Hotspot label" hint="Appears on dot hover">
                      <input
                        className={inputCls}
                        value={card.buttonText || ""}
                        onChange={(e) => handleCardChange(i, "buttonText", e.target.value)}
                        placeholder="Shop this look"
                      />
                    </Field>
                    <Field label="Link" className="sm:col-span-2">
                      <input
                        className={inputCls}
                        value={card.link || ""}
                        onChange={(e) => handleCardChange(i, "link", e.target.value)}
                        placeholder="/new-arrivals"
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <ImageField
                        label="Photo"
                        fit="cover"
                        value={card.image}
                        onChange={(v) => handleCardChange(i, "image", v)}
                        products={products}
                      />
                    </div>
                  </div>
                </Panel>
              );
            })}
            <button
              type="button"
              onClick={handleAddCard}
              className="flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-[26px] border-2 border-dashed border-ink/15 text-xs font-semibold text-muted transition hover:border-ink hover:text-ink"
            >
              <span className="grid size-12 place-items-center rounded-full bg-white ring-1 ring-black/5">
                <Plus size={18} />
              </span>
              Add a card
            </button>
          </div>
        </>
      )}

      {/* ---------------- Legacy side card ---------------- */}
      {activeTab === "side" && (
        <>
          <div className="rounded-[22px] bg-butter px-5 py-3.5 text-xs leading-relaxed ring-1 ring-black/5 sm:text-sm">
            <b>Note:</b> This side card was part of the previous hero layout and is stored for
            compatibility, while the current homepage uses <b>Moods</b> and <b>A day off</b>.
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-[1fr_340px]">
            <Panel title="Legacy side card" description="Saved in the hero configuration.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tag">
                  <input
                    className={inputCls}
                    value={tactical.tag || ""}
                    onChange={(e) => handleTacticalChange("tag", e.target.value)}
                    placeholder="Trending cargo"
                  />
                </Field>
                <Field label="Subtitle">
                  <input
                    className={inputCls}
                    value={tactical.subtitle || ""}
                    onChange={(e) => handleTacticalChange("subtitle", e.target.value)}
                    placeholder="Raw ecru · relaxed fit"
                  />
                </Field>
                <Field
                  label="Title"
                  count={(tactical.title || "").length}
                  max={40}
                  className="sm:col-span-2"
                >
                  <input
                    className={inputCls}
                    value={tactical.title || ""}
                    onChange={(e) => handleTacticalChange("title", e.target.value)}
                  />
                </Field>
                <Field label="Price (₹)">
                  <input
                    type="number"
                    min="0"
                    className={inputCls}
                    value={tactical.price || ""}
                    onChange={(e) => handleTacticalChange("price", e.target.value)}
                  />
                </Field>
                <Field label="Original price (₹)">
                  <input
                    type="number"
                    min="0"
                    className={inputCls}
                    value={tactical.originalPrice || ""}
                    onChange={(e) => handleTacticalChange("originalPrice", e.target.value)}
                  />
                </Field>
                <Field label="Link" className="sm:col-span-2">
                  <input
                    className={inputCls}
                    value={tactical.link || ""}
                    onChange={(e) => handleTacticalChange("link", e.target.value)}
                    placeholder="/collections/cargos"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <ImageField
                    label="Background image"
                    fit="cover"
                    value={tactical.image}
                    onChange={(v) => handleTacticalChange("image", v)}
                  />
                </div>
              </div>
            </Panel>

            <Panel title="Use a product" description="Fills title, price, image and link.">
              <label className="relative mb-3 block">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products…"
                  className="w-full rounded-full bg-canvas py-2.5 pl-11 pr-4 text-xs font-semibold ring-1 ring-black/5 placeholder:font-normal placeholder:text-muted focus:bg-white focus:outline-none focus:ring-ink"
                />
              </label>
              <div className="max-h-[420px] space-y-1 overflow-y-auto">
                {pickableProducts.length === 0 && (
                  <p className="rounded-2xl bg-canvas px-4 py-6 text-center text-sm text-muted">
                    No products found.
                  </p>
                )}
                {pickableProducts.map((p) => {
                  const v = p.variants?.[0] || {};
                  const selected = tactical.link === `/products/${p._id}`;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => handleUseProduct(p)}
                      className={`flex w-full items-center gap-3 rounded-[16px] p-2 text-left transition ${selected ? "bg-ink text-white" : "hover:bg-canvas"}`}
                    >
                      <span className="h-12 w-10 shrink-0 overflow-hidden rounded-[10px] bg-line">
                        {v.images?.[0] && (
                          <img
                            src={resolveImage(v.images[0])}
                            alt=""
                            className="size-full object-cover object-top"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">{p.name}</span>
                        <span
                          className={`text-[11px] tabular-nums ${selected ? "text-white/60" : "text-muted"}`}
                        >
                          ₹{v.isSale && v.salePrice ? v.salePrice : v.price || 0}
                        </span>
                      </span>
                      {selected && <Check size={15} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </Panel>
          </div>
        </>
      )}

      {/* Floating publish bar */}
      <div className="fixed inset-x-3 bottom-3 z-40 md:left-[284px] md:right-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-[0_20px_50px_-15px_rgba(20,20,20,0.5)]">
          <span className="flex min-w-0 items-center gap-2 text-xs font-medium sm:text-sm">
            <span
              className={`size-2 shrink-0 rounded-full ${dirty ? "bg-butter" : "bg-green-400"}`}
            />
            <span className="truncate text-white/80">
              {dirty ? "Unpublished changes" : "Everything is live"}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {dirty && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="rounded-full px-4 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-xs font-semibold transition hover:bg-brand-dark disabled:bg-white/10 disabled:text-white/50"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {saving ? "Publishing…" : "Publish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroShowcaseEdit;
