import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const tones = {
  cloud: "bg-cloud",
  butter: "bg-butter",
  lilac: "bg-lilac",
  mint: "bg-mint",
  blush: "bg-blush",
  ink: "bg-ink text-white",
};

/** Rounded editorial header used at the top of catalog and content pages. */
const PageHero = ({
  eyebrow,
  title,
  accent,
  description,
  crumbs = [],
  tone = "cloud",
  image,
  children,
}) => (
  <section className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
    <div
      className={`relative overflow-hidden rounded-[32px] ${tones[tone]} px-6 py-10 sm:px-10 sm:py-14`}
    >
      <div className="stagger-in relative z-10 max-w-2xl">
        {crumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1 text-xs font-semibold opacity-70"
          >
            <Link to="/" className="hover:underline">
              Home
            </Link>
            {crumbs.map((c) => (
              <React.Fragment key={c}>
                <ChevronRight size={13} />
                <span className="capitalize">{c}</span>
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && (
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-bold text-ink backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {eyebrow}
          </span>
        )}
        <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">
          {title} {accent && <span className="text-outline-primary">{accent}</span>}
        </h1>
        {description && (
          <p className="mt-4 max-w-lg text-sm leading-relaxed opacity-75 sm:text-base">
            {description}
          </p>
        )}
        {children}
      </div>
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 right-0 hidden h-[115%] w-auto max-w-[48%] animate-float-in object-contain object-bottom [animation-delay:150ms] md:block"
        />
      )}
    </div>
  </section>
);

export default PageHero;
