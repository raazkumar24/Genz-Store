import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "New in", to: "/new-arrivals" },
      { label: "Sale", to: "/sale" },
      { label: "Oversized tees", to: "/collections/oversized-tees" },
      { label: "Hoodies", to: "/collections/hoodies" },
      { label: "Cargos", to: "/collections/cargos" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact", to: "/contact" },
      { label: "Your bag", to: "/cart" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Account", to: "/profile" },
    ],
  },
  {
    title: "GenZ",
    links: [
      { label: "About", to: "/about" },
      { label: "Men", to: "/collections/men" },
      { label: "Women", to: "/collections/women" },
    ],
  },
];

const SOCIALS = [
  { label: "Instagram", href: "#" },
  { label: "X / Twitter", href: "#" },
  { label: "YouTube", href: "#" },
];

const Footer = () => {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  return (
    <footer className="bg-[var(--color-text)] text-[var(--color-bg)] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-14 border-b border-white/15">
          <div className="lg:col-span-5">
            <h2 className="font-poster text-[44px] sm:text-[60px]">
              Get the drop <span className="font-editorial text-[var(--color-volt)] text-[0.85em]">first</span>
            </h2>
            <p className="mt-3 text-[14px] text-white/60 max-w-[38ch]">
              One email when a new drop lands. No daily spam, unsubscribe whenever.
            </p>
            {joined ? (
              <p className="mt-6 h-12 flex items-center text-[14px] font-semibold text-[var(--color-volt)]">
                You're on the list. See you at the next drop.
              </p>
            ) : (
              <form
                className="mt-6 flex max-w-md border-b border-white/40 focus-within:border-[var(--color-volt)] transition-colors"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) setJoined(true);
                }}
              >
                <label htmlFor="footer-email" className="sr-only">Email address</label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 h-12 bg-transparent text-[15px] text-white placeholder:text-white/35 focus:outline-none"
                />
                <button type="submit" className="group flex items-center gap-2 text-[14px] font-semibold hover:text-[var(--color-volt)] transition-colors">
                  Join <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 lg:col-start-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="font-mono text-[11px] text-white/45 mb-4">{col.title}</h3>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="link-underline text-[14px] text-white/85 hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h3 className="font-mono text-[11px] text-white/45 mb-4">Follow</h3>
              <ul className="space-y-2.5">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="link-underline text-[14px] text-white/85 hover:text-white">{s.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between gap-3 py-6 text-[12px] text-white/45">
          <p>© {new Date().getFullYear()} GenZ Store. Made for the group chat.</p>
          <p className="font-mono">Prices in INR, incl. taxes</p>
        </div>
      </div>

      {/* Oversized wordmark, rises in as you reach the bottom */}
      <motion.div
        initial={{ y: "40%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="font-poster text-[50vw] leading-[0.72] text-center whitespace-nowrap text-[var(--color-primary)] select-none -mb-[9vw]"
        aria-hidden="true"
      >
        GENZ
      </motion.div>
    </footer>
  );
};

export default Footer;
