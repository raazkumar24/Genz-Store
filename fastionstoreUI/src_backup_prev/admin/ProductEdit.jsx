import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import { updateProduct, createProduct } from "../services/productService";
import { useToast } from "../context/ToastContext";
import { Badge, Card } from "../components/ui";
import {
  ArrowLeft,
  Save,
  Image as ImageIcon,
  FileText,
  Tag,
  IndianRupee,
  Loader2,
  UploadCloud,
  X,
  Trash2,
  Layers,
  Plus,
  Copy,
  AlertCircle,
  Package,
  SlidersHorizontal,
  Scissors,
  Check,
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

export const MATERIAL_PRESETS = [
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

export const FIT_PRESETS = [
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

export const GSM_PRESETS = ["240 GSM", "280 GSM", "320 GSM", "380 GSM", "400 GSM", "180 GSM"];

const ProductEdit = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { getProductById, replaceProduct, addProduct } = useProducts();
  const { addToast } = useToast();

  const isNewProduct = !productId;
  const product = isNewProduct ? null : getProductById(productId);

  // Core Form State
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

  // Populate data when editing existing product
  useEffect(() => {
    if (isNewProduct) return;

    if (product) {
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
    }
  }, [product, isNewProduct]);

  // Form field handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((curr) => ({
      ...curr,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Toggle collection tag in comma-separated string
  const toggleCollectionTag = (tag) => {
    const currentTags = (formData.collection || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    let nextTags;
    if (currentTags.includes(tag)) {
      nextTags = currentTags.filter((t) => t !== tag);
    } else {
      nextTags = [...currentTags, tag];
    }
    setFormData((curr) => ({ ...curr, collection: nextTags.join(", ") }));
  };

  // Quick 1-click Presets handlers that auto-sync with specifications
  const handleSelectMaterial = (mat) => {
    setFormData((prev) => ({ ...prev, material: mat }));
    if (!mat) return;
    setSpecifications((prev) => {
      const exists = prev.find(
        (s) => s.key.toLowerCase() === "fabric" || s.key.toLowerCase() === "material",
      );
      if (exists) {
        return prev.map((s) =>
          s.key.toLowerCase() === "fabric" || s.key.toLowerCase() === "material"
            ? { ...s, value: mat }
            : s,
        );
      }
      return [...prev, { key: "Fabric", value: mat }];
    });
  };

  const handleSelectFit = (fit) => {
    setFormData((prev) => ({ ...prev, fit }));
    if (!fit) return;
    setSpecifications((prev) => {
      const exists = prev.find(
        (s) => s.key.toLowerCase() === "fit" || s.key.toLowerCase() === "silhouette",
      );
      if (exists) {
        return prev.map((s) =>
          s.key.toLowerCase() === "fit" || s.key.toLowerCase() === "silhouette"
            ? { ...s, value: fit }
            : s,
        );
      }
      return [...prev, { key: "Fit", value: fit }];
    });
  };

  const handleSelectGsm = (gsm) => {
    setFormData((prev) => ({ ...prev, gsm }));
    if (!gsm) return;
    setSpecifications((prev) => {
      const exists = prev.find(
        (s) => s.key.toLowerCase() === "gsm" || s.key.toLowerCase() === "weight",
      );
      if (exists) {
        return prev.map((s) =>
          s.key.toLowerCase() === "gsm" || s.key.toLowerCase() === "weight"
            ? { ...s, value: gsm }
            : s,
        );
      }
      return [...prev, { key: "GSM", value: gsm }];
    });
  };

  // Variant change handler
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

  // Add new blank variant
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

  // Duplicate an existing variant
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

  // Remove variant
  const removeVariant = (indexToRemove) => {
    if (variants.length <= 1) {
      addToast("At least one product variant is required.", "error");
      return;
    }
    setVariants((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Quick preset sizes
  const setQuickSizes = (variantIndex, sizeOption) => {
    let sizes = "";
    if (sizeOption === "all") {
      sizes = PREDEFINED_SIZES.join(", ");
    } else if (sizeOption === "standard") {
      sizes = "S, M, L, XL";
    } else if (sizeOption === "plus") {
      sizes = "XL, XXL, 3XL";
    }
    handleVariantChange(variantIndex, "size", sizes);
  };

  // Specifications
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

  // Live Inventory & Valuation summary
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

  // Form Submit Handler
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
      let errorMessage = "Failed to save product. Please verify inputs and network connection.";
      if (submitError.response?.data) {
        const data = submitError.response.data;
        errorMessage = data.error || data.message || errorMessage;
      }
      setError(errorMessage);
      addToast(errorMessage, "error", { title: "Update Failed", duration: 6000 });
    } finally {
      setSaving(false);
    }
  };

  if (!isNewProduct && !product) {
    return (
      <div className="mx-auto mt-8 flex max-w-lg flex-col items-center rounded-[28px] bg-white p-10 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-blush">
          <Package size={26} />
        </span>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em]">
          Product not <span className="text-outline-primary">found</span>
        </h2>
        <p className="mt-2 text-sm text-muted">
          This product doesn’t exist or may have been deleted.
        </p>
        <Link
          to="/admin/products"
          className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:bg-brand"
        >
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 pb-28">
      {/* 1. Header */}
      <div className="flex flex-col gap-3 rounded-[28px] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/admin/products"
            aria-label="Back to products"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-canvas transition hover:bg-ink hover:text-white"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              {isNewProduct ? "New product" : `Editing #${productId?.slice(-6)}`}
            </p>
            <p className="truncate font-display text-xl font-extrabold tracking-[-0.03em]">
              {formData.name || (isNewProduct ? "Untitled drop" : "Product")}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <span className="rounded-full bg-mint px-4 py-2 text-sm font-bold">
            {summary.totalStock} units
          </span>
          <span className="rounded-full bg-butter px-4 py-2 text-sm font-bold">
            {summary.minPrice === summary.maxPrice
              ? `₹${summary.minPrice}`
              : `₹${summary.minPrice} – ₹${summary.maxPrice}`}
          </span>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="rounded-[20px] border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-700 flex items-center gap-3 animate-in fade-in">
          <AlertCircle size={18} className="text-red-500 shrink-0" />
          <div className="flex-1">{error}</div>
          <button onClick={() => setError("")} className="text-red-400 hover:text-red-600">
            <X size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main 2-Col Area: Core Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Core Details Card */}
            <Card
              hoverEffect={false}
              padding=""
              className="rounded-[28px]! p-6 sm:p-8 bg-white border-line space-y-6"
            >
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-2xl bg-canvas text-ink-soft">
                    <FileText size={18} />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-ink font-display tracking-[-0.03em]">
                      Drop Essentials
                    </h3>
                    <p className="text-xs text-muted">
                      Product title, brand identity, and customer-facing descriptions.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Product Name */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Product Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Acid Wash Boxy Graphic Tee"
                    className="w-full rounded-[20px] border border-line bg-white px-4 py-3 text-sm font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all placeholder:text-muted"
                    required
                  />
                </div>

                {/* Brand */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Brand / Label
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="e.g. Fastion Originals"
                    className="w-full rounded-[20px] border border-line bg-white px-4 py-3 text-sm font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all placeholder:text-muted"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Target Demographic
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full rounded-[20px] border border-line bg-white px-4 py-3 text-sm font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all cursor-pointer"
                  >
                    <option value="Men">Men (Male Collection)</option>
                    <option value="Women">Women (Female Collection)</option>
                    <option value="Unisex">Unisex (Gender Neutral)</option>
                  </select>
                </div>

                {/* Detailed Description */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Item Description & Story
                  </label>
                  <textarea
                    name="itemDetails"
                    value={formData.itemDetails}
                    onChange={handleChange}
                    placeholder="Describe the silhouette, garment feel, stitching, and style inspiration..."
                    rows={4}
                    className="w-full rounded-[20px] border border-line bg-white px-4 py-3 text-sm font-medium text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all resize-y placeholder:text-muted"
                  />
                </div>

                {/* Top Highlights */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Key Highlights (One Bullet Per Line)
                  </label>
                  <textarea
                    name="topHighlights"
                    value={formData.topHighlights}
                    onChange={handleChange}
                    placeholder="100% Super Combed Heavyweight Cotton&#10;Ribbed Crew Neckline with Drop Shoulders&#10;Pre-shrunk to prevent shrinkage after wash&#10;High-density screenprint graphic"
                    rows={3}
                    className="w-full rounded-[20px] border border-line bg-white px-4 py-3 text-sm font-medium text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15 transition-all resize-y placeholder:text-muted font-mono text-xs"
                  />
                </div>
              </div>
            </Card>

            {/* 1-Click Material, Fit & Fabric Silhouette Presets */}
            <Card
              hoverEffect={false}
              padding=""
              className="rounded-[28px]! p-6 sm:p-8 bg-white border-line space-y-6 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-2xl bg-amber-50 text-amber-700">
                    <Scissors size={18} />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-ink font-display tracking-[-0.03em]">
                      Material & Fit Presets (1-Click Selection)
                    </h3>
                    <p className="text-xs text-muted">
                      Select fabric, fit, or weight instantly without having to type manually.
                    </p>
                  </div>
                </div>
              </div>

              {/* 1. Material Type (Cotton, Silk, French Terry, etc.) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft flex items-center gap-1.5">
                    <span>1. Material / Fabric Type:</span>
                    <span className="text-[var(--color-primary)] font-black">
                      {formData.material || "None Selected"}
                    </span>
                  </label>
                  <span className="text-[10px] text-muted font-bold uppercase">1-Click Pick</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {MATERIAL_PRESETS.map((mat) => {
                    const isSelected = formData.material?.toLowerCase() === mat.toLowerCase();
                    return (
                      <button
                        key={mat}
                        type="button"
                        onClick={() => handleSelectMaterial(mat)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-ink text-white border-ink shadow-xs"
                            : "bg-canvas text-ink-soft border-line hover:border-ink/40 hover:bg-canvas"
                        }`}
                      >
                        {isSelected && (
                          <Check size={12} strokeWidth={3} className="text-emerald-400" />
                        )}
                        <span>{mat}</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={(e) => handleSelectMaterial(e.target.value)}
                  placeholder="Or enter custom material (e.g. 100% Pure Mulberry Silk)..."
                  className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none placeholder:text-muted"
                />
              </div>

              {/* 2. Fit Type (Boxy, Straight, Loose, Oversized, etc.) */}
              <div className="space-y-2.5 pt-3 border-t border-line">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft flex items-center gap-1.5">
                    <span>2. Silhouette / Fit Type:</span>
                    <span className="text-[var(--color-primary)] font-black">
                      {formData.fit || "None Selected"}
                    </span>
                  </label>
                  <span className="text-[10px] text-muted font-bold uppercase">1-Click Pick</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {FIT_PRESETS.map((fit) => {
                    const isSelected = formData.fit?.toLowerCase() === fit.toLowerCase();
                    return (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => handleSelectFit(fit)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-ink text-white border-ink shadow-xs"
                            : "bg-canvas text-ink-soft border-line hover:border-ink/40 hover:bg-canvas"
                        }`}
                      >
                        {isSelected && (
                          <Check size={12} strokeWidth={3} className="text-emerald-400" />
                        )}
                        <span>{fit}</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  name="fit"
                  value={formData.fit}
                  onChange={(e) => handleSelectFit(e.target.value)}
                  placeholder="Or enter custom fit (e.g. Slouchy Tapered Silhouette)..."
                  className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none placeholder:text-muted"
                />
              </div>

              {/* 3. Fabric Weight (GSM) */}
              <div className="space-y-2.5 pt-3 border-t border-line">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft flex items-center gap-1.5">
                    <span>3. Fabric Weight / GSM:</span>
                    <span className="text-[var(--color-primary)] font-black">
                      {formData.gsm || "None Selected"}
                    </span>
                  </label>
                  <span className="text-[10px] text-muted font-bold uppercase">1-Click Pick</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {GSM_PRESETS.map((gsm) => {
                    const isSelected = formData.gsm?.toLowerCase() === gsm.toLowerCase();
                    return (
                      <button
                        key={gsm}
                        type="button"
                        onClick={() => handleSelectGsm(gsm)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-ink text-white border-ink shadow-xs"
                            : "bg-canvas text-ink-soft border-line hover:border-ink/40 hover:bg-canvas"
                        }`}
                      >
                        {isSelected && (
                          <Check size={12} strokeWidth={3} className="text-emerald-400" />
                        )}
                        <span>{gsm}</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  name="gsm"
                  value={formData.gsm}
                  onChange={(e) => handleSelectGsm(e.target.value)}
                  placeholder="Or enter custom weight (e.g. 360 GSM Heavyweight Terry)..."
                  className="w-full rounded-2xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none placeholder:text-muted"
                />
              </div>
            </Card>

            {/* Specifications Card */}
            <Card
              hoverEffect={false}
              padding=""
              className="rounded-[28px]! p-6 sm:p-8 bg-white border-line space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-2xl bg-lilac text-ink">
                    <SlidersHorizontal size={18} />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-ink font-display tracking-[-0.03em]">
                      Technical Specifications
                    </h3>
                    <p className="text-xs text-muted">
                      Fabric weight, weave, fit silhouette, and wash care.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addSpec()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-canvas hover:bg-line text-ink-soft text-xs font-bold transition-colors"
                >
                  <Plus size={14} /> Add Row
                </button>
              </div>

              {/* Quick Spec Presets */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-2">
                  Quick-Fill Presets:
                </span>
                <div className="flex flex-wrap gap-2">
                  {SPEC_PRESETS.map((preset) => {
                    const alreadyExists = specifications.some(
                      (s) => s.key.toLowerCase() === preset.key.toLowerCase(),
                    );
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => {
                          if (!alreadyExists) {
                            addSpec(preset.key, preset.placeholder);
                          }
                        }}
                        disabled={alreadyExists}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                          alreadyExists
                            ? "bg-canvas text-muted border-line cursor-default"
                            : "bg-white text-ink-soft border-line hover:border-ink hover:bg-canvas"
                        }`}
                      >
                        + {preset.key}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spec Rows */}
              <div className="space-y-3">
                {specifications.map((spec, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row items-center gap-2 bg-canvas p-2.5 rounded-[20px] border border-line"
                  >
                    <input
                      type="text"
                      value={spec.key}
                      onChange={(e) => handleSpecChange(index, "key", e.target.value)}
                      placeholder="Property (e.g. Fabric)"
                      className="w-full sm:w-1/3 rounded-2xl border border-line bg-white px-3 py-2 text-xs font-bold text-ink-soft focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => handleSpecChange(index, "value", e.target.value)}
                      placeholder="Value (e.g. 100% French Terry Cotton)"
                      className="w-full sm:flex-1 rounded-2xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink-soft focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                    {specifications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSpec(index)}
                        className="p-2 text-muted hover:text-red-500 rounded-full hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Sidebar: Categorization & Storefront Tagging */}
          <div className="lg:col-span-1 space-y-6">
            <Card
              hoverEffect={false}
              padding=""
              className="rounded-[28px]! p-6 bg-white border-line space-y-6"
            >
              <div className="flex items-center gap-2.5 border-b border-line pb-4">
                <span className="p-2 rounded-2xl bg-emerald-50 text-emerald-600">
                  <Tag size={18} />
                </span>
                <div>
                  <h3 className="text-base font-black text-ink font-display tracking-[-0.03em]">
                    Storefront Tags
                  </h3>
                  <p className="text-xs text-muted">Map drops into collections and categories.</p>
                </div>
              </div>

              {/* Collections & Drop Categorization */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Collections Assigned
                </label>
                <input
                  type="text"
                  name="collection"
                  value={formData.collection}
                  onChange={handleChange}
                  placeholder="e.g. Oversized Tees, Hoodies, Trending"
                  className="w-full rounded-[20px] border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15"
                />

                {/* Clickable Quick Tags */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted block mb-1.5">
                    Click to Toggle Tag:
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
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all border ${
                            isSelected
                              ? "bg-ink text-white border-ink shadow-xs"
                              : "bg-canvas text-muted border-line hover:bg-canvas"
                          }`}
                        >
                          {isSelected ? `✓ ${tag}` : `+ ${tag}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Secondary Category / Search Terms */}
              <div className="space-y-2 pt-2 border-t border-line">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Secondary Category / Search Keywords
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g. T-Shirts, Tops, Streetwear"
                  className="w-full rounded-[20px] border border-line bg-white px-4 py-2.5 text-xs font-medium text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
                <p className="text-[11px] text-muted">
                  Used by the storefront search engine to index this drop.
                </p>
              </div>
            </Card>
          </div>
        </div>

        {/* 3. Comprehensive Variant Matrix Builder (Full Width) */}
        <Card
          hoverEffect={false}
          padding=""
          className="rounded-[28px]! p-6 sm:p-8 bg-white border-line space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-amber-50 text-amber-600">
                <Layers size={20} />
              </span>
              <div>
                <h3 className="text-lg font-black text-ink font-display tracking-[-0.03em]">
                  Colorways & Variant Matrix ({variants.length})
                </h3>
                <p className="text-xs text-muted">
                  Manage individual SKU colorways, image galleries, stock levels, and sale prices.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] text-white px-5 py-2.5 text-sm font-bold hover:bg-brand-dark transition-all shadow-md shadow-brand/20 active:scale-95"
            >
              <Plus size={16} strokeWidth={3} />
              Add Colorway Variant
            </button>
          </div>

          {/* Variants Grid */}
          <div className="space-y-5">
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
                : variant.images?.[0] || null;

              return (
                <div
                  key={index}
                  className="rounded-[28px] border border-line bg-white p-5 sm:p-6 shadow-xs hover:border-line transition-all space-y-5"
                >
                  {/* Variant Top Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-2xl bg-ink text-white text-xs font-black">
                        #{index + 1}
                      </span>
                      <span className="text-sm font-black text-ink">
                        {variant.color || "Untitled Colorway"}
                      </span>
                      {variant.isSale && (
                        <Badge
                          variant="danger"
                          className="px-2 py-0.5 text-[9px] font-black uppercase"
                        >
                          Sale Active ({discountPct}% OFF)
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => duplicateVariant(index)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-canvas hover:bg-canvas text-ink-soft text-xs font-bold transition-colors"
                        title="Duplicate this variant's configuration"
                      >
                        <Copy size={13} />
                        <span>Duplicate</span>
                      </button>

                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                          title="Delete variant"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Main Variant Controls Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Image Preview / Trigger Button */}
                    <div className="lg:col-span-3 flex flex-col items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setActiveImageModalVariantIndex(index)}
                        className="group relative h-40 w-full rounded-[20px] border-2 border-dashed border-line bg-canvas hover:bg-canvas hover:border-ink/40 overflow-hidden flex flex-col items-center justify-center transition-all cursor-pointer"
                      >
                        {displayCover ? (
                          <>
                            <img
                              src={displayCover}
                              alt="Variant Cover"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white p-2 text-center">
                              <ImageIcon size={20} className="mb-1" />
                              <span className="text-[11px] font-bold uppercase tracking-wider">
                                Manage Photos ({totalImages})
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-2 p-4 text-muted group-hover:text-ink-soft">
                            <UploadCloud size={28} />
                            <span className="text-xs font-bold">Upload Photos</span>
                            <span className="text-[10px] text-muted">Click to attach</span>
                          </div>
                        )}

                        {totalImages > 0 && (
                          <div className="absolute top-2 right-2 rounded-xl bg-gray-900/80 backdrop-blur-sm text-white px-2 py-0.5 text-[10px] font-bold">
                            {totalImages} Photos
                          </div>
                        )}
                      </button>
                    </div>

                    {/* Sizing, Color & Numeric Inputs */}
                    <div className="lg:col-span-9 space-y-4">
                      {/* Colorway & Presets */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
                          Colorway / Shade Name <span className="text-red-500">*</span>
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            value={variant.color}
                            onChange={(e) => handleVariantChange(index, "color", e.target.value)}
                            placeholder="e.g. Jet Black, Vintage Washed Charcoal"
                            className="flex-1 rounded-2xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-brand/15"
                            required
                          />
                        </div>

                        {/* Swatch Quick Pickers */}
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-[10px] font-bold text-muted uppercase tracking-wider mr-1">
                            Palette:
                          </span>
                          {POPULAR_COLOR_PRESETS.map((col) => (
                            <button
                              key={col.name}
                              type="button"
                              onClick={() => handleVariantChange(index, "color", col.name)}
                              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-canvas hover:bg-line text-[10px] font-bold text-ink-soft transition-colors border border-line"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: col.hex }}
                              />
                              {col.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Size Matrix Selector */}
                      <div className="space-y-2 pt-2 border-t border-line">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
                            Available Sizing:{" "}
                            <span className="text-muted font-normal">
                              ({currentSizes.join(", ") || "None selected"})
                            </span>
                          </label>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-muted">
                            <button
                              type="button"
                              onClick={() => setQuickSizes(index, "standard")}
                              className="hover:text-ink underline"
                            >
                              Standard (S-XL)
                            </button>
                            <span>·</span>
                            <button
                              type="button"
                              onClick={() => setQuickSizes(index, "all")}
                              className="hover:text-ink underline"
                            >
                              All Sizes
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
                                className={`px-3 py-1.5 text-xs font-black rounded-full transition-all border ${
                                  isSelected
                                    ? "bg-ink text-white border-ink shadow-xs"
                                    : "bg-canvas text-muted border-line hover:bg-canvas hover:border-line"
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Pricing & Stock Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-line">
                        {/* Base Price */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft mb-1">
                            Regular Price (₹) <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-3.5 w-3.5" />
                            <input
                              type="number"
                              value={variant.price}
                              onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                              min="0"
                              placeholder="999"
                              className="w-full pl-8 pr-3 py-2 rounded-2xl border border-line bg-white text-xs font-black text-ink focus:outline-none focus:ring-2 focus:ring-brand/15"
                              required
                            />
                          </div>
                        </div>

                        {/* Stock Units */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft mb-1">
                            Vault Stock (Units) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={variant.stock}
                            onChange={(e) => handleVariantChange(index, "stock", e.target.value)}
                            min="0"
                            placeholder="50"
                            className={`w-full px-3 py-2 rounded-2xl border text-xs font-black focus:outline-none focus:ring-2 focus:ring-brand/15 ${
                              Number(variant.stock) === 0
                                ? "border-red-300 bg-red-50 text-red-800"
                                : Number(variant.stock) <= 5
                                  ? "border-amber-300 bg-amber-50 text-amber-800"
                                  : "border-line bg-white text-ink"
                            }`}
                            required
                          />
                        </div>

                        {/* Sale Price Override */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold uppercase tracking-wider text-ink-soft">
                              Sale Price (₹)
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={variant.isSale || false}
                                onChange={(e) =>
                                  handleVariantChange(index, "isSale", e.target.checked, "checkbox")
                                }
                                className="rounded text-red-600 focus:ring-red-500 h-3.5 w-3.5 cursor-pointer"
                              />
                              <span className="text-[10px] font-bold text-red-600 uppercase">
                                Activate
                              </span>
                            </label>
                          </div>
                          <div className="relative">
                            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-3.5 w-3.5" />
                            <input
                              type="number"
                              disabled={!variant.isSale}
                              value={variant.salePrice || ""}
                              onChange={(e) =>
                                handleVariantChange(index, "salePrice", e.target.value)
                              }
                              min="0"
                              placeholder={variant.isSale ? "799" : "Disabled"}
                              className={`w-full pl-8 pr-3 py-2 rounded-2xl border text-xs font-black focus:outline-none focus:ring-2 focus:ring-brand/15 ${
                                variant.isSale
                                  ? "border-rose-300 bg-rose-50/50 text-rose-900"
                                  : "border-line bg-canvas text-muted cursor-not-allowed"
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Flags & Tags Row */}
                      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-line text-xs">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={variant.isTrending || false}
                            onChange={(e) =>
                              handleVariantChange(index, "isTrending", e.target.checked, "checkbox")
                            }
                            className="rounded text-brand focus:ring-brand/30 h-3.5 w-3.5 cursor-pointer"
                          />
                          <span className="font-bold text-ink-soft">Trending SKU</span>
                        </label>

                        <label className="flex items-center gap-1.5 cursor-pointer">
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
                            className="rounded text-brand focus:ring-brand/30 h-3.5 w-3.5 cursor-pointer"
                          />
                          <span className="font-bold text-ink-soft">New Arrival</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 4. Floating save bar */}
        <div className="fixed inset-x-3 bottom-3 z-40 md:left-[292px] md:right-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-white shadow-[0_20px_50px_-15px_rgba(20,20,20,0.5)]">
            <div className="hidden items-center gap-3 text-sm font-semibold text-white/70 sm:flex">
              <span className="flex items-center gap-1.5">
                <Package size={15} />
                {variants.length} {variants.length === 1 ? "colourway" : "colourways"}
              </span>
              <span className="h-1 w-1 rounded-full bg-white/30" />
              <span>
                <b className="text-white">{summary.totalStock}</b> units
              </span>
            </div>
            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              <Link
                to="/admin/products"
                className="flex-1 rounded-full px-5 py-2.5 text-center text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white sm:flex-none"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-50 sm:flex-none"
              >
                {saving ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    {isNewProduct ? "Publish drop" : "Save changes"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* 5. Comprehensive Image Upload & Gallery Modal */}
      {activeImageModalVariantIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[28px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h3 className="text-lg font-black text-ink font-display tracking-[-0.03em]">
                  Manage Variant Images
                </h3>
                <p className="text-xs text-muted">
                  {variants[activeImageModalVariantIndex]?.color ||
                    `Variant #${activeImageModalVariantIndex + 1}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveImageModalVariantIndex(null)}
                className="p-2 rounded-full text-muted hover:bg-canvas hover:text-ink transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drag and drop upload zone */}
            <div
              className="border-2 border-dashed border-line hover:border-ink/40 rounded-[28px] p-8 text-center bg-canvas hover:bg-canvas transition-all cursor-pointer relative group"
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
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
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
                <div className="h-14 w-14 rounded-[20px] bg-white shadow-xs border border-line flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UploadCloud size={24} className="text-muted" />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">Click to browse or drop images here</p>
                  <p className="text-xs text-muted mt-1">
                    Supports JPG, PNG, WEBP. First image will be used as cover.
                  </p>
                </div>
              </div>
            </div>

            {/* Gallery list */}
            {(() => {
              const curr = variants[activeImageModalVariantIndex];
              const existing = curr.images || [];
              const pending = curr.imageFiles || [];

              if (existing.length === 0 && pending.length === 0) {
                return (
                  <p className="text-xs text-muted text-center py-4">
                    No images attached to this colorway yet.
                  </p>
                );
              }

              return (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted">
                    Attached Photos ({existing.length + pending.length})
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Existing from DB */}
                    {existing.map((url, i) => (
                      <div
                        key={`existing-${i}`}
                        className="relative aspect-square rounded-[20px] overflow-hidden border border-line group bg-canvas shadow-xs"
                      >
                        <img
                          src={url}
                          alt="Product variant"
                          className="h-full w-full object-cover"
                        />
                        {i === 0 && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-ink text-white text-[9px] font-black uppercase tracking-wider">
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
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 shadow-xs"
                          title="Remove photo"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}

                    {/* Pending Upload Files */}
                    {pending.map((file, i) => (
                      <div
                        key={`pending-${i}`}
                        className="relative aspect-square rounded-[20px] overflow-hidden border-2 border-emerald-300 group bg-canvas shadow-xs"
                      >
                        <img
                          src={URL.createObjectURL(file)}
                          alt="Pending Upload"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-black uppercase tracking-wider">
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
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 shadow-xs"
                          title="Remove photo"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="flex items-center justify-end pt-4 border-t border-line">
              <button
                type="button"
                onClick={() => setActiveImageModalVariantIndex(null)}
                className="px-6 py-2.5 rounded-full bg-ink text-white text-sm font-bold hover:bg-brand"
              >
                Save Photo Selection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductEdit;
