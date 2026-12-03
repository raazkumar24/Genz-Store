import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

/** "Everything in / THE DROP" style section heading shared across pages. */
const SectionHeader = ({ eyebrow, title, accent, link, linkLabel = "View all", children }) => (
  <div className="mb-8 flex flex-col gap-4 font-outfit sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted">{eyebrow}</p>}
      <h2>
        {title && <span className="block text-2xl font-light tracking-tight md:text-3xl">{title}</span>}
        {accent && (
          <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">{accent}</span>
        )}
      </h2>
    </div>
    <div className="flex items-center gap-2">
      {children}
      {link && (
        <Link
          to={link}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
        >
          {linkLabel} <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  </div>
);

export default SectionHeader;
