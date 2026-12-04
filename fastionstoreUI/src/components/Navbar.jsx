import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, Heart, LogOut, Search, Shield, User, X } from "lucide-react";
import { clearAuth, getStoredUser, isAdminUser, isLoggedIn as hasAuthToken } from "../utils/auth";
import { subscribeTabEvents } from "../utils/tabSync";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import SearchModal from "./SearchModal";
import { useCollectionsNav } from "../utils/navigation";
import { onImageError } from "../utils/product";

const NAV_LINKS = [
  { label: "Home", to: "/", end: true },
  { label: "Shop", mega: true },
  { label: "New In", to: "/new-arrivals" },
  { label: "Sale", to: "/sale", hot: true },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

/** Compact "GENZ." wordmark in the Field Day style. */
export const Wordmark = ({ className = "" }) => (
  <Link
    to="/"
    aria-label="GenZ Store home"
    className={`inline-flex items-baseline font-outfit text-[19px] font-extrabold tracking-[-0.04em] text-ink ${className}`}
  >
    GENZ<span className="text-brand">.</span>
  </Link>
);

const IconButton = ({ as: Tag = "button", label, count, className = "", children, ...rest }) => (
  <Tag
    aria-label={count ? `${label}, ${count} items` : label}
    className={`relative grid size-9 place-items-center rounded-full text-ink transition hover:bg-ink/5 sm:size-10 ${className}`}
    {...(Tag === "button" ? { type: "button" } : {})}
    {...rest}
  >
    {children}
    {count > 0 && (
      <span
        key={count}
        className="absolute right-1 top-1 grid h-[15px] min-w-[15px] animate-rise place-items-center rounded-full bg-brand px-1 text-[9px] font-bold leading-none text-white sm:right-1.5 sm:top-1.5"
      >
        {count > 99 ? "99+" : count}
      </span>
    )}
  </Tag>
);

/** Underline that glides to whichever nav link is active. */
const ActiveUnderline = () => (
  <motion.span
    layoutId="nav-underline"
    aria-hidden
    className="absolute inset-x-0 bottom-0.5 h-[2px] rounded-full bg-ink"
    transition={{ type: "spring", stiffness: 380, damping: 32 }}
  />
);

const Navbar = () => {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const collectionLinks = useCollectionsNav();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [auth, setAuth] = useState(() => ({
    loggedIn: hasAuthToken(),
    admin: isAdminUser(),
    user: getStoredUser(),
  }));
  const accountRef = useRef(null);
  const megaTimer = useRef(null);

  // Slide the bar away while scrolling down, bring it back on any scroll up.
  const [navHidden, setNavHidden] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    // Sections that pin themselves under the bar (e.g. the GENZ letter hero) need it in place.
    const pinned = [...document.querySelectorAll("[data-keep-nav]")].some((el) => {
      const r = el.getBoundingClientRect();
      return r.top < 80 && r.bottom > 80;
    });
    if (y < 120 || pinned || megaOpen || accountOpen || drawerOpen) setNavHidden(false);
    else if (y - prev > 6) setNavHidden(true);
    else if (prev - y > 6) setNavHidden(false);
  });

  useEffect(() => {
    const show = () => setNavHidden(false);
    window.addEventListener("genz:cart-add", show);
    return () => window.removeEventListener("genz:cart-add", show);
  }, []);

  useEffect(() => {
    const sync = () =>
      setAuth({ loggedIn: hasAuthToken(), admin: isAdminUser(), user: getStoredUser() });
    window.addEventListener("authChange", sync);
    const unsubscribe = subscribeTabEvents(
      {
        AUTH_LOGIN: sync,
        AUTH_LOGOUT: sync,
        STORAGE: sync,
      },
      { storageKeys: ["token", "role", "user"], onFocus: sync },
    );
    return () => {
      window.removeEventListener("authChange", sync);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setMegaOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setAccountOpen(false);
        setMegaOpen(false);
        setDrawerOpen(false);
      }
    };
    const onClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const logout = () => {
    clearAuth();
    window.location.href = "/login";
  };

  const openMega = () => {
    clearTimeout(megaTimer.current);
    setMegaOpen(true);
  };
  const closeMega = () => {
    megaTimer.current = setTimeout(() => setMegaOpen(false), 120);
  };

  const firstName = auth.user?.name?.split(" ")[0];
  const shopActive = location.pathname.startsWith("/collections");
  const linkClass = (active) =>
    `relative py-2 text-[13px] transition-colors ${
      active ? "font-semibold text-ink" : "text-ink/55 hover:text-ink"
    }`;

  return (
    <>
      <header
        className={`sticky top-0 z-50 font-outfit transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          megaOpen ? "bg-canvas/95" : "bg-canvas"
        } ${navHidden ? "-translate-y-full" : ""}`}
      >
        <nav
          className="relative mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 sm:h-16 sm:px-6 md:px-10"
          aria-label="Main"
        >
          <Wordmark className="shrink-0" />

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) =>
              l.mega ? (
                <li key={l.label} onMouseEnter={openMega} onMouseLeave={closeMega}>
                  <button
                    type="button"
                    aria-expanded={megaOpen}
                    onClick={() => setMegaOpen((v) => !v)}
                    className={linkClass(megaOpen || shopActive)}
                  >
                    {l.label}
                    {shopActive && <ActiveUnderline />}
                  </button>
                </li>
              ) : (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => linkClass(isActive)}>
                    {({ isActive }) => (
                      <>
                        {l.label}
                        {l.hot && (
                          <span className="absolute -right-2 top-1.5 size-1.5 rounded-full bg-brand" />
                        )}
                        {isActive && <ActiveUnderline />}
                      </>
                    )}
                  </NavLink>
                </li>
              ),
            )}
          </ul>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <IconButton label="Search (⌘K)" onClick={() => setSearchOpen(true)}>
              <Search size={18} strokeWidth={1.8} />
            </IconButton>

            <span className="hidden sm:block">
              <IconButton as={Link} to="/wishlist" label="Wishlist" count={wishlistCount}>
                <Heart size={18} strokeWidth={1.8} />
              </IconButton>
            </span>

            <div className="relative" ref={accountRef}>
              {auth.loggedIn ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-label="Account"
                  className="grid size-9 place-items-center rounded-full transition hover:bg-ink/5 sm:size-10"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-ink text-[11px] font-semibold uppercase text-white">
                    {firstName?.[0] || "U"}
                  </span>
                </button>
              ) : (
                <IconButton as={Link} to="/login" label="Sign in">
                  <User size={18} strokeWidth={1.8} />
                </IconButton>
              )}
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-11 w-60 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.35)] ring-1 ring-black/5 sm:top-12"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold">{auth.user?.name || "Your account"}</p>
                      <p className="truncate text-xs text-muted">{auth.user?.email}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <MenuLink to="/profile" icon={User}>
                      Profile
                    </MenuLink>
                    <MenuLink to="/wishlist" icon={Heart}>
                      Wishlist
                    </MenuLink>
                    {auth.admin && (
                      <MenuLink to="/admin/dashboard" icon={Shield}>
                        Admin dashboard
                      </MenuLink>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-brand hover:bg-brand/5"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <IconButton as={Link} to="/cart" label="Bag" count={cartCount} data-bag-target="">
              <BagIcon />
            </IconButton>

            <IconButton label="Open menu" onClick={() => setDrawerOpen(true)} className="lg:hidden">
              <span className="flex w-[18px] flex-col gap-[5px]" aria-hidden>
                <span className="h-[1.6px] rounded-full bg-ink" />
                <span className="h-[1.6px] rounded-full bg-ink" />
              </span>
            </IconButton>
          </div>
        </nav>

        {/* Desktop shop menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              onMouseEnter={openMega}
              onMouseLeave={closeMega}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-0 top-full hidden bg-canvas/95 shadow-[0_30px_40px_-30px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:block"
            >
              <div className="mx-auto grid max-w-[1400px] grid-cols-5 gap-5 px-10 pb-8 pt-4">
                {collectionLinks.slice(0, 5).map((c, i) => (
                  <Link key={c.to + c.label} to={c.to} className="group">
                    <div
                      className={`relative aspect-[4/5] overflow-hidden rounded-[18px] ${c.tone} transition-transform duration-500 group-hover:-translate-y-1`}
                      style={{ transform: `rotate(${[-1.5, 1, -1, 1.5, -1][i % 5]}deg)` }}
                    >
                      <img
                        src={c.image}
                        alt=""
                        onError={onImageError}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{c.label}</p>
                        <p className="text-xs text-muted">{c.desc}</p>
                      </div>
                      <ArrowUpRight
                        size={15}
                        className="mt-0.5 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </div>
                  </Link>
                ))}
              </div>
              <p className="pb-5 text-center text-xs text-muted">
                Free shipping over ₹999 · Use <span className="font-semibold text-ink">GENZ10</span> for 10% off
                your first drop
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="fixed inset-0 z-[70] flex h-dvh flex-col overflow-y-auto overscroll-contain bg-canvas px-4 font-outfit sm:px-6 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="sticky top-0 z-10 -mx-4 flex h-14 shrink-0 items-center justify-between bg-canvas/95 px-4 backdrop-blur-md sm:-mx-6 sm:h-16 sm:px-6">
              <Wordmark />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="grid size-9 place-items-center rounded-full bg-ink text-white sm:size-10"
              >
                <X size={17} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setSearchOpen(true);
              }}
              className="mt-2 flex w-full items-center gap-3 rounded-full bg-white px-4 py-2.5 text-left text-xs font-medium text-muted ring-1 ring-black/5 transition hover:text-ink"
            >
              <Search size={15} className="shrink-0 text-ink" />
              <span>Search oversized tees, hoodies, cargos…</span>
            </button>

            <ul className="mt-5 flex flex-col sm:mt-7">
              {[...NAV_LINKS.filter((l) => !l.mega), { label: "Wishlist", to: "/wishlist", wishlist: true }].map(
                (l, i) => (
                  <motion.li
                    key={l.to}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.035 * i, duration: 0.26 }}
                  >
                    <NavLink
                      to={l.to}
                      end={l.end}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 py-1 font-outfit text-[clamp(1.75rem,7.5vw,2.75rem)] font-bold uppercase leading-[1.08] tracking-[-0.03em] ${
                          isActive ? "text-ink" : "text-ink/35"
                        }`
                      }
                    >
                      {l.label}
                      {l.hot && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-white">
                          Live
                        </span>
                      )}
                      {l.wishlist && wishlistCount > 0 && (
                        <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-white">
                          {wishlistCount}
                        </span>
                      )}
                    </NavLink>
                  </motion.li>
                ),
              )}
            </ul>

            <div className="mt-7 sm:mt-9">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Shop by vibe</p>
                <span className="text-[11px] text-muted">{collectionLinks.length} drops</span>
              </div>
              <div className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
                {collectionLinks.map((c) => (
                  <Link key={c.to + c.label} to={c.to} className="w-28 shrink-0 snap-start sm:w-36">
                    <div className={`aspect-[4/5] overflow-hidden rounded-[16px] ${c.tone} ring-1 ring-black/5`}>
                      <img src={c.image} alt="" onError={onImageError} className="h-full w-full object-cover" />
                    </div>
                    <p className="mt-2 truncate text-xs font-semibold leading-tight sm:text-sm">{c.label}</p>
                    <p className="truncate text-[11px] text-muted">{c.desc}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-2 pb-6 pt-7 sm:pt-10">
              {auth.loggedIn ? (
                <>
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-black/5"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-semibold uppercase text-white">
                      {firstName?.[0] || "U"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{auth.user?.name || "Your account"}</span>
                      <span className="block truncate text-xs text-muted">View profile</span>
                    </span>
                    <ArrowUpRight size={15} className="shrink-0 text-muted" />
                  </Link>
                  {auth.admin && (
                    <Link
                      to="/admin/dashboard"
                      className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-semibold ring-1 ring-black/5"
                    >
                      <span className="flex items-center gap-2">
                        <Shield size={16} /> Admin dashboard
                      </span>
                      <ArrowUpRight size={15} className="text-muted" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full rounded-full bg-white px-4 py-3 text-sm font-semibold text-brand ring-1 ring-black/5"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="rounded-full bg-ink py-3 text-center text-sm font-semibold text-white">
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-white py-3 text-center text-sm font-semibold ring-1 ring-black/5"
                  >
                    Join
                  </Link>
                </div>
              )}
              <p className="pt-2 text-center text-[11px] text-muted sm:text-xs">
                Free shipping over ₹999 · <span className="font-semibold text-ink">GENZ10</span> for 10% off
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

const MenuLink = ({ to, icon: Icon, children }) => (
  <Link to={to} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-canvas">
    <Icon size={16} /> {children}
  </Link>
);

/** Thin tote outline, closer to the reference than the default shopping-bag glyph. */
const BagIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

export default Navbar;
