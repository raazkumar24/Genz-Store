import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import CardStack from "./ui/CardStack";

/**
 * Field Day style page header: a light lead-in line over a bold uppercase word,
 * with an optional fan of products (or any custom `aside`) on the right.
 */
const PageHero = ({ eyebrow, title, accent, description, crumbs = [], products = [], productOffset = 0, aside, children }) => (
  <section className="mx-auto w-full max-w-7xl px-5 pb-6 pt-8 font-outfit sm:px-6 md:pt-14 lg:px-8">
    <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="stagger-in min-w-0">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted">
            <Link to="/" className="transition-colors hover:text-ink">
              Home
            </Link>
            {crumbs.map((c) => (
              <React.Fragment key={c}>
                <ChevronRight size={12} />
                <span className="capitalize text-ink">{c}</span>
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-muted">{eyebrow}</p>}
        <h1 className="mt-2">
          {title && <span className="block text-3xl font-light tracking-tight md:text-5xl">{title}</span>}
          {accent && (
            <span className="block text-[15vw] font-bold uppercase leading-[0.9] tracking-[-0.035em] sm:text-7xl md:text-8xl">
              {accent}
            </span>
          )}
        </h1>
        {description && <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/65">{description}</p>}
        {children && <div className="mt-7">{children}</div>}
      </div>
      {aside ? (
        <div className="min-w-0 animate-float-in [animation-delay:150ms]">{aside}</div>
      ) : (
        products.length > 0 && (
          <div className="flex min-w-0 justify-center md:justify-end">
            <CardStack products={products} offset={productOffset} size={132} />
          </div>
        )
      )}
    </div>
  </section>
);

export default PageHero;
