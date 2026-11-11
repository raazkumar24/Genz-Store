import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { formatHeroImageUrl } from "../../services/heroShowcaseService";

const EASE = [0.16, 1, 0.3, 1];

/**
 * Editorial product tile used by the "Two to watch" homepage section.
 */
export const DropTile = ({
  to,
  image,
  fallbackImage = "/models/model1.png",
  label,
  tag,
  brand,
  name,
  price,
  originalPrice,
  note,
  dark = false,
  field = "var(--color-surface)",
  index = 0,
}) => {
  const fmt = (v) => (v === undefined || v === null || v === "" ? null : `₹${Number(v).toLocaleString("en-IN")}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE, delay: index * 0.1 }}
    >
      <Link to={to} className="group block">
        <div
          className="relative aspect-[4/5] sm:aspect-[5/6] overflow-hidden"
          style={{ backgroundColor: dark ? "var(--color-text)" : field }}
        >
          <img
            src={formatHeroImageUrl(image || fallbackImage)}
            alt={name}
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImage;
            }}
          />

          <div className="absolute left-0 top-0 flex items-stretch text-[11px] font-semibold">
            {label && <span className="bg-[var(--color-text)] text-white px-2.5 py-1.5">{label}</span>}
            {tag && <span className="bg-[var(--color-bg)] text-[var(--color-text)] px-2.5 py-1.5">{tag}</span>}
          </div>

          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
            <div className="flex items-center justify-between bg-[var(--color-text)] text-white px-4 py-3 text-[13px] font-semibold">
              View product
              <ArrowUpRight size={16} />
            </div>
          </div>
        </div>

        <div className="flex items-start justify-between gap-4 pt-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] text-[var(--color-text-subtle)] truncate">
              {brand}
              {note ? ` — ${note}` : ""}
            </p>
            <h3 className="mt-1 text-[18px] sm:text-[22px] font-extrabold leading-tight tracking-tight group-hover:text-[var(--color-primary)] transition-colors line-clamp-1">
              {name}
            </h3>
          </div>
          <div className="shrink-0 text-right">
            <span className="block text-[18px] sm:text-[20px] font-bold tabular-nums">{fmt(price)}</span>
            {fmt(originalPrice) && Number(originalPrice) > Number(price) && (
              <span className="block text-[12px] text-[var(--color-text-subtle)] line-through tabular-nums">{fmt(originalPrice)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default DropTile;
