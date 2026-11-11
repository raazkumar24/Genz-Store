import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { DEFAULT_COLLECTIONS, fetchAllCollections } from "../../services/collectionService";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";
import SectionHeader from "./SectionHeader";

const TONES = ["bg-cloud", "bg-lilac", "bg-mint", "bg-butter", "bg-blush"];
// Bento spans for up to 5 tiles on desktop
const SPANS = [
  "lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-6",
  "lg:col-span-6",
];

const ShopByVibe = () => {
  const [collections, setCollections] = useState(DEFAULT_COLLECTIONS);

  useEffect(() => {
    let alive = true;
    fetchAllCollections().then((data) => {
      if (!alive || !Array.isArray(data) || data.length === 0) return;
      setCollections(
        data.filter((c) => c.isActive !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  const tiles = collections.slice(0, 5);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <SectionHeader
        eyebrow="Collections"
        title="Shop by"
        accent="vibe"
        link="/new-arrivals"
        linkLabel="All drops"
      />
      <div className="grid auto-rows-[220px] grid-cols-2 gap-3 sm:auto-rows-[260px] lg:grid-cols-12 lg:gap-4">
        {tiles.map((c, i) => (
          <Link
            key={c._id || c.slug}
            to={c.link || `/collections/${c.slug}`}
            className={`group relative overflow-hidden rounded-[28px] ${TONES[i % TONES.length]} ${
              i === 0 ? "col-span-2 row-span-2" : "col-span-1"
            } ${SPANS[i] || "lg:col-span-4"}`}
          >
            <img
              src={formatHeroImageUrl(c.image)}
              alt={c.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 text-white sm:p-6">
              <div className="min-w-0">
                {c.subtitle && (
                  <p
                    className={`truncate text-xs font-semibold text-white/75 sm:text-sm ${i === 0 ? "" : "hidden sm:block"}`}
                  >
                    {c.subtitle}
                  </p>
                )}
                <h3
                  className={`font-display font-extrabold leading-none tracking-tight ${i === 0 ? "text-4xl sm:text-5xl" : "text-xl sm:text-3xl"} break-words`}
                >
                  {c.name}
                </h3>
              </div>
              <span
                className={`shrink-0 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45 sm:h-12 sm:w-12 ${i === 0 ? "grid h-10 w-10" : "hidden sm:grid"}`}
              >
                <ArrowUpRight size={18} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ShopByVibe;
