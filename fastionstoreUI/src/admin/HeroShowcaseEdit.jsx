import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  LayoutPanelLeft,
  Loader2,
  MessageSquare,
  PanelTop,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Type,
  Upload,
  X,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";
import {
  DEFAULT_ARCHIVED_CATALOG,
  DEFAULT_HERO_SLIDES,
  DEFAULT_LETTER_HERO,
  DEFAULT_NEXT_DROP,
  DEFAULT_OFF_DAYS_HERO,
  fetchHeroMasterConfig,
  formatHeroImageUrl,
  getHeroMasterConfig,
  resetHeroMasterConfig,
  saveHeroMasterConfig,
  uploadHeroImageFile,
} from "../services/heroShowcaseService";
import {
  formatPrice,
  getPricing,
  isNewArrival,
  resolveImage,
} from "../utils/product";
import { softCase } from "../components/home/useHeroConfig";
import {
  coverImage,
  displayName,
  optimiseImage,
  productKey,
  toneFor,
} from "../components/drop/adapt";
import DayOff from "../components/drop/DayOff";
import NextDrop from "../components/drop/NextDrop";
import Reviews from "../components/drop/Reviews";

const MODEL_PRESETS = [
  {
    name: "Drop 01",
    path: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png",
  },
  {
    name: "Drop 02",
    path: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088755/clothing_store_products/ph2uzjgyhjneushkxijh.png",
  },
  {
    name: "Drop 03",
    path: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793071314/clothing_store_products/jwxuxf8ducjotbuypppa.png",
  },
  {
    name: "Look 04",
    path: "https://res.cloudinary.com/jjnebbsj/image/upload/v1786109235/clothing_store_products/orqg6rod6yiqsfhysch7.png",
  },
];

const LETTER_BG_SWATCHES = [
  "#ee8a74",
  "#6fb5e3",
  "#b69bd6",
  "#e3a52f",
  "#9ccbb0",
  "#141414",
];

