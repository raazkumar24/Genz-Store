import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Wordmark } from "./Navbar";
import Magnetic from "./ui/Magnetic";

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
  {
    icon: RotateCcw,
    title: "14-day exchange",
    text: "Doorstep pickup, no drama",
  },
  { icon: ShieldCheck, title: "Secure checkout", text: "UPI, cards & COD" },
];

const WORD = ["G", "E", "N", "Z"];

/** One letter of the footer wordmark; later letters start lower, so the word rises in a ripple. */
function RisingLetter({ char, index, progress, still }) {
  const y = useTransform(progress, [0, 1], [`${70 + index * 28}%`, "0%"]);
  const rotate = useTransform(progress, [0, 1], [index % 2 ? 6 : -6, 0]);
  return (
    <motion.span className="inline-block" style={still ? undefined : { y, rotate }}>
      {char}
    </motion.span>
  );
}

const Footer = () => {
  const panelRef = useRef(null);
  const still = useReducedMotion();
  // 0 when the panel's top enters the viewport, 1 once its bottom is fully in view.
  const { scrollYProgress } = useScroll({ target: panelRef, offset: ["start end", "end end"] });

  return (
  <footer className="mt-16 font-outfit">
    <div className="mx-auto mb-10 grid max-w-7xl gap-6 px-5 sm:grid-cols-3 sm:px-6 lg:px-8">
      {PERKS.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white ring-1 ring-black/5">
            <Icon size={17} />
          </span>
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted">{text}</p>
          </div>
        </div>
      ))}
    </div>

    <div ref={panelRef} className="relative overflow-hidden rounded-t-[32px] bg-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-[22vw] pt-14 sm:px-6 md:pb-[13vw] lg:grid-cols-[1.3fr_2fr] lg:px-8 lg:pt-20">
        <div>
          <Wordmark className="text-2xl" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            Heavyweight clothes for days off. Made in small runs, every Friday.
            Designed in India, worn everywhere.
          </p>
          <Magnetic className="mt-7">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand"
            >
              Join the crew — get 10% off <ArrowUpRight size={15} />
            </Link>
          </Magnetic>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold">{col.title}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="text-sm text-muted transition-colors hover:text-ink"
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

      <p
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.16em] select-none whitespace-nowrap text-center text-[20vw] font-black leading-none tracking-[-0.05em] text-ink/[0.05]"
      >
        {WORD.map((char, i) => (
          <RisingLetter key={char} char={char} index={i} progress={scrollYProgress} still={still} />
        ))}
      </p>
      <div className="relative mx-auto flex max-w-7xl flex-col gap-1 px-5 pb-5 text-[11px] text-muted sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} GenZ Store. All rights reserved.</p>
        <p>Made with heavyweight cotton & good vibes.</p>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
