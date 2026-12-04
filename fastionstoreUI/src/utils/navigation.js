import { useEffect, useState } from "react";
import { fetchAllCollections, getCachedCollections } from "../services/collectionService";
import { formatHeroImageUrl } from "../services/heroShowcaseService";
import { optimiseImage } from "../components/drop/adapt";
import { subscribeTabEvents } from "./tabSync";

const TONES = ["bg-cloud", "bg-lilac", "bg-mint", "bg-butter", "bg-blush"];

// Fallback collection shortcuts when API hasn't responded yet
export const COLLECTION_LINKS = [
  {
    label: "Oversized Tees",
    to: "/collections/oversized-tees",
    desc: "Boxy 280 GSM cuts",
    tone: "bg-cloud",
    image: "/models/model1.png",
  },
  {
    label: "Hoodies & Sweats",
    to: "/collections/hoodies",
    desc: "Brushed fleece, drop shoulder",
    tone: "bg-lilac",
    image: "/models/squad_5_models.png",
  },
  {
    label: "Cargos & Bottoms",
    to: "/collections/cargos",
    desc: "Parachute & baggy fits",
    tone: "bg-mint",
    image: "/collections/baggy_pants.png",
  },
  {
    label: "Men",
    to: "/collections/men",
    desc: "Core oversized rotation",
    tone: "bg-butter",
    image: "/models/model3.png",
  },
  {
    label: "Women",
    to: "/collections/women",
    desc: "Crop, boxy & street",
    tone: "bg-blush",
    image: "/models/model2.png",
  },
];

const mapCollections = (list) => {
  if (!Array.isArray(list) || list.length === 0) return COLLECTION_LINKS;
  const active = list
    .filter((c) => c && c.isActive !== false)
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  if (active.length === 0) return COLLECTION_LINKS;

  return active.map((c, i) => ({
    label: c.name || "Collection",
    to: c.link || `/collections/${c.slug || ""}`,
    desc: c.subtitle || "Explore the drop",
    tone: TONES[i % TONES.length],
    image: optimiseImage(formatHeroImageUrl(c.image), 600) || COLLECTION_LINKS[i % COLLECTION_LINKS.length].image,
  }));
};

/** Live collections list from Admin / API, used by Navbar "Shop" menu, drawer, and Collection tabs. */
export const useCollectionsNav = () => {
  const [links, setLinks] = useState(() => mapCollections(getCachedCollections()));

  useEffect(() => {
    let alive = true;
    fetchAllCollections().then((data) => {
      if (alive && Array.isArray(data) && data.length > 0) {
        setLinks(mapCollections(data));
      }
    });
    const onUpdate = (e) => {
      if (Array.isArray(e.detail)) setLinks(mapCollections(e.detail));
    };
    window.addEventListener("collectionsUpdated", onUpdate);
    const unsubscribe = subscribeTabEvents(
      {
        COLLECTIONS_UPDATED: (list) => {
          if (Array.isArray(list)) setLinks(mapCollections(list));
        },
        STORAGE: () => {
          const cached = getCachedCollections();
          if (Array.isArray(cached)) setLinks(mapCollections(cached));
        },
      },
      { storageKeys: ["genz_collections_cache"] },
    );
    return () => {
      alive = false;
      window.removeEventListener("collectionsUpdated", onUpdate);
      unsubscribe();
    };
  }, []);

  return links;
};