const DAYOFF_PRESETS = [
  { name: "Morning 09:00", path: "/lookbook/dayoff-morning.webp" },
  { name: "Afternoon 13:30", path: "/lookbook/dayoff-afternoon.webp" },
  { name: "Evening 18:00", path: "/lookbook/dayoff-evening.webp" },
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
        image: "/lookbook/dayoff-morning.webp",
        link: "/collections/oversized-tees",
      },
      {
        id: "card-2",
        badgeLeft: "Look 02",
        badgeRight: "13:30 · Relaxed",
        title: "Weekend hangout",
        subtitle: "Relaxed, breathable silhouettes for all-day movement.",
        buttonText: "Shop this look",
        image: "/lookbook/dayoff-afternoon.webp",
        link: "/new-arrivals",
      },
      {
        id: "card-3",
        badgeLeft: "Look 03",
        badgeRight: "18:00 · Hoodies",
        title: "Cozy anywhere",
        subtitle: "Wide-leg structure meets streetwear comfort.",
        buttonText: "Shop this look",
        image: "/lookbook/dayoff-evening.webp",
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
  "w-full min-w-0 rounded-[16px] bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink ring-1 ring-black/5 placeholder:text-muted/70 focus:bg-white focus:outline-none focus:ring-ink sm:px-4";

const Field = ({ label, hint, count, max, className = "", children }) => (
  <label className={`block min-w-0 ${className}`}>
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
  <section
    className={`min-w-0 rounded-[22px] bg-white p-4 ring-1 ring-black/5 sm:rounded-[26px] sm:p-6 ${className}`}
  >
    {(title || actions) && (
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-5">
        <div className="min-w-0 flex-1">
          {title && (
            <h3 className="text-lg font-bold tracking-tight sm:text-xl">{title}</h3>
          )}
          {description && (
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              {description}
            </p>
          )}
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
          resolve(
            canvas.toDataURL(
              file.type === "image/png" ? "image/png" : "image/webp",
              0.85,
            ),
          );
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
    <div className="min-w-0">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      <div className="flex flex-col gap-3 sm:flex-row">
        <span className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-[16px] bg-line sm:h-28 sm:w-24">
          {value ? (
            <img
              src={formatHeroImageUrl(value)}
              alt=""
              className={`size-full ${fit === "cover" ? "object-cover" : "object-contain object-bottom"}`}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png";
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
                  : "Paste image URL…"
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
            {uploading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Upload size={14} />
            )}
            {uploading ? "Uploading…" : "Upload file"}
          </button>
        </div>
      </div>

      {(presets?.length > 0 || products?.length > 0) && (
        <div className="hide-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="shrink-0 pr-1 text-xs font-medium text-muted">
            Quick pick
          </span>
          {(presets || []).map((p) => (
            <button
              key={p.path}
              type="button"
              title={p.name}
              onClick={() => onChange(p.path)}
              className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-canvas transition ${
                value === p.path
                  ? "border-ink"
                  : "border-transparent hover:border-ink/30"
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
                  value === img
                    ? "border-ink"
                    : "border-transparent hover:border-ink/30"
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
  <div className="overflow-hidden rounded-[22px] bg-canvas ring-1 ring-black/5 sm:rounded-[26px]">
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line bg-white px-4 py-3 sm:px-5">
      <span className="flex shrink-0 items-center gap-2 text-xs font-semibold">
        <Eye size={14} className="text-brand" /> Storefront preview
      </span>
      {note && <span className="min-w-0 text-xs leading-snug text-muted sm:truncate">{note}</span>}
    </div>
    <div className="relative overflow-hidden py-4 sm:py-6">{children}</div>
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
    <div className="relative mx-auto max-w-6xl px-3 py-4 font-outfit sm:px-6 sm:py-6">
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center text-[18vw] font-black uppercase leading-none tracking-[-0.05em] text-ink/[0.045] sm:text-[14vw]"
      >
        {word(mood)}
      </p>

      <div className="relative grid grid-cols-1 items-center gap-6 sm:gap-8 md:grid-cols-[1fr_auto_1fr]">
        <div className="text-center md:text-left">
          <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted">
            Style it up
          </p>
          <h2 className="text-3xl font-semibold leading-[0.95] tracking-tight md:text-5xl">
            One drop,
            <br />
            {COUNT_WORDS[moods.length] || moods.length} moods
          </h2>
          <p className="mx-auto mt-3 hidden max-w-[240px] text-xs leading-relaxed text-muted md:mx-0 md:block">
            Click a mood on the right to preview how shoppers scroll through
            them.
          </p>
        </div>

        <div className="relative mx-auto aspect-[3/4] w-44 sm:w-56 md:w-60">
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
                  className="size-full object-contain"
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
                  <span className="hidden text-xs tabular-nums md:inline">
                    0{i + 1}
                  </span>
                  {word(m)}
                </button>
              </li>
            ))}
          </ol>
          <div className="text-center md:text-left">
            <p className="text-base font-semibold leading-tight">
              {softCase(mood.title)}
            </p>
            {mood.specDetail && (
              <p className="mt-1 line-clamp-2 max-w-[260px] text-xs text-muted">
                {mood.specDetail}
              </p>
            )}
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white">
              {softCase(mood.primaryCta || "Shop the look")}{" "}
              <ArrowUpRight size={13} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Compact preview of the storefront GENZ zoom-through letter intro. */
const LetterHeroPreview = ({ products = [], config }) => {
  const uid = useId().replace(/:/g, "");
  const hero = { ...DEFAULT_LETTER_HERO, ...(config || {}) };
  const letters =
    Array.isArray(hero.letters) && hero.letters.length > 0
      ? hero.letters
      : DEFAULT_LETTER_HERO.letters;

  return (
    <div className="relative flex flex-col items-center px-3 py-5 text-center font-outfit sm:px-6 sm:py-8">
      <div
        className="relative grid w-full max-w-[440px] items-center gap-2.5 sm:gap-3.5"
        style={{ gridTemplateColumns: `repeat(${letters.length}, minmax(0, 1fr))` }}
      >
        {letters.map((item, idx) => {
          const char = String(item?.char || "G").slice(0, 1).toUpperCase();
          const maskId = `${uid}-preview-letter-${idx}`;
          const rawImg = item?.image || item?.fallback;
          const imgSrc = rawImg
            ? optimiseImage(formatHeroImageUrl(rawImg), 500)
            : products[idx]
              ? coverImage(products[idx], 400)
              : null;
          return (
            <div key={`${idx}-${char}`} className="relative aspect-[2/3] w-full select-none">
              <svg viewBox="0 0 160 240" className="size-full overflow-visible" aria-hidden>
                <defs>
                  <mask id={maskId}>
                    <rect width="160" height="240" fill="black" />
                    <text
                      x="80"
                      y="224"
                      textAnchor="middle"
                      fill="white"
                      fontFamily="'Anton', 'Impact', 'Outfit', sans-serif"
                      fontWeight="900"
                      fontSize="290"
                    >
                      {char}
                    </text>
                  </mask>
                </defs>
                <g mask={`url(#${maskId})`}>
                  <rect width="160" height="240" fill={item?.bg || "#ee8a74"} />
                  {imgSrc && (
                    <image
                      href={imgSrc}
                      x="0"
                      y="0"
                      width="160"
                      height="240"
                      preserveAspectRatio="xMidYMin slice"
                    />
                  )}
                </g>
              </svg>
            </div>
          );
        })}
      </div>

      {hero.description && (
        <p className="mt-5 max-w-md text-xs leading-relaxed text-ink/75 sm:text-sm">
          {hero.description}
        </p>
      )}
      <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink">
        {hero.buttonText || DEFAULT_LETTER_HERO.buttonText} <ArrowDown size={12} />
      </span>
    </div>
  );
};

/** Compact preview of the storefront "Made for Off days" hero section. */
const OffDaysHeroPreview = ({ products = [], config }) => {
  const hero = { ...DEFAULT_OFF_DAYS_HERO, ...(config || {}) };
  const ids = Array.isArray(hero.fanProductIds)
    ? hero.fanProductIds.filter(Boolean)
    : [];
  const fan =
    ids.length > 0
      ? ids
          .map((id) => products.find((p) => productKey(p) === String(id)))
          .filter(Boolean)
          .slice(0, 6)
      : products.slice(0, 6);
  const resolvedFan = fan.length > 0 ? fan : products.slice(0, 6);
  const maxDiscount = Math.max(
    0,
    ...products.map((p) => getPricing(p).discount),
  );
  const newCount = products.filter(isNewArrival).length;
  const ticker = (hero.tickerItems || [])
    .map((t) => String(t).trim())
    .filter(Boolean);

  return (
    <div className="relative flex flex-col items-center px-3 pb-8 pt-3 text-center font-outfit sm:px-6 sm:pb-12 sm:pt-4">
      <p className="text-xl font-light tracking-tight sm:text-3xl">
        {hero.leadText || DEFAULT_OFF_DAYS_HERO.leadText}
      </p>
      <h2 className="break-words text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] sm:text-5xl md:text-7xl">
        {hero.headline || DEFAULT_OFF_DAYS_HERO.headline}
      </h2>

      {resolvedFan.length > 0 && (
        <div className="relative mt-6 flex max-w-full flex-wrap items-center justify-center gap-2 sm:mt-8 sm:flex-nowrap">
          {hero.showDiscountSticker !== false && maxDiscount > 0 && (
            <span className="-rotate-6 rounded-full bg-sky px-3 py-1 text-[10px] font-semibold text-white shadow-sm">
              Up to {maxDiscount}% off
            </span>
          )}
          <div className="flex items-center justify-center -space-x-2.5 sm:-space-x-4">
            {resolvedFan.map((p, i) => {
              const c = i - (resolvedFan.length - 1) / 2;
              return (
                <div
                  key={productKey(p)}
                  className="aspect-[3/4] w-12 overflow-hidden rounded-[10px] bg-line shadow-lg ring-1 ring-black/5 sm:w-20 sm:rounded-[14px] md:w-24"
                  style={{
                    transform: `translateY(${c * c * 3}px) rotate(${c * 4}deg)`,
                  }}
                >
                  <img
                    src={coverImage(p, 300)}
                    alt={displayName(p)}
                    className="size-full object-cover"
                  />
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
        <p className="mt-6 max-w-xs text-xs leading-snug text-ink/70 sm:text-sm">
          {hero.description}
        </p>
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
  { id: "letters", label: "GENZ intro", icon: Type },
  { id: "hero", label: "Hero (Off days)", icon: PanelTop },
  { id: "slides", label: "Moods (Slides)", icon: LayoutPanelLeft },
  { id: "lookbook", label: "A day off (Lookbook)", icon: Layers },
  { id: "nextdrop", label: "Next drop", icon: Clock },
  { id: "reviews", label: "Group chat", icon: MessageSquare },
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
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
  const [savedJson, setSavedJson] = useState(() =>
    JSON.stringify(getHeroMasterConfig()),
  );
  const [saving, setSaving] = useState(false);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [selectedLetterIndex, setSelectedLetterIndex] = useState(0);
  const [productSearch, setProductSearch] = useState("");
  const [showReviewsPreview, setShowReviewsPreview] = useState(true);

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
  const letterHero = masterConfig.letterHero || DEFAULT_LETTER_HERO;
  const letterTiles =
    Array.isArray(letterHero.letters) && letterHero.letters.length > 0
      ? letterHero.letters
      : DEFAULT_LETTER_HERO.letters;
  const activeLetter = letterTiles[selectedLetterIndex] || letterTiles[0] || {};
  const offDaysHero = masterConfig.offDaysHero || DEFAULT_OFF_DAYS_HERO;
  const nextDrop = masterConfig.nextDrop || DEFAULT_NEXT_DROP;
  const catalog = masterConfig.archivedCatalog || DEFAULT_ARCHIVED_CATALOG;
  const lookbookCards = catalog.cards || [];

  const handleLetterHeroChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      letterHero: {
        ...(prev.letterHero || DEFAULT_LETTER_HERO),
        [field]: val,
      },
    }));

  const setLettersList = (letters) => handleLetterHeroChange("letters", letters);

  const handleLetterTileChange = (index, field, val) =>
    setLettersList(
      letterTiles.map((item, i) => (i === index ? { ...item, [field]: val } : item)),
    );

  const handleAddLetter = () => {
    if (letterTiles.length >= 6)
      return addToast("Up to 6 letters look best on mobile & desktop.", "warning");
    const fallback =
      DEFAULT_LETTER_HERO.letters[letterTiles.length % DEFAULT_LETTER_HERO.letters.length];
    const next = [
      ...letterTiles,
      {
        char: "X",
        bg: LETTER_BG_SWATCHES[letterTiles.length % LETTER_BG_SWATCHES.length],
        image: fallback.image,
      },
    ];
    setLettersList(next);
    setSelectedLetterIndex(next.length - 1);
  };

  const handleRemoveLetter = (index) => {
    if (letterTiles.length <= 2)
      return addToast("Keep at least 2 letters for the stencil intro.", "warning");
    const next = letterTiles.filter((_, i) => i !== index);
    setLettersList(next);
    setSelectedLetterIndex(Math.min(selectedLetterIndex, next.length - 1));
  };

  const handleMoveLetter = (dir) => {
    const to = selectedLetterIndex + dir;
    if (to < 0 || to >= letterTiles.length) return;
    setLettersList(moveItem(letterTiles, selectedLetterIndex, to));
    setSelectedLetterIndex(to);
  };

  const handleOffDaysChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      offDaysHero: {
        ...(prev.offDaysHero || DEFAULT_OFF_DAYS_HERO),
        [field]: val,
      },
    }));

  const handleNextDropChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      nextDrop: { ...(prev.nextDrop || DEFAULT_NEXT_DROP), [field]: val },
    }));

  const fanIds = useMemo(
    () =>
      Array.isArray(offDaysHero.fanProductIds) ? offDaysHero.fanProductIds : [],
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

  const handleAddTicker = () =>
    handleOffDaysChange("tickerItems", [...tickerItems, "New promise"]);

  const handleRemoveTicker = (index) => {
    if (tickerItems.length <= 1)
      return addToast("Keep at least one ticker item.", "warning");
    handleOffDaysChange(
      "tickerItems",
      tickerItems.filter((_, i) => i !== index),
    );
  };

  const setSlides = (next) =>
    setMasterConfig((prev) => ({ ...prev, slides: next }));

  const handleSlideChange = (field, val) =>
    setMasterConfig((prev) => {
      const list = [...(prev.slides || DEFAULT_HERO_SLIDES)];
      if (list[selectedSlideIndex]) {
        list[selectedSlideIndex] = {
          ...list[selectedSlideIndex],
          [field]: val,
        };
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
    if (slides.length <= 1)
      return addToast("Moods needs at least one slide.", "warning");
    setSlides(slides.filter((_, i) => i !== selectedSlideIndex));
    setSelectedSlideIndex((i) => Math.max(0, Math.min(i, slides.length - 2)));
  };

  const handleMoveSlide = (dir) => {
    const to = selectedSlideIndex + dir;
    if (to < 0 || to >= slides.length) return;
    setSlides(moveItem(slides, selectedSlideIndex, to));
    setSelectedSlideIndex(to);
  };

  const pickableProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return (products || [])
      .filter(
        (p) =>
          !q ||
          [p.name, ...(p.collection || [])].join(" ").toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [products, productSearch]);

  const handleLookbookMetaChange = (field, val) =>
    setMasterConfig((prev) => ({
      ...prev,
      archivedCatalog: {
        ...(prev.archivedCatalog || DEFAULT_ARCHIVED_CATALOG),
        [field]: val,
      },
    }));

  const setCards = (cards) => handleLookbookMetaChange("cards", cards);

  const handleCardChange = (index, field, val) =>
    setCards(
      lookbookCards.map((c, i) => (i === index ? { ...c, [field]: val } : c)),
    );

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
      addToast(
        err.response?.data?.message ||
          "Couldn’t publish. Check your connection.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    const saved = JSON.parse(savedJson);
    setMasterConfig(saved);
    setSelectedSlideIndex((i) => Math.min(i, (saved.slides || []).length - 1));
    setSelectedLetterIndex((i) =>
      Math.min(i, (saved.letterHero?.letters || DEFAULT_LETTER_HERO.letters).length - 1),
    );
  };

  const handleReset = async () => {
    if (!window.confirm("Reset all homepage Drop studio sections to defaults?"))
      return;
    setSaving(true);
    await resetHeroMasterConfig();
    const cfg = getHeroMasterConfig();
    setMasterConfig(cfg);
    setSavedJson(JSON.stringify(cfg));
    setSelectedSlideIndex(0);
    setSelectedLetterIndex(0);
    setSaving(false);
    addToast("Homepage content reset to defaults.", "info");
  };

  return (
    <div className="w-full space-y-4 pb-28 font-outfit">
      {/* Tabs + defaults */}
      <div className="flex items-center justify-between gap-2 rounded-[22px] bg-white p-2 ring-1 ring-black/5 sm:gap-3 sm:rounded-[26px] sm:p-2.5">
        <div className="hide-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto lg:flex-wrap">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition sm:gap-2 sm:px-4 ${
                activeTab === id
                  ? "bg-ink text-white"
                  : "text-muted hover:bg-canvas hover:text-ink"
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
          aria-label="Reset to default content"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-canvas px-3 py-2 text-xs font-semibold text-muted transition hover:bg-line hover:text-ink sm:px-3.5"
          title="Reset to default content"
        >
          <RotateCcw size={13} />
          <span className="hidden sm:inline">Defaults</span>
        </button>
      </div>

      {/* ---------------- GENZ intro (Letter zoom hero) ---------------- */}
      {activeTab === "letters" && (
        <>
          <LivePreview
            note={
              letterHero.enabled !== false
                ? "Shown when the store opens — zooms through into “Made for Off days” on scroll"
                : "Hidden on homepage — preview only (visitors land straight on “Made for Off days”)"
            }
          >
            <LetterHeroPreview products={products} config={letterHero} />
          </LivePreview>

          <Panel
            title="Intro copy & visibility"
            description="Edit the tagline and button below the GENZ letters, or toggle the intro on/off."
            actions={
              <button
                type="button"
                onClick={() =>
                  handleLetterHeroChange("enabled", letterHero.enabled === false)
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  letterHero.enabled !== false
                    ? "bg-mint text-green-900 hover:bg-blush hover:text-red-900"
                    : "bg-ink text-white hover:bg-brand"
                }`}
              >
                {letterHero.enabled !== false ? (
                  <>
                    <Eye size={14} /> Visible on Home
                  </>
                ) : (
                  <>
                    <EyeOff size={14} /> Hidden on Home
                  </>
                )}
              </button>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Intro caption"
                hint="Shown under the letters"
                className="sm:col-span-2"
              >
                <textarea
                  rows={2}
                  className={`${inputCls} resize-none`}
                  value={letterHero.description ?? ""}
                  onChange={(e) =>
                    handleLetterHeroChange("description", e.target.value)
                  }
                  placeholder="Heavyweight basics, loud graphics and small-batch drops. Built for the off days."
                />
              </Field>
              <Field label="Scroll button label" className="sm:col-span-2">
                <input
                  className={inputCls}
                  value={letterHero.buttonText ?? ""}
                  onChange={(e) =>
                    handleLetterHeroChange("buttonText", e.target.value)
                  }
                  placeholder="Scroll through the letters"
                />
              </Field>
            </div>
          </Panel>

          <div className="grid items-start gap-4 lg:grid-cols-[270px_1fr]">
            <Panel
              title="Letters"
              description="Tap a letter to change its character, color or photo."
            >
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
                {letterTiles.map((tile, i) => {
                  const char = String(tile?.char || "G")
                    .slice(0, 1)
                    .toUpperCase();
                  return (
                    <button
                      key={`${i}-${char}`}
                      type="button"
                      onClick={() => setSelectedLetterIndex(i)}
                      className={`flex w-full items-center gap-3 rounded-[18px] p-2 text-left transition ${
                        i === selectedLetterIndex
                          ? "bg-ink text-white"
                          : "hover:bg-canvas"
                      }`}
                    >
                      <span
                        className="grid size-10 shrink-0 place-items-center rounded-[12px] text-base font-black text-white shadow-sm"
                        style={{ backgroundColor: tile?.bg || "#ee8a74" }}
                      >
                        {char}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[11px] font-medium ${
                            i === selectedLetterIndex ? "text-white/60" : "text-muted"
                          }`}
                        >
                          Slot 0{i + 1}
                        </span>
                        <span className="block truncate text-xs font-semibold">
                          Letter “{char}”
                        </span>
                      </span>
                      {tile?.image && (
                        <img
                          src={formatHeroImageUrl(tile.image)}
                          alt=""
                          className="h-10 w-8 shrink-0 rounded-lg bg-line object-cover"
                        />
                      )}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={handleAddLetter}
                  className="col-span-full mt-1 flex w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-ink/20 py-2.5 text-xs font-semibold text-muted transition hover:border-ink hover:text-ink lg:mt-2"
                >
                  <Plus size={14} /> Add letter
                </button>
              </div>
            </Panel>

            <Panel
              title={`Editing letter ${String(activeLetter.char || "G")
                .slice(0, 1)
                .toUpperCase()}`}
              description="Customize the letter stencil character, backdrop color and photo."
              actions={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move letter left"
                    onClick={() => handleMoveLetter(-1)}
                    disabled={selectedLetterIndex === 0}
                    className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move letter right"
                    onClick={() => handleMoveLetter(1)}
                    disabled={selectedLetterIndex >= letterTiles.length - 1}
                    className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                  >
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove letter"
                    onClick={() => handleRemoveLetter(selectedLetterIndex)}
                    className="grid size-9 place-items-center rounded-full text-red-600 transition hover:bg-blush"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Character (1 letter)" hint="Shown uppercase">
                  <input
                    className={`${inputCls} text-center text-lg font-bold uppercase`}
                    maxLength={1}
                    value={activeLetter.char ?? ""}
                    onChange={(e) =>
                      handleLetterTileChange(
                        selectedLetterIndex,
                        "char",
                        e.target.value.slice(0, 1).toUpperCase(),
                      )
                    }
                    placeholder="G"
                  />
                </Field>
                <Field label="Backdrop color" hint="Shown behind transparent cutouts">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Letter backdrop color"
                      value={activeLetter.bg || "#ee8a74"}
                      onChange={(e) =>
                        handleLetterTileChange(selectedLetterIndex, "bg", e.target.value)
                      }
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-black/10 bg-white p-1"
                    />
                    <input
                      className={inputCls}
                      value={activeLetter.bg || ""}
                      onChange={(e) =>
                        handleLetterTileChange(selectedLetterIndex, "bg", e.target.value)
                      }
                      placeholder="#ee8a74"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {LETTER_BG_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Use color ${hex}`}
                        onClick={() =>
                          handleLetterTileChange(selectedLetterIndex, "bg", hex)
                        }
                        className={`size-6 rounded-full border-2 transition ${
                          activeLetter.bg?.toLowerCase() === hex
                            ? "scale-110 border-ink"
                            : "border-white shadow-sm hover:scale-105"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </Field>
                <div className="min-w-0 sm:col-span-2">
                  <ImageField
                    label="Letter fill image"
                    fit="cover"
                    value={activeLetter.image || ""}
                    onChange={(v) =>
                      handleLetterTileChange(selectedLetterIndex, "image", v)
                    }
                    presets={MODEL_PRESETS}
                    products={products}
                  />
                </div>
              </div>
            </Panel>
          </div>
        </>
      )}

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
            <div className="min-w-0 space-y-4">
              <Panel
                title="Headline & buttons"
                description="Top editorial hero shown when shoppers land on the homepage."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Lead-in line"
                    hint="Animated light text above headline"
                  >
                    <input
                      className={inputCls}
                      value={offDaysHero.leadText ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("leadText", e.target.value)
                      }
                      placeholder="Made for"
                    />
                  </Field>
                  <Field
                    label="Main headline"
                    hint="Large bold uppercase title"
                  >
                    <input
                      className={inputCls}
                      value={offDaysHero.headline ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("headline", e.target.value)
                      }
                      placeholder="Off days"
                    />
                  </Field>
                  <Field label="Subtitle" className="sm:col-span-2">
                    <textarea
                      rows={2}
                      className={`${inputCls} resize-none`}
                      value={offDaysHero.description ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("description", e.target.value)
                      }
                      placeholder="No seasons. New pieces every Friday, in small runs, until they're gone."
                    />
                  </Field>
                  <Field label="Primary button text">
                    <input
                      className={inputCls}
                      value={offDaysHero.primaryCta ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("primaryCta", e.target.value)
                      }
                      placeholder="Explore the drop"
                    />
                  </Field>
                  <Field
                    label="Primary button link"
                    hint="Use #catalog to scroll down"
                  >
                    <input
                      className={inputCls}
                      value={offDaysHero.primaryLink ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("primaryLink", e.target.value)
                      }
                      placeholder="#catalog"
                    />
                  </Field>
                  <Field
                    label="Secondary button text"
                    hint="Leave blank to hide"
                  >
                    <input
                      className={inputCls}
                      value={offDaysHero.secondaryCta ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("secondaryCta", e.target.value)
                      }
                      placeholder="New in"
                    />
                  </Field>
                  <Field label="Secondary button link">
                    <input
                      className={inputCls}
                      value={offDaysHero.secondaryLink ?? ""}
                      onChange={(e) =>
                        handleOffDaysChange("secondaryLink", e.target.value)
                      }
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
                        handleOffDaysChange(
                          "showDiscountSticker",
                          e.target.checked,
                        )
                      }
                      className="size-3.5 cursor-pointer accent-brand"
                    />
                    <span className="font-semibold">
                      Show “Up to X% off” sticker
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={offDaysHero.showNewArrivalsSticker !== false}
                      onChange={(e) =>
                        handleOffDaysChange(
                          "showNewArrivalsSticker",
                          e.target.checked,
                        )
                      }
                      className="size-3.5 cursor-pointer accent-brand"
                    />
                    <span className="font-semibold">
                      Show “New arrivals” sticker
                    </span>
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
                      className="flex items-center gap-2 rounded-[14px] bg-white p-1.5 ring-1 ring-black/5 sm:gap-2.5 sm:p-2"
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
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label="Move up"
                          disabled={i === 0}
                          onClick={() =>
                            handleOffDaysChange(
                              "fanProductIds",
                              moveItem(fanIds, i, i - 1),
                            )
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
                            handleOffDaysChange(
                              "fanProductIds",
                              moveItem(fanIds, i, i + 1),
                            )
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
            <Panel
              title="Moods"
              description={`First ${MOODS_VISIBLE} show on homepage.`}
            >
              <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0">
                {slides.map((s, i) => {
                  const hidden = i >= MOODS_VISIBLE;
                  return (
                    <button
                      key={s.id || i}
                      type="button"
                      onClick={() => setSelectedSlideIndex(i)}
                      className={`flex w-[195px] shrink-0 items-center gap-3 rounded-[18px] p-2 text-left transition lg:w-full ${
                        i === selectedSlideIndex
                          ? "bg-ink text-white"
                          : "bg-canvas/70 hover:bg-canvas lg:bg-transparent"
                      } ${hidden ? "opacity-55" : ""}`}
                    >
                      <span className="grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-line">
                        <img
                          src={
                            formatHeroImageUrl(s.image) ||
                            "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png"
                          }
                          alt=""
                          className="size-full object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[11px] font-medium ${i === selectedSlideIndex ? "text-white/60" : "text-muted"}`}
                        >
                          0{i + 1} ·{" "}
                          {(s.tag || s.badge || "Mood").split(/\s+/)[0]}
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
                <Field
                  label="Tag (Mood label)"
                  hint="First word appears in the mood list & backdrop"
                >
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
                    onChange={(e) =>
                      handleSlideChange("specDetail", e.target.value)
                    }
                  />
                </Field>
                <Field label="Button text">
                  <input
                    className={inputCls}
                    value={activeSlide.primaryCta || ""}
                    onChange={(e) =>
                      handleSlideChange("primaryCta", e.target.value)
                    }
                    placeholder="Shop the look"
                  />
                </Field>
                <Field label="Button link">
                  <input
                    className={inputCls}
                    value={activeSlide.primaryLink || ""}
                    onChange={(e) =>
                      handleSlideChange("primaryLink", e.target.value)
                    }
                    placeholder="/new-arrivals"
                  />
                </Field>
                <div className="min-w-0 sm:col-span-2">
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
          <LivePreview
            note={`“A day off” shows up to ${DAYOFF_VISIBLE} hour-by-hour cards`}
          >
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
                  onChange={(e) =>
                    handleLookbookMetaChange("sectionTitle", e.target.value)
                  }
                  placeholder="This season’s"
                />
              </Field>
              <Field label="Season name">
                <input
                  className={inputCls}
                  value={catalog.sectionSubtitle || ""}
                  onChange={(e) =>
                    handleLookbookMetaChange("sectionSubtitle", e.target.value)
                  }
                  placeholder="winter drops"
                />
              </Field>
              <Field label="Link text">
                <input
                  className={inputCls}
                  value={catalog.seeAllText || ""}
                  onChange={(e) =>
                    handleLookbookMetaChange("seeAllText", e.target.value)
                  }
                  placeholder="See everything"
                />
              </Field>
              <Field label="Link URL">
                <input
                  className={inputCls}
                  value={catalog.seeAllLink || ""}
                  onChange={(e) =>
                    handleLookbookMetaChange("seeAllLink", e.target.value)
                  }
                  placeholder="/new-arrivals"
                />
              </Field>
            </div>
          </Panel>

          <div className="grid gap-4 lg:grid-cols-2">
            {lookbookCards.map((card, i) => {
              const hidden = i >= DAYOFF_VISIBLE;
              const times = ["09:00", "13:30", "18:00", "21:30", "23:45"];
              return (
                <Panel
                  key={card.id || i}
                  className={hidden ? "opacity-65" : ""}
                  title={
                    times[i] ? `${times[i]} · Card ${i + 1}` : `Card ${i + 1}`
                  }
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
                        onClick={() =>
                          setCards(moveItem(lookbookCards, i, i - 1))
                        }
                        disabled={i === 0}
                        className="grid size-9 place-items-center rounded-full bg-canvas transition hover:bg-line disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move card down"
                        onClick={() =>
                          setCards(moveItem(lookbookCards, i, i + 1))
                        }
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
                        onChange={(e) =>
                          handleCardChange(i, "title", e.target.value)
                        }
                      />
                    </Field>
                    <Field label="Caption" className="sm:col-span-2">
                      <input
                        className={inputCls}
                        value={card.subtitle || ""}
                        onChange={(e) =>
                          handleCardChange(i, "subtitle", e.target.value)
                        }
                      />
                    </Field>
                    <Field
                      label="Corner pill"
                      hint="Bottom-left badge on photo"
                    >
                      <input
                        className={inputCls}
                        value={card.badgeRight || ""}
                        onChange={(e) =>
                          handleCardChange(i, "badgeRight", e.target.value)
                        }
                        placeholder="e.g. 280 GSM fleece"
                      />
                    </Field>
                    <Field label="Hotspot label" hint="Appears on dot hover">
                      <input
                        className={inputCls}
                        value={card.buttonText || ""}
                        onChange={(e) =>
                          handleCardChange(i, "buttonText", e.target.value)
                        }
                        placeholder="Shop this look"
                      />
                    </Field>
                    <Field label="Link" className="sm:col-span-2">
                      <input
                        className={inputCls}
                        value={card.link || ""}
                        onChange={(e) =>
                          handleCardChange(i, "link", e.target.value)
                        }
                        placeholder="/new-arrivals"
                      />
                    </Field>
                    <div className="min-w-0 sm:col-span-2">
                      <ImageField
                        label="Photo"
                        fit="cover"
                        value={card.image}
                        onChange={(v) => handleCardChange(i, "image", v)}
                        presets={DAYOFF_PRESETS}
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

      {/* ---------------- Next drop countdown ---------------- */}
      {activeTab === "nextdrop" && (
        <>
          <LivePreview
            note={
              nextDrop.enabled !== false
                ? "Live countdown shown on the homepage"
                : "Hidden from shoppers — preview only"
            }
          >
            <div inert className="pointer-events-none select-none">
              <NextDrop config={{ ...nextDrop, enabled: true }} />
            </div>
          </LivePreview>

          <div className="grid items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
            <Panel
              title="Countdown copy & visibility"
              description="Control the “Next drop” headline, message and CTA buttons."
              actions={
                <button
                  type="button"
                  onClick={() =>
                    handleNextDropChange("enabled", nextDrop.enabled === false)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    nextDrop.enabled !== false
                      ? "bg-mint text-green-900 hover:bg-blush hover:text-red-900"
                      : "bg-ink text-white hover:bg-brand"
                  }`}
                >
                  {nextDrop.enabled !== false ? (
                    <>
                      <Eye size={14} /> Visible on Home
                    </>
                  ) : (
                    <>
                      <EyeOff size={14} /> Hidden on Home
                    </>
                  )}
                </button>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Eyebrow label">
                  <input
                    className={inputCls}
                    value={nextDrop.eyebrow ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("eyebrow", e.target.value)
                    }
                    placeholder="Next drop"
                  />
                </Field>
                <Field
                  label="Drop title"
                  hint="Italic light heading above timer"
                >
                  <input
                    className={inputCls}
                    value={nextDrop.heading ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("heading", e.target.value)
                    }
                    placeholder="Friday, 6pm"
                  />
                </Field>
                <Field label="Description" className="sm:col-span-2">
                  <textarea
                    rows={2}
                    className={`${inputCls} resize-none`}
                    value={nextDrop.description ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("description", e.target.value)
                    }
                    placeholder="New pieces, made once. Make an account so your bag and wishlist are ready when they go live."
                  />
                </Field>
                <Field label="Primary button text" hint="Leave blank to hide">
                  <input
                    className={inputCls}
                    value={nextDrop.primaryCta ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("primaryCta", e.target.value)
                    }
                    placeholder="Create account"
                  />
                </Field>
                <Field label="Primary button link">
                  <input
                    className={inputCls}
                    value={nextDrop.primaryLink ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("primaryLink", e.target.value)
                    }
                    placeholder="/register"
                  />
                </Field>
                <Field label="Secondary button text" hint="Leave blank to hide">
                  <input
                    className={inputCls}
                    value={nextDrop.secondaryCta ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("secondaryCta", e.target.value)
                    }
                    placeholder="Shop new arrivals"
                  />
                </Field>
                <Field label="Secondary button link">
                  <input
                    className={inputCls}
                    value={nextDrop.secondaryLink ?? ""}
                    onChange={(e) =>
                      handleNextDropChange("secondaryLink", e.target.value)
                    }
                    placeholder="/new-arrivals"
                  />
                </Field>
              </div>
            </Panel>

            <Panel
              title="Countdown schedule"
              description="Choose a weekly repeating day & time or pin an exact launch date."
            >
              <div className="mb-4 flex rounded-full bg-canvas p-1 text-xs font-semibold">
                {[
                  ["weekly", "Weekly schedule"],
                  ["custom", "Exact date & time"],
                ].map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleNextDropChange("targetMode", mode)}
                    className={`flex-1 rounded-full py-2 transition ${
                      (nextDrop.targetMode || "weekly") === mode
                        ? "bg-white text-ink shadow-sm"
                        : "text-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {(nextDrop.targetMode || "weekly") === "weekly" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Drop day">
                    <select
                      className={`${inputCls} cursor-pointer`}
                      value={nextDrop.dropDay ?? 5}
                      onChange={(e) =>
                        handleNextDropChange("dropDay", Number(e.target.value))
                      }
                    >
                      {WEEKDAYS.map((day, idx) => (
                        <option key={day} value={idx}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Drop time">
                    <input
                      type="time"
                      className={inputCls}
                      value={nextDrop.dropTime || "18:00"}
                      onChange={(e) =>
                        handleNextDropChange("dropTime", e.target.value)
                      }
                    />
                  </Field>
                  <p className="text-xs text-muted sm:col-span-2">
                    Automatically resets every week after{" "}
                    <b className="text-ink">
                      {WEEKDAYS[nextDrop.dropDay ?? 5]} at{" "}
                      {nextDrop.dropTime || "18:00"}
                    </b>
                    .
                  </p>
                </div>
              ) : (
                <Field
                  label="Target launch date & time"
                  hint="Local time in the shopper's browser."
                >
                  <input
                    type="datetime-local"
                    className={inputCls}
                    value={nextDrop.customTargetIso || ""}
                    onChange={(e) =>
                      handleNextDropChange("customTargetIso", e.target.value)
                    }
                  />
                </Field>
              )}
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- Group chat (Worn & reviewed) ---------------- */}
      {activeTab === "reviews" && (
        <>
          <Panel
            title="Worn & reviewed — The group chat approves"
            description="Control whether this section is visible on the storefront homepage, or preview it here."
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    offDaysHero.showReviews
                      ? "bg-mint text-green-900"
                      : "bg-butter text-ink"
                  }`}
                >
                  {offDaysHero.showReviews
                    ? "Visible on Home"
                    : "Hidden on Home"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleOffDaysChange("showReviews", !offDaysHero.showReviews)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    offDaysHero.showReviews
                      ? "bg-canvas text-ink hover:bg-blush hover:text-red-900"
                      : "bg-ink text-white hover:bg-brand"
                  }`}
                >
                  {offDaysHero.showReviews ? (
                    <>
                      <EyeOff size={14} /> Hide on Home
                    </>
                  ) : (
                    <>
                      <Eye size={14} /> Show on Home
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewsPreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
                >
                  {showReviewsPreview ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                  {showReviewsPreview ? "Hide preview" : "Preview section"}
                </button>
              </div>
            }
          >
            <p className="text-xs leading-relaxed text-muted sm:text-sm">
              Currently{" "}
              <b className="text-ink">
                {offDaysHero.showReviews ? "shown" : "hidden"}
              </b>{" "}
              on the homepage. Toggle above and click <b>Publish</b> in the
              bottom bar to update the live store.
            </p>
          </Panel>

          {showReviewsPreview && (
            <LivePreview
              note={
                offDaysHero.showReviews
                  ? "Live on homepage"
                  : "Preview only — currently hidden from shoppers"
              }
            >
              <div inert className="pointer-events-none select-none">
                <Reviews products={products} onOpen={() => {}} />
              </div>
            </LivePreview>
          )}
        </>
      )}

      {/* Floating publish bar */}
      <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 md:left-[284px] md:right-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full bg-ink py-1.5 pl-3.5 pr-1.5 text-white shadow-[0_20px_50px_-15px_rgba(20,20,20,0.5)] sm:gap-3 sm:py-2 sm:pl-5 sm:pr-2">
          <span className="flex min-w-0 items-center gap-2 text-xs font-medium sm:text-sm">
            <span
              className={`size-2 shrink-0 rounded-full ${dirty ? "bg-butter" : "bg-green-400"}`}
            />
            <span className="truncate text-white/80">
              {dirty ? "Unpublished changes" : "Everything is live"}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {dirty && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="rounded-full px-3 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white sm:px-4"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-xs font-semibold transition hover:bg-brand-dark disabled:bg-white/10 disabled:text-white/50 sm:gap-2 sm:px-5"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Check size={14} />
              )}
              {saving ? "Publishing…" : "Publish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroShowcaseEdit;
