import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "New arrivals", to: "/new-arrivals" },
      { label: "Oversized tees", to: "/collections/oversized-tees" },
      { label: "Hoodies", to: "/collections/hoodies" },
      { label: "Cargos", to: "/collections/cargos" },
      { label: "Sale", to: "/sale" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact us", to: "/contact" },
      { label: "Your bag", to: "/cart" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Account", to: "/profile" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About GenZ", to: "/about" },
      { label: "Men", to: "/collections/men" },
      { label: "Women", to: "/collections/women" },
    ],
  },
];

const PERKS = [
  { icon: Truck, title: "Free shipping", text: "On every order over ₹999" },
  { icon: RotateCcw, title: "14-day exchange", text: "Doorstep pickup, no drama" },
  { icon: ShieldCheck, title: "Secure checkout", text: "UPI, cards & COD" },
];

const Footer = () => (
  <footer className="px-3 pb-24 pt-16 sm:px-4 md:pb-4">
    <div className="mx-auto mb-4 grid max-w-7xl gap-3 sm:grid-cols-3">
      {PERKS.map(({ icon: Icon, title, text }) => (
        <div
          key={title}
          className="flex items-center gap-4 rounded-[24px] border border-line bg-white p-5"
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-canvas">
            <Icon size={20} />
          </span>
          <div>
            <p className="text-sm font-bold">{title}</p>
            <p className="text-xs text-muted">{text}</p>
          </div>
        </div>
      ))}
    </div>

    <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-ink text-white">
      <div className="grid gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1.3fr_2fr] lg:py-16">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Heavyweight basics and loud graphics for the main characters. Designed in India, worn
            everywhere.
          </p>
          <Link
            to="/register"
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-brand py-2 pl-5 pr-2 text-sm font-bold transition hover:bg-brand-dark"
          >
            Join the crew — get 10% off
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink transition group-hover:rotate-45">
              <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-white/40">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="text-sm font-medium text-white/80 transition hover:text-brand"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Wordmark: both words always stay on one line */}
      <div
        aria-hidden="true"
        className="flex select-none items-baseline justify-center gap-[0.18em] overflow-hidden whitespace-nowrap px-4 font-display text-[15.5vw] font-extrabold leading-[0.8] tracking-[-0.07em] xl:text-[12.5rem]"
      >
        <span className="text-white/[0.07]">GenZ</span>
        <span className="text-brand/25">Store</span>
      </div>

      <div className="flex flex-col gap-2 border-t border-white/10 px-6 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p>© {new Date().getFullYear()} GenZ Store. All rights reserved.</p>
        <p>Made with heavyweight cotton & good vibes.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
