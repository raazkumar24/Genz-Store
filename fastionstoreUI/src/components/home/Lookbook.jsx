import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";
import { softCase } from "./useHeroConfig";
import SectionHeader from "./SectionHeader";

const Lookbook = ({ catalog }) => {
  const cards = (catalog?.cards || []).slice(0, 3);
  if (cards.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeader
        eyebrow={softCase(catalog.campaignTag) || "Lookbook"}
        title={softCase(catalog.sectionTitle) || "This season’s"}
        accent={catalog.sectionSubtitle || "looks"}
        link={catalog.seeAllLink || "/new-arrivals"}
        linkLabel="See the archive"
      />
      <div className="grid gap-3 md:grid-cols-3 md:gap-4">
        {cards.map((card, i) => (
          <Link
            key={card.id || i}
            to={card.link || "/new-arrivals"}
            className={`group relative overflow-hidden rounded-[28px] bg-ink ${i === 1 ? "md:translate-y-10" : ""}`}
          >
            <div className="aspect-[3/4]">
              <img
                src={formatHeroImageUrl(card.image)}
                alt={softCase(card.title)}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
            {card.badgeLeft && (
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-ink backdrop-blur">
                {softCase(card.badgeLeft)}
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
              <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                {softCase(card.title)}
              </h3>
              {card.subtitle && (
                <p className="mt-1.5 line-clamp-2 text-sm text-white/70">{card.subtitle}</p>
              )}
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold">
                {softCase(card.buttonText) || "Shop this look"}
                <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Lookbook;
