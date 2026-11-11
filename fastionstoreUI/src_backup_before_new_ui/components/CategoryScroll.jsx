import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "motion/react";
import { fetchAllCollections } from "../services/collectionService";
import { useProducts } from "../context/ProductContext";

/**
 * Curated Streetwear Category Archetypes
 * Using local lookbook assets as default, and dynamic backend products when loaded.
 */
const defaultCategories = [
  {
    name: "Oversized Tees",
    tag: "280 GSM Boxy",
    image: "/models/model1.png",
    link: "/collections/oversized-tees",
    bgColor: "bg-[#eaf0ed]",
    categoryMatch: "tee",
  },
  {
    name: "Heavy Hoodies",
    tag: "380 GSM Fleece",
    image: "/models/model3.png",
    link: "/collections/hoodies",
    bgColor: "bg-[#f5ebd9]",
    categoryMatch: "hoodie",
  },
  {
    name: "Parachute Cargos",
    tag: "Multi-Pocket",
    image: "/collections/baggy_pants.png",
    link: "/collections/cargos",
    bgColor: "bg-[#e9eff5]",
    categoryMatch: "cargo",
  },
  {
    name: "Menswear Core",
    tag: "Drop Shoulder",
    image: "/models/model4.png",
    link: "/collections/men",
    bgColor: "bg-[#ede8f5]",
    categoryMatch: "men",
  },
  {
    name: "Womenswear Fits",
    tag: "Street Relaxed",
    image: "/models/model2.png",
    link: "/collections/women",
    bgColor: "bg-[#fcedf0]",
    categoryMatch: "women",
  },
];

/**
 * Senior Developer Note:
 * Category showcase designed as an editorial horizontal carousel with bento card aesthetics.
 * Automatically resolves dynamic product photos from backend database without any external links.
 */
