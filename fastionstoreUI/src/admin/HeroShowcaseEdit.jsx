import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Eye,
  Image as ImageIcon,
  Layers,
  LayoutPanelLeft,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";
import {
  DEFAULT_ARCHIVED_CATALOG,
  DEFAULT_HERO_SLIDES,
  DEFAULT_TACTICAL_DROP,
  fetchHeroMasterConfig,
  formatHeroImageUrl,
  getHeroMasterConfig,
  resetHeroMasterConfig,
  saveHeroMasterConfig,
  uploadHeroImageFile,
} from "../services/heroShowcaseService";
import { resolveImage } from "../utils/product";
import Hero from "../components/home/Hero";
import Lookbook from "../components/home/Lookbook";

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

const LOOKBOOK_VISIBLE = 3;

const inputCls =
  "w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm font-semibold placeholder:font-medium placeholder:text-muted/80 focus:border-ink focus:bg-white focus:outline-none";

const Field = ({ label, hint, count, max, className = "", children }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 flex items-center justify-between gap-2 text-sm font-bold">
      {label}
      {typeof count === "number" && (
        <span
          className={`text-xs font-semibold ${max && count > max ? "text-brand" : "text-muted"}`}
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
  <section className={`rounded-[28px] bg-white p-5 sm:p-6 ${className}`}>
    {(title || actions) && (
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          {title && (
            <h3 className="font-display text-xl font-extrabold tracking-[-0.02em]">{title}</h3>
          )}
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        {actions}
      </div>
    )}
    {children}
  </section>
);

/** Reads an image file into a compressed data URL (fallback when cloud upload fails). */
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

/** Upload to cloud or paste a URL, with a thumbnail and optional quick picks. */
const ImageField = ({
  label = "Image",
  value = "",
  onChange,
  presets,
  products,
  fit = "contain",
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
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      <div className="flex gap-3">
        <span className="grid h-28 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#ece6dc]">
          {value ? (
            <img
              src={formatHeroImageUrl(value)}
              alt=""
              className={`h-full w-full ${fit === "cover" ? "object-cover" : "object-contain object-bottom"}`}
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
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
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
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-white transition hover:bg-brand disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? "Uploading…" : "Upload file"}
          </button>
        </div>
      </div>

      {(presets?.length > 0 || products?.length > 0) && (
        <div className="hide-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="shrink-0 pr-1 text-xs font-semibold text-muted">Quick pick</span>
          {(presets || []).map((p) => (
            <button
              key={p.path}
              type="button"
              title={p.name}
              onClick={() => onChange(p.path)}
              className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-canvas transition ${
                value === p.path ? "border-ink" : "border-transparent hover:border-ink/30"
              }`}
            >
              <img src={p.path} alt="" className="h-full w-full object-contain" />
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
                className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-canvas transition ${
                  value === img ? "border-ink" : "border-transparent hover:border-ink/30"
                }`}
              >
                <img
                  src={resolveImage(img)}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

/** Renders real storefront components with the draft config; clicks are disabled. */
const LivePreview = ({ children, note }) => (
  <div className="overflow-hidden rounded-[28px] border border-line bg-canvas">
    <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-3">
      <span className="flex items-center gap-2 text-sm font-bold">
        <Eye size={15} className="text-brand" /> Live preview
      </span>
      {note && <span className="truncate text-xs font-semibold text-muted">{note}</span>}
    </div>
    <div inert className="pointer-events-none select-none py-4">
      {children}
    </div>
  </div>
);

const TABS = [
  { id: "slides", label: "Hero slides", icon: LayoutPanelLeft },
  { id: "side", label: "Side card", icon: ImageIcon },
  { id: "lookbook", label: "Lookbook", icon: Layers },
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

  // Remember the last open tab for this browser session
  const [activeTab, setActiveTabState] = useState(() => {
    const saved = sessionStorage.getItem("heroStudioTab");
    return TABS.some((t) => t.id === saved) ? saved : "slides";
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

  // Warn before leaving the page with unpublished edits
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const slides = masterConfig.slides || DEFAULT_HERO_SLIDES;
  const activeSlide = slides[selectedSlideIndex] || slides[0] || {};
  const tactical = masterConfig.tactical || DEFAULT_TACTICAL_DROP;
  const catalog = masterConfig.archivedCatalog || DEFAULT_ARCHIVED_CATALOG;
  const lookbookCards = catalog.cards || [];

  /* ---------- Slides ---------- */
  const setSlides = (next) => setMasterConfig((prev) => ({ ...prev, slides: next }));

  const handleSlideChange = (field, val) =>
    setMasterConfig((prev) => {
      const list = [...(prev.slides || DEFAULT_HERO_SLIDES)];
      if (list[selectedSlideIndex])
        list[selectedSlideIndex] = { ...list[selectedSlideIndex], [field]: val };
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
    if (slides.length <= 1) return addToast("The hero needs at least one slide.", "warning");
    setSlides(slides.filter((_, i) => i !== selectedSlideIndex));
    setSelectedSlideIndex((i) => Math.max(0, Math.min(i, slides.length - 2)));
  };

  const handleMoveSlide = (dir) => {
    const to = selectedSlideIndex + dir;
    if (to < 0 || to >= slides.length) return;
    setSlides(moveItem(slides, selectedSlideIndex, to));
    setSelectedSlideIndex(to);
  };

  /* ---------- Side card ---------- */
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

  /* ---------- Lookbook ---------- */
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

  /* ---------- Save / reset ---------- */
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
      !window.confirm("Reset hero slides, the side card and the lookbook to the default content?")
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
    <div className="w-full space-y-4 pb-28">
      {/* Tabs + publish bar */}
      <div className="flex flex-col gap-3 rounded-[28px] bg-white p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="hide-scrollbar flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${
                activeTab === id ? "bg-ink text-white" : "text-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 px-1 sm:px-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-sm font-bold text-muted transition hover:bg-canvas hover:text-ink"
            title="Reset to default content"
          >
            <RotateCcw size={14} />
            <span className="hidden md:inline">Defaults</span>
          </button>
        </div>
      </div>

      {/* ---------------- Slides ---------------- */}
      {activeTab === "slides" && (
        <>
          <LivePreview
            note={`Slide ${selectedSlideIndex + 1} of ${slides.length} — the homepage rotates them every 6.5s`}
          >
            <Hero key={selectedSlideIndex} config={{ ...masterConfig, slides: [activeSlide] }} />
          </LivePreview>

          <div className="grid items-start gap-4 lg:grid-cols-[260px_1fr]">
            <Panel title="Slides" description="Reorder with the arrows on the right.">
              <div className="space-y-1.5">
                {slides.map((s, i) => (
                  <button
                    key={s.id || i}
                    type="button"
                    onClick={() => setSelectedSlideIndex(i)}
                    className={`flex w-full items-center gap-3 rounded-[20px] p-2 text-left transition ${
                      i === selectedSlideIndex ? "bg-ink text-white" : "hover:bg-canvas"
                    }`}
                  >
                    <span className="grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#ece6dc]">
                      <img
                        src={formatHeroImageUrl(s.image) || "/models/model1.png"}
                        alt=""
                        className="h-full w-full object-contain object-bottom"
                      />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-[11px] font-bold ${i === selectedSlideIndex ? "text-white/60" : "text-muted"}`}
                      >
                        Slide {i + 1}
                      </span>
                      <span className="line-clamp-2 text-sm font-bold leading-tight">
                        {s.title || "Untitled"}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddSlide}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-ink/25 py-2.5 text-sm font-bold transition hover:border-ink hover:bg-canvas"
              >
                <Plus size={15} /> Add slide
              </button>
            </Panel>

            <Panel
              title={`Edit slide ${selectedSlideIndex + 1}`}
              description="Capitalised text is softened to title case on the storefront."
              actions={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move slide earlier"
                    onClick={() => handleMoveSlide(-1)}
                    disabled={selectedSlideIndex === 0}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
                  >
                    <ArrowLeft size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move slide later"
                    onClick={() => handleMoveSlide(1)}
                    disabled={selectedSlideIndex === slides.length - 1}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
                  >
                    <ArrowRight size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveSlide}
                    className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-red-600 transition hover:bg-blush"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Badge" hint="Black pill above the title">
                  <input
                    className={inputCls}
                    value={activeSlide.badge || ""}
                    onChange={(e) => handleSlideChange("badge", e.target.value)}
                    placeholder="e.g. Drop 04 – 2026"
                  />
                </Field>
                <Field label="Tag" hint="Light pill next to the badge">
                  <input
                    className={inputCls}
                    value={activeSlide.tag || ""}
                    onChange={(e) => handleSlideChange("tag", e.target.value)}
                    placeholder="e.g. Oversized fit"
                  />
                </Field>
                <Field
                  label="Title"
                  count={(activeSlide.title || "").length}
                  max={34}
                  hint="Up to ~34 characters shows at full size; longer titles shrink automatically."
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
                  max={110}
                  hint="Shows up to 3 lines."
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
                    placeholder="Shop the drop"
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
                    label="Model image"
                    value={activeSlide.image}
                    onChange={(v) => handleSlideChange("image", v)}
                    presets={MODEL_PRESETS}
                  />
                  <p className="mt-2 text-xs text-muted">
                    Use a cut-out PNG with a transparent background. It fills the full height of the
                    right side.
                  </p>
                </div>
              </div>
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- Side card ---------------- */}
      {activeTab === "side" && (
        <>
          <LivePreview note="The dark card under the hero slider">
            <Hero config={{ ...masterConfig, slides: [slides[0] || {}] }} />
          </LivePreview>

          <div className="grid items-start gap-4 lg:grid-cols-[1fr_340px]">
            <Panel
              title="Side card"
              description="Feature a product or a collection next to the sale card."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tag" hint="Top-left pill">
                  <input
                    className={inputCls}
                    value={tactical.tag || ""}
                    onChange={(e) => handleTacticalChange("tag", e.target.value)}
                    placeholder="Trending cargo"
                  />
                </Field>
                <Field label="Small line above title">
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
                <Field label="Price (₹)" hint="Leave empty to hide the price">
                  <input
                    type="number"
                    min="0"
                    className={inputCls}
                    value={tactical.price || ""}
                    onChange={(e) => handleTacticalChange("price", e.target.value)}
                  />
                </Field>
                <Field label="Original price (₹)" hint="Shown struck through if higher">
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
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products…"
                  className={`${inputCls} rounded-full pl-11`}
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
                      className={`flex w-full items-center gap-3 rounded-[18px] p-2 text-left transition ${selected ? "bg-ink text-white" : "hover:bg-canvas"}`}
                    >
                      <span className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-[#ece6dc]">
                        {v.images?.[0] && (
                          <img
                            src={resolveImage(v.images[0])}
                            alt=""
                            className="h-full w-full object-cover object-top"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{p.name}</span>
                        <span
                          className={`text-xs font-semibold ${selected ? "text-white/60" : "text-muted"}`}
                        >
                          ₹{v.isSale && v.salePrice ? v.salePrice : v.price || 0}
                        </span>
                      </span>
                      {selected && <Check size={16} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- Lookbook ---------------- */}
      {activeTab === "lookbook" && (
        <>
          <LivePreview note={`Homepage shows the first ${LOOKBOOK_VISIBLE} cards`}>
            <Lookbook catalog={catalog} />
          </LivePreview>

          <Panel
            title="Section heading"
            description="The heading reads: [title] [highlighted word]."
            actions={
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(LOOKBOOK_PRESETS).map(([key, p]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleApplyPreset(key)}
                    className="rounded-full border border-line px-3.5 py-2 text-xs font-bold transition hover:border-ink"
                  >
                    Load “{p.label}”
                  </button>
                ))}
              </div>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Small label">
                <input
                  className={inputCls}
                  value={catalog.campaignTag || ""}
                  onChange={(e) => handleLookbookMetaChange("campaignTag", e.target.value)}
                  placeholder="Lookbook"
                />
              </Field>
              <Field label="Title">
                <input
                  className={inputCls}
                  value={catalog.sectionTitle || ""}
                  onChange={(e) => handleLookbookMetaChange("sectionTitle", e.target.value)}
                  placeholder="This season’s"
                />
              </Field>
              <Field label="Highlighted word" hint="Orange italic">
                <input
                  className={inputCls}
                  value={catalog.sectionSubtitle || ""}
                  onChange={(e) => handleLookbookMetaChange("sectionSubtitle", e.target.value)}
                  placeholder="looks"
                />
              </Field>
              <Field label="“See the archive” link">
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
              const hidden = i >= LOOKBOOK_VISIBLE;
              return (
                <Panel
                  key={card.id || i}
                  className={hidden ? "opacity-70" : ""}
                  title={`Card ${i + 1}`}
                  description={
                    hidden
                      ? `Hidden — only the first ${LOOKBOOK_VISIBLE} show on the homepage`
                      : "Visible on the homepage"
                  }
                  actions={
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Move card up"
                        onClick={() => setCards(moveItem(lookbookCards, i, i - 1))}
                        disabled={i === 0}
                        className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Move card down"
                        onClick={() => setCards(moveItem(lookbookCards, i, i + 1))}
                        disabled={i === lookbookCards.length - 1}
                        className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove card"
                        onClick={() => handleRemoveCard(i)}
                        className="grid h-9 w-9 place-items-center rounded-full text-red-600 transition hover:bg-blush"
                      >
                        <Trash2 size={15} />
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
                    <Field label="Description" hint="Up to 2 lines" className="sm:col-span-2">
                      <input
                        className={inputCls}
                        value={card.subtitle || ""}
                        onChange={(e) => handleCardChange(i, "subtitle", e.target.value)}
                      />
                    </Field>
                    <Field label="Corner badge">
                      <input
                        className={inputCls}
                        value={card.badgeLeft || ""}
                        onChange={(e) => handleCardChange(i, "badgeLeft", e.target.value)}
                        placeholder="Look 01"
                      />
                    </Field>
                    <Field label="Button text">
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
                        label="Photo (portrait works best)"
                        fit="cover"
                        value={card.image}
                        onChange={(v) => handleCardChange(i, "image", v)}
                      />
                    </div>
                  </div>
                </Panel>
              );
            })}
            <button
              type="button"
              onClick={handleAddCard}
              className="flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-[28px] border-2 border-dashed border-ink/15 text-sm font-bold text-muted transition hover:border-ink hover:text-ink"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white">
                <Plus size={18} />
              </span>
              Add a card
            </button>
          </div>
        </>
      )}

      {/* Floating publish bar */}
      <div className="fixed inset-x-3 bottom-3 z-40 md:left-[292px] md:right-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-[0_20px_50px_-15px_rgba(20,20,20,0.5)]">
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${dirty ? "bg-butter" : "bg-green-400"}`}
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
                className="rounded-full px-4 py-2.5 text-sm font-bold text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold transition hover:bg-brand-dark disabled:bg-white/10 disabled:text-white/50"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
              {saving ? "Publishing…" : "Publish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroShowcaseEdit;
