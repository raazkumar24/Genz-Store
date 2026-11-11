import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Image as ImageIcon,
  Layers,
  Link as LinkIcon,
  PenLine,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  createCollection,
  deleteCollection,
  fetchAllCollections,
  resetDefaultCollections,
  updateCollection,
} from "../services/collectionService";
import { formatHeroImageUrl } from "../services/heroShowcaseService";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";

// Mirrors the storefront "Shop by vibe" grid: first 5 active collections, toned by position
const HOMEPAGE_SLOTS = 5;
const TONES = ["bg-cloud", "bg-lilac", "bg-mint", "bg-butter", "bg-blush"];

const inputCls =
  "w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm font-semibold placeholder:font-medium placeholder:text-muted/80 focus:border-ink focus:bg-white focus:outline-none";

const previewSrc = (src) => (!src ? "" : src.startsWith("blob:") ? src : formatHeroImageUrl(src));

/** Same look as a storefront collection tile. */
const Tile = ({ name, subtitle, image, tone, big, className = "" }) => (
  <div className={`relative overflow-hidden rounded-[24px] ${tone} ${className}`}>
    {image ? (
      <img src={previewSrc(image)} alt="" className="absolute inset-0 h-full w-full object-cover" />
    ) : (
      <span className="absolute inset-0 grid place-items-center text-ink/30">
        <ImageIcon size={28} />
      </span>
    )}
    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
      <div className="min-w-0">
        {subtitle && <p className="truncate text-xs font-semibold text-white/75">{subtitle}</p>}
        <p
          className={`break-words font-display font-extrabold leading-none tracking-tight ${big ? "text-3xl" : "text-2xl"}`}
        >
          {name || "Collection name"}
        </p>
      </div>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink">
        <ArrowUpRight size={16} />
      </span>
    </div>
  </div>
);

