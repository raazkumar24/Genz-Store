import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Shield,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { clearAuth, getStoredUser, isAdminUser, isLoggedIn as hasAuthToken } from "../utils/auth";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import SearchModal from "./SearchModal";
import Logo from "./Logo";
import { COLLECTION_LINKS } from "../utils/navigation";

const NAV_LINKS = [
  { label: "New In", to: "/new-arrivals" },
  { label: "Sale", to: "/sale", hot: true },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const CountBadge = ({ count }) =>
  count > 0 ? (
    <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-white ring-2 ring-canvas">
      {count > 99 ? "99+" : count}
    </span>
  ) : null;

const IconLink = ({ to, label, count, children }) => (
  <Link
    to={to}
    aria-label={label}
    className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5"
  >
    {children}
    <CountBadge count={count} />
  </Link>
);

const Navbar = () => {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sync = () =>
      setAuth({ loggedIn: hasAuthToken(), admin: isAdminUser(), user: getStoredUser() });
    window.addEventListener("storage", sync);
    window.addEventListener("authChange", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("authChange", sync);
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
  const hideTabBar = /^\/(products|cart)/.test(location.pathname);
  const linkClass = ({ isActive }) =>
    `relative rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? "bg-ink text-white" : "text-ink hover:bg-ink/5"
    }`;

  return (
    <>
      <div className="bg-ink text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-2 px-4 text-center text-[12px] font-semibold sm:text-[13px]">
          <span className="hidden sm:inline">Free shipping on orders over ₹999</span>
          <span className="hidden text-white/30 sm:inline">•</span>
          <span>
            Use <span className="rounded-full bg-brand px-2 py-0.5 font-bold">GENZ10</span> for 10%
            off your first drop
          </span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-line bg-canvas/85 backdrop-blur-xl"
            : "border-b border-transparent bg-canvas"
        }`}
      >
        <nav
          className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8"
          aria-label="Main"
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="-ml-2 grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <Logo className="lg:mr-6" />

          <div className="hidden items-center gap-1 lg:flex">
            <div className="relative" onMouseEnter={openMega} onMouseLeave={closeMega}>
              <button
                type="button"
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  megaOpen || location.pathname.startsWith("/collections")
                    ? "bg-ink text-white"
                    : "hover:bg-ink/5"
                }`}
              >
                Shop{" "}
                <ChevronDown size={15} className={`transition ${megaOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
                {l.hot && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
                )}
              </NavLink>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="mr-1 hidden h-10 w-56 items-center gap-2 whitespace-nowrap lg:w-72 rounded-full border border-line bg-white px-4 text-sm text-muted transition hover:border-ink/30 md:flex"
            >
              <Search size={16} />
              <span className="flex-1 truncate text-left">Search tees, hoodies…</span>
              <kbd className="rounded-md bg-canvas px-1.5 py-0.5 text-[11px] font-semibold">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5 md:hidden"
            >
              <Search size={20} />
            </button>
            <span className="hidden sm:block">
              <IconLink to="/wishlist" label="Wishlist" count={wishlistCount}>
                <Heart size={20} />
              </IconLink>
            </span>
            <IconLink to="/cart" label="Bag" count={cartCount}>
              <ShoppingBag size={20} />
            </IconLink>

            <div className="relative hidden sm:block" ref={accountRef}>
              {auth.loggedIn ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  className="ml-1 inline-flex h-10 items-center gap-2 rounded-full bg-ink pl-1 pr-3 text-sm font-semibold text-white transition hover:bg-ink-soft"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand font-display text-sm font-bold uppercase">
                    {firstName?.[0] || "U"}
                  </span>
                  <span className="hidden max-w-24 truncate lg:inline">
                    {firstName || "Account"}
                  </span>
                  <ChevronDown size={14} />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="ml-1 inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-bold text-white transition hover:bg-brand"
                >
                  Sign in
                </Link>
              )}
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-60 rounded-2xl border border-line bg-white p-2 shadow-xl"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold">
                        {auth.user?.name || "Your account"}
                      </p>
                      <p className="truncate text-xs text-muted">{auth.user?.email}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <Link
                      to="/profile"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-canvas"
                    >
                      <User size={16} /> Profile
                    </Link>
                    <Link
                      to="/wishlist"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-canvas"
                    >
                      <Heart size={16} /> Wishlist
                    </Link>
                    {auth.admin && (
                      <Link
                        to="/admin/dashboard"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-canvas"
                      >
                        <Shield size={16} /> Admin dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-brand hover:bg-brand/5"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </nav>

        {/* Desktop mega menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              onMouseEnter={openMega}
              onMouseLeave={closeMega}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-canvas/95 backdrop-blur-xl lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-5 gap-4 px-8 py-6">
                {COLLECTION_LINKS.map((c) => (
                  <Link key={c.to} to={c.to} className="group">
                    <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl ${c.tone}`}>
                      <img
                        src={c.image}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{c.label}</p>
                        <p className="text-xs text-muted">{c.desc}</p>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="mt-0.5 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div
            className="fixed inset-0 z-[70] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <motion.div
              className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col overflow-y-auto rounded-r-[28px] bg-canvas"
            >
              <div className="flex items-center justify-between px-5 pt-5">
                <Logo />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="grid h-10 w-10 place-items-center rounded-full bg-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-5 pt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted">
                  Shop by vibe
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {COLLECTION_LINKS.map((c) => (
                    <Link key={c.to} to={c.to} className={`rounded-2xl ${c.tone} p-3.5`}>
                      <p className="text-sm font-bold leading-tight">{c.label}</p>
                      <p className="mt-0.5 text-[11px] text-ink/60">{c.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col px-3 pt-6">
                {[
                  { label: "Home", to: "/" },
                  ...NAV_LINKS,
                  { label: "Wishlist", to: "/wishlist" },
                ].map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.to === "/"}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-2xl px-3 py-3 font-display text-2xl font-bold transition ${
                        isActive ? "text-brand" : "hover:bg-white"
                      }`
                    }
                  >
                    {l.label}
                    {l.hot && (
                      <span className="rounded-full bg-brand px-2 py-0.5 font-sans text-[11px] text-white">
                        Live
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>

              <div className="mt-auto space-y-2 p-5">
                {auth.loggedIn ? (
                  <>
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 rounded-2xl bg-white p-3"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-display font-bold uppercase text-white">
                        {firstName?.[0] || "U"}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold">
                          {auth.user?.name || "Your account"}
                        </span>
                        <span className="block truncate text-xs text-muted">View profile</span>
                      </span>
                    </Link>
                    {auth.admin && (
                      <Link
                        to="/admin/dashboard"
                        className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold"
                      >
                        <Shield size={16} /> Admin dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full rounded-full border border-line px-4 py-3 text-sm font-bold text-brand"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      className="rounded-full bg-ink py-3 text-center text-sm font-bold text-white"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-full border border-ink py-3 text-center text-sm font-bold"
                    >
                      Join
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile bottom tab bar */}
      {!hideTabBar && (
        <nav
          aria-label="Quick"
          className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full bg-ink/95 px-2 py-1.5 text-white shadow-2xl backdrop-blur md:hidden"
        >
          {[
            { to: "/", label: "Home", icon: Home, end: true },
            { to: "/new-arrivals", label: "Shop", icon: LayoutGrid },
            { to: "/wishlist", label: "Saved", icon: Heart, count: wishlistCount },
            { to: "/cart", label: "Bag", icon: ShoppingBag, count: cartCount },
            { to: auth.loggedIn ? "/profile" : "/login", label: "You", icon: User },
          ].map(({ to, label, icon: Icon, end, count }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
                  isActive ? "text-brand" : "text-white/70"
                }`
              }
            >
              <Icon size={20} />
              {label}
              {count > 0 && (
                <span className="absolute right-1.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                  {count}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      )}

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

export default Navbar;
