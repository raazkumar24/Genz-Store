import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import { createProduct, updateProduct } from "../services/productService";
import { useToast } from "../context/ToastContext";
import { resolveImage } from "../utils/product";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  Layers,
  Loader2,
  Package,
  Plus,
  Save,
  Scissors,
  SlidersHorizontal,
  Tag,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

const PREDEFINED_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "Free Size"];

const POPULAR_COLLECTION_TAGS = [
  "Oversized Tees",
  "Hoodies",
  "Cargos",
  "Streetwear",
  "Trending",
  "Winter Drop",
  "Summer Essentials",
  "Graphic Tees",
  "Acid Wash",
  "Solid Basics",
];

const POPULAR_COLOR_PRESETS = [
  { name: "Black", hex: "#111111" },
  { name: "White", hex: "#ffffff" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Grey", hex: "#6b7280" },
  { name: "Red", hex: "#ef4444" },
  { name: "Green", hex: "#4d7c0f" },
  { name: "Orange", hex: "#f97316" },
  { name: "Beige", hex: "#d4b996" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Yellow", hex: "#eab308" },
  { name: "Pink", hex: "#ec4899" },
];

const SPEC_PRESETS = [
  { key: "Fabric", placeholder: "100% Combed Cotton / French Terry" },
  { key: "GSM", placeholder: "240 GSM Heavyweight" },
  { key: "Fit", placeholder: "Relaxed Oversized Boxy Fit" },
  { key: "Neck", placeholder: "Ribbed Crew Neck" },
  { key: "Sleeve", placeholder: "Half Sleeve / Drop Shoulder" },
  { key: "Care", placeholder: "Machine wash cold inside out" },
  { key: "Origin", placeholder: "Crafted in India" },
];

const MATERIAL_PRESETS = [
  "100% Combed Cotton",
  "French Terry Cotton",
  "Heavyweight Fleece",
  "Cotton Silk",
  "Pure Silk",
  "Acid Wash Vintage Cotton",
  "Linen Blend",
  "Cotton Twill",
  "Ripstop Fabric",
  "Raw Denim",
  "Poly-Cotton Blend",
];

const FIT_PRESETS = [
  "Boxy Fit",
  "Oversized Fit",
  "Straight Fit",
  "Loose Fit",
  "Relaxed Fit",
  "Slouchy Drop Shoulder",
  "Regular Fit",
  "Slim Fit",
  "Baggy Skate Fit",
  "Tactical Cargo Fit",
];

const GSM_PRESETS = ["240 GSM", "280 GSM", "320 GSM", "380 GSM", "400 GSM", "180 GSM"];

const inputCls =
  "w-full rounded-[16px] bg-canvas px-4 py-2.5 text-sm font-medium text-ink ring-1 ring-black/5 placeholder:text-muted/70 focus:bg-white focus:outline-none focus:ring-ink";

const labelCls = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted";

const SectionCard = ({ icon: Icon, iconTone = "bg-canvas text-ink", title, subtitle, action, children }) => (
  <section className="space-y-5 rounded-[26px] bg-white p-5 ring-1 ring-black/5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <div className="flex items-center gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${iconTone}`}>
          <Icon size={17} />
        </span>
        <div>
          <h3 className="text-lg font-bold tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

const ProductEdit = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { getProductById, replaceProduct, addProduct } = useProducts();
  const { addToast } = useToast();

  const isNewProduct = !productId;
  const product = isNewProduct ? null : getProductById(productId);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    gender: "Men",
    category: "",
    collection: "",
    brand: "Fastion Originals",
    topHighlights: "",
    itemDetails: "",
    material: "100% Combed Cotton",
    fit: "Oversized Fit",
    gsm: "280 GSM",
  });

  const [variants, setVariants] = useState([
    {
      size: "S, M, L, XL",
      color: "Jet Black",
      stock: 50,
      price: 999,
      salePrice: 799,
      isSale: true,
      isTrending: false,
      isNewArrival: true,
      keywords: "",
      images: [],
      imageFiles: [],
    },
  ]);

  const [specifications, setSpecifications] = useState([
    { key: "Fabric", value: "100% Heavyweight Cotton" },
    { key: "GSM", value: "240 GSM" },
    { key: "Fit", value: "Oversized Fit" },
  ]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeImageModalVariantIndex, setActiveImageModalVariantIndex] = useState(null);

  useEffect(() => {
    if (isNewProduct || !product) return;

    setFormData({
      name: product.name || "",
      description: product.description || "",
      gender: product.gender || "Men",
      category: Array.isArray(product.category)
        ? product.category.join(", ")
        : product.category || "",
      collection: Array.isArray(product.collection)
        ? product.collection.join(", ")
        : product.collection || "",
      brand: product.brand || "Fastion Originals",
      topHighlights: product.productDetails?.topHighlights?.join("\n") || "",
      itemDetails: product.productDetails?.itemDetails || "",
      material:
        product.material ||
        product.productDetails?.material ||
        product.productDetails?.specifications?.find((s) => s.key?.toLowerCase() === "fabric")
          ?.value ||
        "",
      fit:
        product.fit ||
        product.productDetails?.fit ||
        product.productDetails?.specifications?.find((s) => s.key?.toLowerCase() === "fit")
          ?.value ||
        "",
      gsm:
        product.gsm ||
        product.productDetails?.gsm ||
        product.productDetails?.specifications?.find((s) => s.key?.toLowerCase() === "gsm")
          ?.value ||
        "",
    });

    if (product.variants && product.variants.length > 0) {
      setVariants(
        product.variants.map((v) => ({
          ...v,
          imageFiles: [],
          stock: v.stock ?? 0,
          price: v.price ?? 0,
          salePrice: v.salePrice ?? 0,
        })),
      );
    }

    setSpecifications(
      product.productDetails?.specifications?.length > 0
        ? product.productDetails.specifications
        : [
            { key: "Fabric", value: "" },
            { key: "Fit", value: "" },
          ],
    );
  }, [product, isNewProduct]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((curr) => ({
      ...curr,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleCollectionTag = (tag) => {
    const currentTags = (formData.collection || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const nextTags = currentTags.includes(tag)
      ? currentTags.filter((t) => t !== tag)
      : [...currentTags, tag];
    setFormData((curr) => ({ ...curr, collection: nextTags.join(", ") }));
  };

  const syncSpec = (keys, fallbackKey, val) => {
    if (!val) return;
    setSpecifications((prev) => {
      const exists = prev.find((s) => keys.includes(s.key.toLowerCase()));
      if (exists) {
        return prev.map((s) =>
          keys.includes(s.key.toLowerCase()) ? { ...s, value: val } : s,
        );
      }
      return [...prev, { key: fallbackKey, value: val }];
    });
  };

  const handleSelectMaterial = (mat) => {
    setFormData((prev) => ({ ...prev, material: mat }));
    syncSpec(["fabric", "material"], "Fabric", mat);
  };

  const handleSelectFit = (fit) => {
    setFormData((prev) => ({ ...prev, fit }));
    syncSpec(["fit", "silhouette"], "Fit", fit);
  };

  const handleSelectGsm = (gsm) => {
    setFormData((prev) => ({ ...prev, gsm }));
    syncSpec(["gsm", "weight"], "GSM", gsm);
  };

  const handleVariantChange = (index, field, value, type = "text") => {
    setVariants((prev) => {
      const updated = [...prev];
      if (type === "checkbox") {
        updated[index][field] = value;
      } else if (field === "stock" || field === "price" || field === "salePrice") {
        updated[index][field] = value === "" ? "" : Number(value);
      } else {
        updated[index][field] = value;
      }
      return updated;
    });
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        size: "S, M, L, XL",
        color: "",
        stock: 20,
        price: prev[prev.length - 1]?.price || 999,
        salePrice: prev[prev.length - 1]?.salePrice || "",
        isSale: prev[prev.length - 1]?.isSale || false,
        isTrending: false,
        isNewArrival: false,
        keywords: "",
        images: [],
        imageFiles: [],
      },
    ]);
  };

  const duplicateVariant = (index) => {
    const target = variants[index];
    setVariants((prev) => [
      ...prev,
      {
        ...target,
        color: target.color ? `${target.color} (Copy)` : "New Color",
        images: [...(target.images || [])],
        imageFiles: [],
      },
    ]);
    addToast(`Duplicated Variant #${index + 1}`, "info");
  };

  const removeVariant = (indexToRemove) => {
    if (variants.length <= 1) {
      addToast("At least one product variant is required.", "error");
      return;
    }
    setVariants((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const setQuickSizes = (variantIndex, sizeOption) => {
    let sizes = "";
    if (sizeOption === "all") sizes = PREDEFINED_SIZES.join(", ");
    else if (sizeOption === "standard") sizes = "S, M, L, XL";
    else if (sizeOption === "plus") sizes = "XL, XXL, 3XL";
    handleVariantChange(variantIndex, "size", sizes);
  };

  const handleSpecChange = (index, field, value) => {
    setSpecifications((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const addSpec = (key = "", value = "") => {
    setSpecifications((prev) => [...prev, { key, value }]);
  };

  const removeSpec = (indexToRemove) => {
    setSpecifications((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const summary = useMemo(() => {
    let totalStock = 0;
    let minPrice = Infinity;
    let maxPrice = 0;

    variants.forEach((v) => {
      totalStock += Number(v.stock) || 0;
      const effectivePrice =
        v.isSale && Number(v.salePrice) > 0 ? Number(v.salePrice) : Number(v.price) || 0;
      if (effectivePrice < minPrice) minPrice = effectivePrice;
      if (effectivePrice > maxPrice) maxPrice = effectivePrice;
    });

    if (minPrice === Infinity) minPrice = 0;
    return { totalStock, minPrice, maxPrice };
  }, [variants]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    if (!formData.name.trim()) {
      setError("Product Name is required.");
      setSaving(false);
      return;
    }
    if (variants.length === 0) {
      setError("Please add at least one variant.");
      setSaving(false);
      return;
    }

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v.size) {
        setError(`Variant #${i + 1} requires at least one size.`);
        setSaving(false);
        return;
      }
      if (!v.color || !v.color.trim()) {
        setError(`Variant #${i + 1} requires a colour/shade.`);
        setSaving(false);
        return;
      }
      if (v.price === undefined || v.price === "" || Number(v.price) <= 0) {
        setError(`Variant #${i + 1} (${v.color || "Unnamed"}) requires a valid price.`);
        setSaving(false);
        return;
      }
      if (v.stock === undefined || v.stock === "" || Number(v.stock) < 0) {
        setError(`Variant #${i + 1} (${v.color || "Unnamed"}) requires a valid stock count.`);
        setSaving(false);
        return;
      }
    }

    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("description", formData.description || formData.itemDetails || formData.name);
      payload.append("gender", formData.gender);
      if (formData.brand) payload.append("brand", formData.brand);
      if (formData.material) payload.append("material", formData.material);
      if (formData.fit) payload.append("fit", formData.fit);
      if (formData.gsm) payload.append("gsm", formData.gsm);

      if (formData.category) {
        const categoryArray = formData.category
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);
        payload.append("category", JSON.stringify(categoryArray));
      }

      if (formData.collection) {
        const collectionArray = formData.collection
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);
        payload.append("collection", JSON.stringify(collectionArray));
      }

      const topHighlightsArray = formData.topHighlights
        .split("\n")
        .map((h) => h.trim())
        .filter(Boolean);

      const productDetails = {
        topHighlights: topHighlightsArray,
        specifications: specifications.filter((s) => s.key.trim() !== "" && s.value.trim() !== ""),
        material: formData.material,
        fit: formData.fit,
        gsm: formData.gsm,
        itemDetails: formData.itemDetails,
      };
      payload.append("productDetails", JSON.stringify(productDetails));

      const variantsForJson = variants.map((v) => {
        const { imageFiles: _imageFiles, image: _image, imageFile: _imageFile, ...rest } = v;
        if (typeof rest.keywords === "string") {
          rest.keywords = rest.keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean);
        }
        rest.salePrice = rest.salePrice === "" ? 0 : Number(rest.salePrice);
        rest.stock = Number(rest.stock) || 0;
        rest.price = Number(rest.price) || 0;
        return rest;
      });
      payload.append("variants", JSON.stringify(variantsForJson));

      variants.forEach((v, index) => {
        if (v.imageFiles && v.imageFiles.length > 0) {
          v.imageFiles.forEach((file) => {
            payload.append(`variantImage_${index}`, file);
          });
        }
      });

      if (isNewProduct) {
        const response = await createProduct(payload);
        const createdProduct = response?.product || response;
        if (createdProduct) addProduct(createdProduct);
        addToast(`Drop "${formData.name}" created successfully!`, "package", {
          duration: 5000,
          title: "Product Created",
          icon: "package",
        });
        window.dispatchEvent(new CustomEvent("catalogUpdated"));
        navigate("/admin/products");
      } else {
        const response = await updateProduct(productId, payload);
        const updatedProduct = response?.product || response;
        if (updatedProduct) replaceProduct(updatedProduct);
        addToast(`Drop "${formData.name}" updated successfully!`, "package", {
          duration: 5000,
          title: "Product Updated",
          icon: "package",
        });
        window.dispatchEvent(new CustomEvent("catalogUpdated"));
        navigate("/admin/products");
      }
    } catch (submitError) {
      console.error("Product save failed:", submitError);
      const data = submitError.response?.data;
      const errorMessage =
        data?.error ||
        data?.message ||
        "Failed to save product. Please verify inputs and network connection.";
      setError(errorMessage);
      addToast(errorMessage, "error", { title: "Update Failed", duration: 6000 });
    } finally {
      setSaving(false);
    }
  };

  if (!isNewProduct && !product) {
    return (
      <div className="mx-auto mt-8 flex max-w-lg flex-col items-center rounded-[26px] bg-white p-10 text-center font-outfit ring-1 ring-black/5">
        <span className="grid size-16 place-items-center rounded-full bg-blush">
          <Package size={26} />
        </span>
        <h2 className="mt-4 text-3xl tracking-tight">
          <span className="font-light">Product not </span>
          <span className="font-bold uppercase">found</span>
        </h2>
        <p className="mt-2 text-sm text-muted">
          This product doesn’t exist or may have been deleted.
        </p>
        <Link
          to="/admin/products"
          className="mt-6 rounded-full bg-ink px-6 py-3 text-xs font-semibold text-white transition hover:bg-brand"
        >
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 pb-28 font-outfit">
      {/* Header bar */}
      <div className="flex flex-col gap-3 rounded-[26px] bg-white p-3 ring-1 ring-black/5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/admin/products"
            aria-label="Back to products"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas transition hover:bg-ink hover:text-white"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              {isNewProduct ? "New product" : `Editing #${productId?.slice(-6)}`}
            </p>
            <p className="truncate text-lg font-bold tracking-tight">
              {formData.name || (isNewProduct ? "Untitled drop" : "Product")}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <span className="rounded-full bg-mint px-4 py-2 text-xs font-semibold tabular-nums">
            {summary.totalStock} units
          </span>
          <span className="rounded-full bg-butter px-4 py-2 text-xs font-semibold tabular-nums">
            {summary.minPrice === summary.maxPrice
              ? `₹${summary.minPrice}`
              : `₹${summary.minPrice} – ₹${summary.maxPrice}`}
          </span>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-3 rounded-[20px] bg-blush p-4 text-xs font-semibold text-red-900 ring-1 ring-black/5">
          <AlertCircle size={18} className="shrink-0 text-red-600" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => setError("")}
            className="grid size-7 place-items-center rounded-full bg-white/70 text-red-700 hover:bg-white"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Main 2-Col Area */}
          <div className="space-y-5 lg:col-span-2">
            {/* Core Details */}
            <SectionCard
              icon={FileText}
              title="Drop essentials"
              subtitle="Product title, brand identity and customer-facing copy."
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelCls}>
                    Product Title <span className="text-brand">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Acid Wash Boxy Graphic Tee"
                    className={inputCls}
                    required
                  />
                </div>

                <div>
                  <label className={labelCls}>Brand / Label</label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="e.g. Fastion Originals"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Audience</label>
                  <div className="relative">
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className={`${inputCls} cursor-pointer appearance-none pr-10`}
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Unisex">Unisex</option>
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className={labelCls}>Description & story</label>
                  <textarea
                    name="itemDetails"
                    value={formData.itemDetails}
                    onChange={handleChange}
                    placeholder="Describe the silhouette, garment feel, stitching and style inspiration..."
                    rows={4}
                    className={`${inputCls} resize-y`}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelCls}>Key highlights (one per line)</label>
                  <textarea
                    name="topHighlights"
                    value={formData.topHighlights}
                    onChange={handleChange}
                    placeholder="100% Super Combed Heavyweight Cotton&#10;Ribbed Crew Neckline with Drop Shoulders&#10;Pre-shrunk to prevent shrinkage after wash"
                    rows={3}
                    className={`${inputCls} resize-y text-xs`}
                  />
                </div>
              </div>
            </SectionCard>

            {/* Material, Fit & GSM Presets */}
            <SectionCard
              icon={Scissors}
              iconTone="bg-butter text-ink"
              title="Material, fit & weight"
              subtitle="One-click presets automatically sync with product specifications."
            >
              {/* Material */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={labelCls}>
                    1. Material · <span className="text-brand">{formData.material || "None"}</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MATERIAL_PRESETS.map((mat) => {
                    const isSelected = formData.material?.toLowerCase() === mat.toLowerCase();
                    return (
                      <button
                        key={mat}
                        type="button"
                        onClick={() => handleSelectMaterial(mat)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          isSelected
                            ? "bg-ink text-white"
                            : "bg-canvas text-ink hover:bg-line"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        {mat}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={(e) => handleSelectMaterial(e.target.value)}
                  placeholder="Or enter custom material…"
                  className={inputCls}
                />
              </div>

              {/* Fit */}
              <div className="space-y-2.5 border-t border-line pt-4">
                <span className={labelCls}>
                  2. Fit · <span className="text-brand">{formData.fit || "None"}</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FIT_PRESETS.map((fit) => {
                    const isSelected = formData.fit?.toLowerCase() === fit.toLowerCase();
                    return (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => handleSelectFit(fit)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          isSelected
                            ? "bg-ink text-white"
                            : "bg-canvas text-ink hover:bg-line"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        {fit}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  name="fit"
                  value={formData.fit}
                  onChange={(e) => handleSelectFit(e.target.value)}
                  placeholder="Or enter custom fit…"
                  className={inputCls}
                />
              </div>

              {/* GSM */}
              <div className="space-y-2.5 border-t border-line pt-4">
                <span className={labelCls}>
                  3. Fabric weight · <span className="text-brand">{formData.gsm || "None"}</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {GSM_PRESETS.map((gsm) => {
                    const isSelected = formData.gsm?.toLowerCase() === gsm.toLowerCase();
                    return (
                      <button
                        key={gsm}
                        type="button"
                        onClick={() => handleSelectGsm(gsm)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          isSelected
                            ? "bg-ink text-white"
                            : "bg-canvas text-ink hover:bg-line"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        {gsm}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  name="gsm"
                  value={formData.gsm}
                  onChange={(e) => handleSelectGsm(e.target.value)}
                  placeholder="Or enter custom weight…"
                  className={inputCls}
                />
              </div>
            </SectionCard>

            {/* Specifications */}
            <SectionCard
              icon={SlidersHorizontal}
              iconTone="bg-lilac text-ink"
              title="Technical specifications"
              subtitle="Fabric weight, weave, fit silhouette and wash care."
              action={
                <button
                  type="button"
                  onClick={() => addSpec()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3.5 py-2 text-xs font-semibold transition hover:bg-ink hover:text-white"
                >
                  <Plus size={14} /> Add row
                </button>
              }
            >
              <div>
                <span className={labelCls}>Quick-fill presets</span>
                <div className="flex flex-wrap gap-1.5">
                  {SPEC_PRESETS.map((preset) => {
                    const alreadyExists = specifications.some(
                      (s) => s.key.toLowerCase() === preset.key.toLowerCase(),
                    );
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          if (!alreadyExists) addSpec(preset.key, preset.placeholder);
                        }}
                        disabled={alreadyExists}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          alreadyExists
                            ? "cursor-default bg-canvas text-muted/60"
                            : "bg-white text-ink ring-1 ring-black/10 hover:bg-ink hover:text-white"
                        }`}
                      >
                        + {preset.key}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                {specifications.map((spec, index) => (
                  <div
                    key={index}
                    className="flex flex-col items-stretch gap-2 rounded-[18px] bg-canvas p-2.5 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      value={spec.key}
                      onChange={(e) => handleSpecChange(index, "key", e.target.value)}
                      placeholder="Property (e.g. Fabric)"
                      className="w-full rounded-[12px] bg-white px-3 py-2 text-xs font-semibold text-ink ring-1 ring-black/5 focus:outline-none focus:ring-ink sm:w-1/3"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => handleSpecChange(index, "value", e.target.value)}
                      placeholder="Value (e.g. 100% French Terry Cotton)"
                      className="w-full rounded-[12px] bg-white px-3 py-2 text-xs font-medium text-ink ring-1 ring-black/5 focus:outline-none focus:ring-ink sm:flex-1"
                    />
                    {specifications.length > 1 && (
                      <button
                        type="button"
                        aria-label="Remove specification"
                        onClick={() => removeSpec(index)}
                        className="grid size-8 shrink-0 self-end place-items-center rounded-full text-muted transition hover:bg-blush hover:text-red-600 sm:self-auto"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* Right Sidebar: Tagging */}
          <div className="space-y-5 lg:col-span-1">
            <SectionCard
              icon={Tag}
              iconTone="bg-mint text-ink"
              title="Storefront tags"
              subtitle="Map drops into collections & search."
            >
              <div className="space-y-3">
                <label className={labelCls}>Collections assigned</label>
                <input
                  type="text"
                  name="collection"
                  value={formData.collection}
                  onChange={handleChange}
                  placeholder="e.g. Oversized Tees, Hoodies"
                  className={inputCls}
                />

                <div>
                  <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Tap to toggle tag
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_COLLECTION_TAGS.map((tag) => {
                      const isSelected = (formData.collection || "")
                        .split(",")
                        .map((t) => t.trim())
                        .includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleCollectionTag(tag)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                            isSelected
                              ? "bg-ink text-white"
                              : "bg-canvas text-ink/70 hover:bg-line hover:text-ink"
                          }`}
                        >
                          {isSelected ? `✓ ${tag}` : `+ ${tag}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-line pt-4">
                <label className={labelCls}>Secondary category / keywords</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g. T-Shirts, Tops, Streetwear"
                  className={inputCls}
                />
                <p className="text-xs text-muted">
                  Used by the storefront search engine and “The drop” category filter tabs.
                </p>
              </div>
            </SectionCard>
          </div>
        </div>

        {/* Variant Matrix */}
        <SectionCard
          icon={Layers}
          iconTone="bg-cloud text-ink"
          title={`Colourways & variants (${variants.length})`}
          subtitle="Manage individual SKU colourways, image galleries, stock levels and sale prices."
          action={
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-dark"
            >
              <Plus size={15} />
              Add colourway
            </button>
          }
        >
          <div className="space-y-4">
            {variants.map((variant, index) => {
              const currentSizes = (variant.size || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);

              const hasDiscount =
                variant.isSale &&
                Number(variant.salePrice) > 0 &&
                Number(variant.price) > Number(variant.salePrice);
              const discountPct = hasDiscount
                ? Math.round(
                    ((Number(variant.price) - Number(variant.salePrice)) / Number(variant.price)) *
                      100,
                  )
                : 0;

              const totalImages = (variant.images?.length || 0) + (variant.imageFiles?.length || 0);
              const displayCover = variant.imageFiles?.[0]
                ? URL.createObjectURL(variant.imageFiles[0])
                : variant.images?.[0]
                  ? resolveImage(variant.images[0])
                  : null;

              return (
                <div
                  key={index}
                  className="space-y-5 rounded-[22px] bg-canvas/70 p-4 ring-1 ring-black/5 sm:p-6"
                >
                  {/* Variant Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-7 place-items-center rounded-full bg-ink text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <span className="text-sm font-bold text-ink">
                        {variant.color || "Untitled colourway"}
                      </span>
                      {variant.isSale && (
                        <span className="rounded-full bg-blush px-2.5 py-0.5 text-[10px] font-semibold uppercase text-brand">
                          Sale {discountPct > 0 ? `−${discountPct}%` : "active"}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => duplicateVariant(index)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
                      >
                        <Copy size={12} /> Duplicate
                      </button>

                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-blush hover:text-red-600"
                          title="Delete variant"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Variant Body */}
                  <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    {/* Photo trigger */}
                    <div className="lg:col-span-3">
                      <button
                        type="button"
                        onClick={() => setActiveImageModalVariantIndex(index)}
                        className="group relative mx-auto flex aspect-[3/4] w-full max-w-[200px] flex-col items-center justify-center overflow-hidden rounded-[18px] border-2 border-dashed border-line bg-white transition hover:border-ink/40 sm:max-w-[240px] lg:mx-0 lg:max-w-none"
                      >
                        {displayCover ? (
                          <>
                            <img
                              src={displayCover}
                              alt="Variant cover"
                              className="size-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <span className="absolute bottom-2 right-2 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs sm:hidden">
                              Tap · {totalImages} {totalImages === 1 ? "photo" : "photos"}
                            </span>
                            <div className="absolute inset-0 hidden flex-col items-center justify-center bg-ink/45 p-2 text-center text-white opacity-0 transition sm:flex sm:group-hover:opacity-100">
                              <ImageIcon size={20} className="mb-1" />
                              <span className="text-xs font-semibold">
                                Manage photos ({totalImages})
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-2 p-4 text-muted">
                            <UploadCloud size={26} />
                            <span className="text-xs font-semibold text-ink">Upload photos</span>
                            <span className="text-[11px]">Click to attach</span>
                          </div>
                        )}

                        {totalImages > 0 && (
                          <span className="absolute right-2 top-2 rounded-full bg-ink/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {totalImages} photos
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Controls */}
                    <div className="space-y-4 lg:col-span-9">
                      <div className="space-y-2">
                        <label className={labelCls}>
                          Colourway / Shade name <span className="text-brand">*</span>
                        </label>
                        <input
                          type="text"
                          value={variant.color}
                          onChange={(e) => handleVariantChange(index, "color", e.target.value)}
                          placeholder="e.g. Jet Black, Vintage Washed Charcoal"
                          className="w-full rounded-[14px] bg-white px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-black/5 focus:outline-none focus:ring-ink"
                          required
                        />
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                            Quick shades:
                          </span>
                          {POPULAR_COLOR_PRESETS.map((col) => (
                            <button
                              key={col.name}
                              type="button"
                              onClick={() => handleVariantChange(index, "color", col.name)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
                            >
                              <span
                                className="size-2.5 rounded-full ring-1 ring-black/15"
                                style={{ backgroundColor: col.hex }}
                              />
                              {col.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Sizes */}
                      <div className="space-y-2 border-t border-line pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={labelCls}>
                            Sizes ({currentSizes.join(", ") || "None"})
                          </span>
                          <div className="flex items-center gap-2 text-[11px] font-medium text-muted">
                            <button
                              type="button"
                              onClick={() => setQuickSizes(index, "standard")}
                              className="underline-offset-4 hover:text-ink hover:underline"
                            >
                              Standard (S–XL)
                            </button>
                            <span>·</span>
                            <button
                              type="button"
                              onClick={() => setQuickSizes(index, "all")}
                              className="underline-offset-4 hover:text-ink hover:underline"
                            >
                              All sizes
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {PREDEFINED_SIZES.map((sz) => {
                            const isSelected = currentSizes.includes(sz);
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => {
                                  const nextSizes = isSelected
                                    ? currentSizes.filter((s) => s !== sz)
                                    : [...currentSizes, sz];
                                  handleVariantChange(index, "size", nextSizes.join(", "));
                                }}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                  isSelected
                                    ? "bg-ink text-white"
                                    : "bg-white text-muted ring-1 ring-black/5 hover:text-ink"
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Price & stock */}
                      <div className="grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-3">
                        <div>
                          <label className={labelCls}>
                            Regular price (₹) <span className="text-brand">*</span>
                          </label>
                          <div className="relative">
                            <IndianRupee className="absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
                            <input
                              type="number"
                              value={variant.price}
                              onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                              min="0"
                              placeholder="999"
                              className="w-full rounded-[14px] bg-white py-2.5 pl-9 pr-3 text-xs font-bold tabular-nums text-ink ring-1 ring-black/5 focus:outline-none focus:ring-ink"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>
                            Stock units <span className="text-brand">*</span>
                          </label>
                          <input
                            type="number"
                            value={variant.stock}
                            onChange={(e) => handleVariantChange(index, "stock", e.target.value)}
                            min="0"
                            placeholder="50"
                            className={`w-full rounded-[14px] px-3.5 py-2.5 text-xs font-bold tabular-nums ring-1 ring-black/5 focus:outline-none focus:ring-ink ${
                              Number(variant.stock) === 0
                                ? "bg-blush text-red-900"
                                : Number(variant.stock) <= 5
                                  ? "bg-butter text-ink"
                                  : "bg-white text-ink"
                            }`}
                            required
                          />
                        </div>

                        <div>
                          <div className="mb-1.5 flex items-center justify-between">
                            <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                              Sale price (₹)
                            </label>
                            <label className="flex cursor-pointer items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={variant.isSale || false}
                                onChange={(e) =>
                                  handleVariantChange(index, "isSale", e.target.checked, "checkbox")
                                }
                                className="size-3.5 cursor-pointer accent-brand"
                              />
                              <span className="text-[10px] font-semibold uppercase text-brand">
                                On sale
                              </span>
                            </label>
                          </div>
                          <div className="relative">
                            <IndianRupee className="absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
                            <input
                              type="number"
                              disabled={!variant.isSale}
                              value={variant.salePrice || ""}
                              onChange={(e) =>
                                handleVariantChange(index, "salePrice", e.target.value)
                              }
                              min="0"
                              placeholder={variant.isSale ? "799" : "Disabled"}
                              className={`w-full rounded-[14px] py-2.5 pl-9 pr-3 text-xs font-bold tabular-nums ring-1 ring-black/5 focus:outline-none focus:ring-ink ${
                                variant.isSale
                                  ? "bg-blush/50 text-ink"
                                  : "cursor-not-allowed bg-canvas text-muted"
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Flags */}
                      <div className="flex flex-wrap items-center gap-5 border-t border-line pt-3 text-xs">
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={variant.isTrending || false}
                            onChange={(e) =>
                              handleVariantChange(index, "isTrending", e.target.checked, "checkbox")
                            }
                            className="size-3.5 cursor-pointer accent-brand"
                          />
                          <span className="font-semibold text-ink">Trending (“Hot” pill)</span>
                        </label>

                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={variant.isNewArrival || false}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "isNewArrival",
                                e.target.checked,
                                "checkbox",
                              )
                            }
                            className="size-3.5 cursor-pointer accent-brand"
                          />
                          <span className="font-semibold text-ink">New arrival</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Floating save bar */}
        <div className="fixed inset-x-3 bottom-3 z-40 md:left-[284px] md:right-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-[0_20px_50px_-15px_rgba(20,20,20,0.5)]">
            <div className="hidden items-center gap-3 text-xs font-medium text-white/70 sm:flex">
              <span className="flex items-center gap-1.5">
                <Package size={14} />
                {variants.length} {variants.length === 1 ? "colourway" : "colourways"}
              </span>
              <span className="size-1 rounded-full bg-white/30" />
              <span>
                <b className="text-white">{summary.totalStock}</b> units
              </span>
            </div>
            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              <Link
                to="/admin/products"
                className="flex-1 rounded-full px-5 py-2 text-center text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white sm:flex-none"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand px-6 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50 sm:flex-none"
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    {isNewProduct ? "Publish drop" : "Save changes"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Variant image modal */}
      {activeImageModalVariantIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl space-y-6 overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl ring-1 ring-black/5 sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h3 className="text-xl font-bold tracking-tight">Manage variant images</h3>
                <p className="text-xs text-muted">
                  {variants[activeImageModalVariantIndex]?.color ||
                    `Variant #${activeImageModalVariantIndex + 1}`}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveImageModalVariantIndex(null)}
                className="grid size-9 place-items-center rounded-full bg-canvas text-muted transition hover:bg-line hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div
              className="group relative cursor-pointer rounded-[22px] border-2 border-dashed border-line bg-canvas p-8 text-center transition hover:border-ink/40"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  const curr = variants[activeImageModalVariantIndex];
                  handleVariantChange(activeImageModalVariantIndex, "imageFiles", [
                    ...(curr.imageFiles || []),
                    ...Array.from(e.dataTransfer.files),
                  ]);
                }
              }}
            >
              <input
                type="file"
                multiple
                accept="image/*"
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    const curr = variants[activeImageModalVariantIndex];
                    handleVariantChange(activeImageModalVariantIndex, "imageFiles", [
                      ...(curr.imageFiles || []),
                      ...Array.from(e.target.files),
                    ]);
                  }
                  e.target.value = "";
                }}
              />
              <div className="flex flex-col items-center gap-3">
                <div className="grid size-14 place-items-center rounded-full bg-white ring-1 ring-black/5 transition group-hover:scale-105">
                  <UploadCloud size={22} className="text-muted" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Click to browse or drop images</p>
                  <p className="mt-1 text-xs text-muted">
                    JPG, PNG, WEBP. First image is used as the cover.
                  </p>
                </div>
              </div>
            </div>

            {(() => {
              const curr = variants[activeImageModalVariantIndex];
              const existing = curr.images || [];
              const pending = curr.imageFiles || [];

              if (existing.length === 0 && pending.length === 0) {
                return (
                  <p className="py-4 text-center text-xs text-muted">
                    No images attached to this colourway yet.
                  </p>
                );
              }

              return (
                <div className="space-y-3">
                  <h4 className={labelCls}>
                    Attached photos ({existing.length + pending.length})
                  </h4>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {existing.map((url, i) => (
                      <div
                        key={`existing-${i}`}
                        className="group relative aspect-[3/4] overflow-hidden rounded-[16px] bg-line"
                      >
                        <img
                          src={resolveImage(url)}
                          alt="Product variant"
                          className="size-full object-cover"
                        />
                        {i === 0 && (
                          <span className="absolute left-2 top-2 rounded-full bg-ink px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...existing];
                            updated.splice(i, 1);
                            handleVariantChange(activeImageModalVariantIndex, "images", updated);
                          }}
                          className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/95 text-red-500 opacity-100 shadow-xs transition sm:opacity-0 sm:group-hover:opacity-100"
                          title="Remove photo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}

                    {pending.map((file, i) => (
                      <div
                        key={`pending-${i}`}
                        className="group relative aspect-[3/4] overflow-hidden rounded-[16px] bg-line ring-2 ring-emerald-400"
                      >
                        <img
                          src={URL.createObjectURL(file)}
                          alt="Pending upload"
                          className="size-full object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                          New
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...pending];
                            updated.splice(i, 1);
                            handleVariantChange(
                              activeImageModalVariantIndex,
                              "imageFiles",
                              updated,
                            );
                          }}
                          className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/95 text-red-500 opacity-100 shadow-xs transition sm:opacity-0 sm:group-hover:opacity-100"
                          title="Remove photo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setActiveImageModalVariantIndex(null)}
                className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-brand"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductEdit;