const CollectionsEdit = () => {
  const { products } = useProducts();
  const { addToast } = useToast();

  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [collectionToDelete, setCollectionToDelete] = useState(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [link, setLink] = useState("");
  const [bgColor, setBgColor] = useState("bg-[#e0f2fe]");
  const [order, setOrder] = useState(0);
  const [imageMode, setImageMode] = useState("file"); // "file" | "url"
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const loadCollections = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAllCollections();
      setCollections(data);
    } catch (err) {
      console.error(err);
      addToast("Failed to load collections", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  // Map product counts to each collection
  const collectionProductCounts = useMemo(() => {
    const counts = {};
    (products || []).forEach((p) => {
      const cols = Array.isArray(p.collection)
        ? p.collection
        : typeof p.collection === "string"
          ? p.collection.split(",")
          : [];

      cols.forEach((c) => {
        const key = c.trim().toLowerCase();
        if (key) {
          counts[key] = (counts[key] || 0) + 1;
        }
      });
    });
    return counts;
  }, [products]);

  // Filtered collections
  const filteredCollections = useMemo(() => {
    let list = [...collections];
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.subtitle?.toLowerCase().includes(q) ||
          c.slug?.toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    return list;
  }, [collections, searchTerm]);

  // Homepage slot (1-5) for each collection, matching the storefront ordering
  const homepageSlot = useMemo(() => {
    const map = {};
    [...collections]
      .filter((c) => c.isActive !== false)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
      .slice(0, HOMEPAGE_SLOTS)
      .forEach((c, i) => {
        map[c._id] = i;
      });
    return map;
  }, [collections]);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSubtitle("");
    setLink("");
    setBgColor("bg-[#e0f2fe]");
    setOrder(collections.length + 1);
    setImageMode("file");
    setImageUrl("");
    setImageFile(null);
    setImagePreview("");
    setIsModalOpen(true);
  };

  const openEditModal = (col) => {
    setEditingId(col._id);
    setName(col.name || "");
    setSlug(col.slug || "");
    setSubtitle(col.subtitle || "");
    setLink(col.link || "");
    setBgColor(col.bgColor || "bg-[#e0f2fe]");
    setOrder(col.order || 0);
    setImageMode(col.image?.startsWith("http") || col.image?.startsWith("/") ? "url" : "file");
    setImageUrl(col.image || "");
    setImageFile(null);
    setImagePreview(col.image || "");
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleNameChange = (val) => {
    setName(val);
    if (!editingId) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setSlug(autoSlug);
      setLink(`/collections/${autoSlug}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast("Please enter a collection name", "error");
      return;
    }

    if (imageMode === "url" && !imageUrl.trim() && !editingId) {
      addToast("Please enter an image URL", "error");
      return;
    }

    if (imageMode === "file" && !imageFile && !editingId) {
      addToast("Please select an image file to upload", "error");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", name);
      formData.append(
        "slug",
        slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, ""),
      );
      formData.append("subtitle", subtitle);
      formData.append(
        "link",
        link || `/collections/${slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      );
      formData.append("bgColor", bgColor);
      formData.append("order", order);

      if (imageMode === "file" && imageFile) {
        formData.append("image", imageFile);
      } else if (imageMode === "url" && imageUrl) {
        formData.append("image", imageUrl);
      }

      if (editingId) {
        await updateCollection(editingId, formData);
        addToast(`Collection "${name}" updated successfully!`, "success");
      } else {
        await createCollection(formData);
        addToast(`Collection "${name}" created successfully!`, "success");
      }

      setIsModalOpen(false);
      loadCollections();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.message || "Failed to save collection", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!collectionToDelete) return;
    try {
      await deleteCollection(collectionToDelete._id);
      addToast(`Collection "${collectionToDelete.name}" deleted`, "success");
      setCollectionToDelete(null);
      loadCollections();
    } catch (err) {
      console.error(err);
      addToast("Failed to delete collection", "error");
    }
  };

  const handleResetDefaults = async () => {
    try {
      setLoading(true);
      await resetDefaultCollections();
      addToast("Collections reset to default store configuration!", "success");
      setIsResetConfirmOpen(false);
      loadCollections();
    } catch (err) {
      console.error(err);
      addToast("Failed to reset collections", "error");
    } finally {
      setLoading(false);
    }
  };

  const modalSlot = editingId != null ? homepageSlot[editingId] : undefined;

  return (
    <div className="w-full space-y-4 pb-16">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-[28px] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search name, subtitle or slug…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full border border-line bg-canvas py-2.5 pl-11 pr-10 text-sm font-semibold placeholder:font-medium placeholder:text-muted focus:border-ink focus:bg-white focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchTerm("")}
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-muted transition hover:bg-canvas hover:text-ink"
          >
            <RotateCcw size={15} />
            Defaults
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand"
          >
            <Plus size={16} />
            Add collection
          </button>
        </div>
      </div>

      {/* How it shows on the storefront */}
      <div className="flex items-start gap-3 rounded-[24px] bg-butter px-5 py-4 text-sm">
        <Layers size={18} className="mt-0.5 shrink-0" />
        <p>
          The homepage <b>“Shop by vibe”</b> grid shows the <b>first {HOMEPAGE_SLOTS}</b>{" "}
          collections by display order. <b>#1</b> gets the large tile. Every collection also has its
          own page at its link.
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[340px] animate-pulse rounded-[28px] bg-white" />
          ))}
        </div>
      ) : filteredCollections.length === 0 ? (
        <div className="rounded-[28px] bg-white px-6 py-16 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lilac">
            <Layers size={24} />
          </span>
          <p className="mt-4 font-display text-2xl font-extrabold tracking-tight">
            {searchTerm ? "Nothing matches" : "No collections yet"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {searchTerm ? "Try a different search." : "Create your first collection tile."}
          </p>
          {!searchTerm && (
            <button
              type="button"
              onClick={openAddModal}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-brand"
            >
              <Plus size={16} /> Add collection
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCollections.map((col) => {
            const slot = homepageSlot[col._id];
            const onHome = slot !== undefined;
            const count =
              collectionProductCounts[col.slug?.toLowerCase()] ||
              collectionProductCounts[col.name?.toLowerCase()] ||
              0;
            return (
              <article key={col._id} className="flex flex-col rounded-[28px] bg-white p-2">
                <div className="relative">
                  <Tile
                    name={col.name}
                    subtitle={col.subtitle}
                    image={col.image}
                    tone={onHome ? TONES[slot % TONES.length] : "bg-canvas"}
                    big={slot === 0}
                    className="h-56"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                      onHome ? "bg-white text-ink" : "bg-ink/70 text-white backdrop-blur"
                    }`}
                  >
                    {onHome ? `#${slot + 1} on homepage` : "Not on homepage"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-extrabold tracking-[-0.02em]">
                        {col.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold text-muted">
                        <LinkIcon size={12} />
                        {col.link || `/collections/${col.slug}`}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-canvas px-2.5 py-1 text-xs font-bold">
                      Order {col.order ?? 0}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-muted">
                    {count} {count === 1 ? "product" : "products"} tagged
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(col)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand"
                    >
                      <PenLine size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${col.name}`}
                      onClick={() => setCollectionToDelete(col)}
                      className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-blush hover:bg-blush hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit / create modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => !saving && setIsModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-white sm:rounded-[28px]"
          >
            <div className="flex items-center justify-between gap-4 px-6 pb-2 pt-6">
              <h3 className="font-display text-2xl font-extrabold tracking-[-0.03em]">
                {editingId ? "Edit collection" : "New collection"}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setIsModalOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full bg-canvas hover:bg-line"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid flex-1 gap-6 overflow-y-auto px-6 py-4 md:grid-cols-[1fr_300px]">
              <div className="space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-bold">Name *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Oversized tees"
                    className={inputCls}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-bold">Subtitle</span>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Relaxed fit"
                    className={inputCls}
                  />
                  <span className="mt-1 block text-xs text-muted">Small line above the name.</span>
                </label>
                <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-bold">Link</span>
                    <input
                      type="text"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="/collections/oversized-tees"
                      className={inputCls}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-bold">Order</span>
                    <input
                      type="number"
                      value={order}
                      onChange={(e) => setOrder(e.target.value)}
                      className={inputCls}
                    />
                  </label>
                </div>
                <p className="-mt-2 text-xs text-muted">
                  Lower order shows first. Products appear here when tagged with “{slug || "slug"}”.
                </p>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="text-sm font-bold">Image *</span>
                    <div className="flex rounded-full bg-canvas p-1 text-xs font-bold">
                      {[
                        ["file", "Upload"],
                        ["url", "URL"],
                      ].map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setImageMode(mode)}
                          className={`rounded-full px-3 py-1 transition ${
                            imageMode === mode ? "bg-white shadow-sm" : "text-muted"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {imageMode === "file" ? (
                    <label className="relative flex cursor-pointer flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-line bg-canvas px-4 py-7 text-center transition hover:border-ink/40">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                      <Upload size={22} className="text-muted" />
                      <span className="mt-2 text-sm font-bold">
                        {imageFile ? imageFile.name : "Click or drop an image"}
                      </span>
                      <span className="text-xs text-muted">
                        PNG, JPG or WEBP — portrait or square works best
                      </span>
                    </label>
                  ) : (
                    <input
                      type="url"
                      placeholder="https://… or /models/model1.png"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      className={inputCls}
                    />
                  )}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-sm font-bold">Preview</p>
                <Tile
                  name={name}
                  subtitle={subtitle}
                  image={imagePreview}
                  tone={TONES[(modalSlot ?? 0) % TONES.length]}
                  big
                  className="h-80"
                />
                <p className="mt-2 text-xs text-muted">
                  {modalSlot !== undefined
                    ? `Currently #${modalSlot + 1} on the homepage.`
                    : "Shown on the homepage if it’s within the first 5 by order."}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-bold hover:border-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-ink px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand disabled:opacity-50"
              >
                {saving ? "Saving…" : editingId ? "Save changes" : "Create collection"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete confirmation */}
      {collectionToDelete && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-[28px] bg-white p-6 sm:rounded-[28px] sm:p-7">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-blush text-red-600">
              <Trash2 size={22} />
            </span>
            <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em]">
              Delete this collection?
            </h3>
            <p className="mt-1 text-sm text-muted">
              <b className="text-ink">{collectionToDelete.name}</b> will be removed. Products stay
              in your catalog.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCollectionToDelete(null)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-bold hover:border-ink"
              >
                Keep it
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset defaults confirmation */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-[28px] bg-white p-6 sm:rounded-[28px] sm:p-7">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-butter">
              <AlertTriangle size={22} />
            </span>
            <h3 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em]">
              Reset to default collections?
            </h3>
            <p className="mt-1 text-sm text-muted">
              Your custom collections will be replaced with the store’s default set.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-bold hover:border-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-brand"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectionsEdit;
