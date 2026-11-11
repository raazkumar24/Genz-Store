import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const SectionHeader = ({ eyebrow, title, accent, link, linkLabel = "View all", children }) => (
  <div className="mb-7 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">{eyebrow}</p>
      )}
      <h2 className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-5xl">
        {title} {accent && <span className="text-outline-primary">{accent}</span>}
      </h2>
    </div>
    <div className="flex items-center gap-2">
      {children}
      {link && (
        <Link
          to={link}
          className="group inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 text-sm font-bold transition hover:border-ink hover:bg-ink hover:text-white"
        >
          {linkLabel} <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  </div>
);

export default SectionHeader;