const CategoryScroll = () => {
  const [categories, setCategories] = useState(defaultCategories);
  const [hovered, setHovered] = useState(null);
  const { products } = useProducts();
  const listRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 300, damping: 30, mass: 0.6 });
  const y = useSpring(my, { stiffness: 300, damping: 30, mass: 0.6 });

  const handleMove = (e) => {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  };



  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetchAllCollections();

        let collections = [];
        if (Array.isArray(response)) {
          collections = response;
        } else if (Array.isArray(response?.collections)) {
          collections = response.collections;
        } else if (Array.isArray(response?.data)) {
          collections = response.data;
        } else if (Array.isArray(response?.data?.collections)) {
          collections = response.data.collections;
        }

        if (collections.length > 0) {
          const formattedCategories = collections.map((collection, index) => {
            const nameKey = String(collection.name || collection.title || collection.slug || "").toLowerCase();
            const fallback =
              defaultCategories.find((d) =>
                d.categoryMatch === "men"
                  ? /\bmen/.test(nameKey) && !nameKey.includes("women")
                  : nameKey.includes(d.categoryMatch),
              ) || defaultCategories[index % defaultCategories.length];
            
            // Try to find a real matching product image from backend data
            let dynamicImg = collection.image || collection.thumbnail || collection.coverImage;
            if (!dynamicImg && products && products.length > 0) {
              const matchedProduct = products.find((p) => {
                const text = [p.name, ...(p.category || []), ...(p.collection || [])].join(" ").toLowerCase();
                return fallback.categoryMatch && text.includes(fallback.categoryMatch);
              });
              dynamicImg = matchedProduct?.variants?.[0]?.images?.[0] || matchedProduct?.image;
            }

            return {
              ...collection,
              name: collection.name || collection.title || fallback.name,
              tag: collection.tag || collection.subtitle || fallback.tag,
              image: dynamicImg || fallback.image,
              link: collection.link || `/collections/${collection.slug || collection._id}`,
              bgColor: collection.bgColor || fallback.bgColor,
            };
          });

          setCategories(formattedCategories);
        } else if (products && products.length > 0) {
          // If collections API returned empty, map default categories with live product images
          const liveMapped = defaultCategories.map((cat) => {
            const matched = products.find((p) => {
              const text = [p.name, ...(p.category || []), ...(p.collection || [])].join(" ").toLowerCase();
              return cat.categoryMatch && text.includes(cat.categoryMatch);
            });
            return {
              ...cat,
              image: matched?.variants?.[0]?.images?.[0] || matched?.image || cat.image,
            };
          });
          setCategories(liveMapped);
        }
      } catch (_err) {
        setCategories(defaultCategories);
      }
    };

    loadCategories();
  }, [products]);

  const list = Array.isArray(categories) ? categories : [];

  return (
    <section className="w-full py-16 sm:py-24 border-t border-[var(--color-text)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-6 mb-8 sm:mb-10">
          <h2 className="font-poster text-[52px] sm:text-[80px] lg:text-[104px]">
            Find your <span className="font-editorial text-[var(--color-primary)] text-[0.82em]">fit</span>
          </h2>
          <p className="hidden md:block max-w-[30ch] text-[14px] text-[var(--color-text-muted)] pb-3">
            Boxy tees, heavy fleece and wide cargos. Pick a lane.
          </p>
        </div>

        {/* Desktop: index list with cursor-follow preview */}
        <div
          ref={listRef}
          onMouseMove={handleMove}
          onMouseLeave={() => setHovered(null)}
          className="relative hidden md:block border-t border-[var(--color-text)]"
        >
          {list.map((category, index) => {
            const dim = hovered !== null && hovered !== index;
            return (
              <Link
                key={category._id || category.id || index}
                to={category.link || `/collections/${category.slug || ""}`}
                onMouseEnter={() => setHovered(index)}
                className="group relative grid grid-cols-12 items-center border-b border-[var(--color-text)] py-4 lg:py-5"
              >
                <span className="col-span-1 font-mono text-[12px] text-[var(--color-text-muted)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={`col-span-7 font-poster text-[56px] lg:text-[80px] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4 ${dim ? "opacity-25" : "opacity-100"}`}
                >
                  {category.name}
                </span>
                <span className={`col-span-3 text-[14px] text-[var(--color-text-muted)] transition-opacity ${dim ? "opacity-30" : ""}`}>
                  {category.tag || category.subtitle}
                </span>
                <span className="col-span-1 flex justify-end">
                  <span className="flex h-11 w-11 items-center justify-center border border-[var(--color-text)] transition-colors group-hover:bg-[var(--color-text)] group-hover:text-white">
                    <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:rotate-45" />
                  </span>
                </span>
              </Link>
            );
          })}

          <motion.div
            className="pointer-events-none absolute left-0 top-0 z-20 w-[240px] lg:w-[280px] aspect-[4/5] -translate-x-1/2 -translate-y-1/2"
            style={{ x, y }}
          >
            <AnimatePresence>
              {hovered !== null && list[hovered] && (
                <motion.div
                  key={hovered}
                  initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
                  animate={{ opacity: 1, scale: 1, rotate: hovered % 2 ? 3 : -3 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 overflow-hidden border border-[var(--color-text)] bg-[var(--color-lilac)] shadow-print"
                >
                  <img src={list[hovered].image} alt="" className="h-full w-full object-cover object-top" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Mobile: swipe cards */}
        <div className="md:hidden -mx-4 px-4 scroll-pl-4 flex gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory">
          {list.map((category, index) => (
            <Link
              key={category._id || category.id || index}
              to={category.link || `/collections/${category.slug || ""}`}
              className="snap-start shrink-0 w-[62vw]"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--color-surface)]">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/models/model1.png";
                  }}
                />
              </div>
              <div className="pt-3 flex items-baseline justify-between gap-2">
                <span className="font-poster text-[28px]">{category.name}</span>
                <ArrowUpRight size={16} />
              </div>
              <span className="text-[12px] text-[var(--color-text-muted)]">{category.tag || category.subtitle}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryScroll;