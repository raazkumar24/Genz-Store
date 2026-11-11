import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import {
  getHeroMasterConfig,
  fetchHeroMasterConfig,
  formatHeroImageUrl,
  HERO_CHANNEL_NAME,
} from "../services/heroShowcaseService";

/**
 * ArchivedCatalogSlider Component
 * Editorial Streetwear Campaign Lookbook directly matching Image 1:
 * - Subtitle: "02 - CURATED CAMPAIGN LOOKBOOK" (orange monospace, NO //)
 * - Headline: "THIS SEASON'S" (heavy extended) + "winter drops" (italic serif cursive)
 * - Minimal right link: "VIEW COMPLETE ARCHIVE (09) →"
 * - Borderless sharp rectangular cards (rounded-none)
 * - Badges: "LOOK 01 • MONOCHROME SET", "2 ITEMS IN LOOK"
 * - Action button: "SHOP THIS LOOK ↗" (sharp white button)
 */
const ArchivedCatalogSlider = () => {
  const [config, setConfig] = useState(() => getHeroMasterConfig().archivedCatalog);
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [progress, setProgress] = useState(0);

  // Listen for live updates from Admin Panel (same-tab, cross-tab, focus, storage)
  useEffect(() => {
    const syncLookbook = (masterInput) => {
      const master = masterInput || getHeroMasterConfig();
      if (master?.archivedCatalog) {
        setConfig(master.archivedCatalog);
      }
    };

    // 1. Initial check + fetch fresh from backend DB
    syncLookbook();
    fetchHeroMasterConfig().then((fresh) => {
      if (fresh) syncLookbook(fresh);
    });

    // 2. Same-window event
    const handleUpdate = (e) => syncLookbook(e.detail);

    // 3. Cross-tab storage event
    const handleStorage = (e) => {
      if (e.key === "genz_hero_master_config") {
        try {
          syncLookbook(JSON.parse(e.newValue));
        } catch {
          syncLookbook();
        }
      }
    };

    // 4. Cross-tab BroadcastChannel
    let channel;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel(HERO_CHANNEL_NAME);
        channel.onmessage = (e) => {
          if (e.data?.type === "HERO_CONFIG_UPDATED" && e.data?.config) {
            syncLookbook(e.data.config);
          }
        };
      } catch {}
    }

    // 5. Window focus
    const handleFocus = () => syncLookbook();

    window.addEventListener("heroConfigUpdated", handleUpdate);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("heroConfigUpdated", handleUpdate);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      if (channel) {
        try {
          channel.close();
        } catch {}
      }
    };
  }, []);

  const checkScroll = useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    const max = scrollWidth - clientWidth;
    setProgress(max > 0 ? scrollLeft / max : 0);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const cards = config.cards || [];

  return (
    <section id="archived-drops" className="relative w-full py-16 sm:py-24 overflow-hidden scroll-mt-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 sm:mb-12">
          <div>
            <p className="font-mono text-[11px] sm:text-[12px] text-[var(--color-text-muted)] mb-3">
              {config.campaignTag || "Lookbook"}
            </p>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-poster text-[52px] sm:text-[80px] lg:text-[104px]"
            >
              {config.sectionTitle || "This season's"}{" "}
              <span className="font-editorial text-[var(--color-primary)] text-[0.82em]">
                {config.sectionSubtitle || "winter drops"}
              </span>
            </motion.h2>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <Link to={config.seeAllLink || "/new-arrivals"} className="link-underline text-[14px] font-semibold py-1">
              {config.seeAllText || "View all"}
            </Link>
            <div className="flex">
              <button
                type="button"
                onClick={() => scroll("left")}
                aria-label="Previous looks"
                disabled={!canScrollLeft}
                className="flex h-11 w-11 items-center justify-center border border-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-white disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-current transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                aria-label="Next looks"
                disabled={!canScrollRight}
                className="flex h-11 w-11 items-center justify-center border border-l-0 border-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-white disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-current transition-colors"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-none scroll-smooth snap-x snap-mandatory -mx-4 px-4 scroll-pl-4 sm:mx-0 sm:px-0 sm:scroll-pl-0"
        >
          {cards.map((card, index) => {
            const label = card.badgeLeft || `Look ${String(index + 1).padStart(2, "0")}`;
            return (
              <motion.article
                key={card.id || index}
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 4) * 0.08 }}
                className="group shrink-0 snap-start w-[78vw] sm:w-[340px] lg:w-[400px]"
              >
                <Link to={card.link || "/new-arrivals"} className="block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[var(--color-surface)]">
                    <img
                      src={formatHeroImageUrl(card.image)}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/models/model1.png";
                      }}
                    />
                    <span className="absolute left-0 top-0 bg-[var(--color-bg)] px-2.5 py-1.5 text-[11px] font-semibold">
                      {label}
                    </span>
                    {card.badgeRight && (
                      <span className="absolute right-0 top-0 bg-[var(--color-text)] text-white px-2.5 py-1.5 text-[11px] font-semibold">
                        {card.badgeRight}
                      </span>
                    )}
                  </div>
                  <div className="pt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-[18px] sm:text-[20px] font-extrabold leading-tight tracking-tight">{card.title}</h3>
                      {card.subtitle && (
                        <p className="mt-1 text-[13px] text-[var(--color-text-muted)] line-clamp-2">{card.subtitle}</p>
                      )}
                    </div>
                    <span className="shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center border border-[var(--color-text)] transition-colors group-hover:bg-[var(--color-primary)] group-hover:border-[var(--color-primary)] group-hover:text-white">
                      <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:rotate-45" />
                    </span>
                  </div>
                </Link>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-8 h-px bg-[var(--color-border)] relative">
          <span
            className="absolute left-0 top-[-1px] h-[3px] bg-[var(--color-text)] transition-[width] duration-200"
            style={{ width: `${Math.max(12, progress * 100)}%` }}
          />
        </div>
      </div>
    </section>
  );
};

export default ArchivedCatalogSlider;
