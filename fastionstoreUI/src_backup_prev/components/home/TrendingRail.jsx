import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "../ProductCard";
import { CardSkeleton } from "../ProductGrid";
import { isTrending } from "../../utils/product";
import SectionHeader from "./SectionHeader";

const TrendingRail = ({ products, loading }) => {
  const scroller = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const items = useMemo(() => {
    const hot = products.filter(isTrending);
    return (hot.length >= 4 ? hot : [...hot, ...products.filter((p) => !isTrending(p))]).slice(
      0,
      10,
    );
  }, [products]);

  const updateEdges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges, items.length, loading]);

  const scroll = (dir) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  if (!loading && items.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Right now" title="Trending" accent="this week">
          <div className="flex gap-2">
            {[-1, 1].map((d) => {
              const disabled = d < 0 ? edges.start : edges.end;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => scroll(d)}
                  disabled={disabled}
                  aria-label={d < 0 ? "Scroll left" : "Scroll right"}
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:h-11 sm:w-11"
                >
                  {d < 0 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                </button>
              );
            })}
          </div>
        </SectionHeader>

        {/* Cards are sized so a whole number fits per view: 2 / 3 / 4 */}
        <div
          ref={scroller}
          onScroll={updateEdges}
          className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 sm:gap-5"
        >
          {(loading ? Array.from({ length: 4 }) : items).map((p, i) => (
            <div
              key={p?._id || i}
              className="w-[calc((100%-0.75rem)/2)] min-w-0 shrink-0 snap-start sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]"
            >
              {loading ? <CardSkeleton /> : <ProductCard product={p} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingRail;
