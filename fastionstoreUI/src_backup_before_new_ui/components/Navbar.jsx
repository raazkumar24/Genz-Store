import React, { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Search, Heart, ShoppingBag, X, LogOut, Shield, ArrowUpRight } from "lucide-react";
import {
  clearAuth,
  isAdminUser,
  isLoggedIn as hasAuthToken,
  getStoredUser,
} from "../utils/auth";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import SearchModal from "./SearchModal";

const EASE = [0.16, 1, 0.3, 1];

const navLinks = [
  { label: "Home", to: "/" },
  { label: "New in", to: "/new-arrivals" },
  { label: "Sale", to: "/sale", isSale: true },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const collectionLinks = [
  { label: "Oversized Tees", to: "/collections/oversized-tees", note: "Boxy, 240–280 GSM", image: "/models/model1.png" },
  { label: "Hoodies & Sweats", to: "/collections/hoodies", note: "Brushed fleece, drop shoulder", image: "/models/model3.png" },
  { label: "Cargos & Bottoms", to: "/collections/cargos", note: "Parachute, baggy, multi-pocket", image: "/collections/baggy_pants.png" },
  { label: "Men", to: "/collections/men", note: "Core fits, neutral tones", image: "/models/model4.png" },
  { label: "Women", to: "/collections/women", note: "Crops, oversized, street", image: "/models/model2.png" },
];

const Count = ({ value }) => (
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.span
      key={value}
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -8, opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="inline-block tabular-nums"
    >
      {value}
    </motion.span>
  </AnimatePresence>
);

const Navbar = () => {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAdminLink, setShowAdminLink] = useState(isAdminUser());
  const [isLoggedIn, setIsLoggedIn] = useState(hasAuthToken());
  const [currentUser, setCurrentUser] = useState(getStoredUser());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);

  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const syncAuthState = () => {
      setShowAdminLink(isAdminUser());
      setIsLoggedIn(hasAuthToken());
      setCurrentUser(getStoredUser());
    };
    window.addEventListener("storage", syncAuthState);
    window.addEventListener("authChange", syncAuthState);
    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("authChange", syncAuthState);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsCollectionsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsCollectionsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = () => {
    clearAuth();
    setIsLoggedIn(false);
    setShowAdminLink(false);
    setIsMobileMenuOpen(false);
    window.location.href = "/login";
  };

  const firstName = currentUser?.name?.split(" ")[0];
  const initial = (currentUser?.name || currentUser?.email || "U")[0]?.toUpperCase();

  const desktopLinkClass = ({ isActive }) =>
    `link-underline py-1 text-[13px] font-medium transition-colors ${
      isActive ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
    }`;

  return (
    <>
      <header
        className={`relative w-full z-40 bg-[var(--color-bg)] transition-[border-color] duration-300 border-b ${
          isScrolled ? "border-[var(--color-text)]" : "border-transparent"
        }`}
        onMouseLeave={() => setIsCollectionsOpen(false)}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          {/* Mobile */}
          <nav className="flex h-14 items-center justify-between md:hidden">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setIsMobileMenuOpen(true)}
              className="flex h-10 items-center gap-2 text-[13px] font-semibold"
            >
              <span className="flex flex-col gap-[5px]">
                <span className="block h-[2px] w-5 bg-current" />
                <span className="block h-[2px] w-3.5 bg-current" />
              </span>
              Menu
            </button>

            <Link to="/" className="absolute left-1/2 -translate-x-1/2" aria-label="GenZ home">
              <img src="/branding/logo.svg" alt="GenZ" className="h-7 w-auto" />
            </Link>

            <div className="flex items-center gap-3">
              <button type="button" aria-label="Search" onClick={() => setIsSearchModalOpen(true)} className="h-10 w-8 flex items-center justify-center">
                <Search size={19} strokeWidth={1.8} />
              </button>
              <NavLink to="/cart" aria-label="Bag" className="flex h-10 items-center gap-1 text-[13px] font-semibold">
                <ShoppingBag size={19} strokeWidth={1.8} />
                <Count value={cartCount} />
              </NavLink>
            </div>
          </nav>

          {/* Desktop */}
          <nav className={`hidden md:grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-300 ${isScrolled ? "h-14" : "h-[72px]"}`}>
            <div className="flex items-center gap-7">
              <Link to="/" aria-label="GenZ home" className="shrink-0">
                <img src="/branding/logo.svg" alt="GenZ" className="h-8 w-auto" />
              </Link>
            </div>

            <div className="flex items-center gap-7 lg:gap-9">
              <NavLink to="/" end className={desktopLinkClass}>Home</NavLink>
              <button
                type="button"
                onMouseEnter={() => setIsCollectionsOpen(true)}
                onClick={() => setIsCollectionsOpen((v) => !v)}
                aria-expanded={isCollectionsOpen}
                className={`link-underline py-1 text-[13px] font-medium transition-colors ${
                  isCollectionsOpen ? "text-[var(--color-text)] [background-size:100%_1.5px]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                }`}
              >
                Shop
              </button>
              {navLinks.slice(1).map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onMouseEnter={() => setIsCollectionsOpen(false)}
                  className={(state) =>
                    l.isSale
                      ? `link-underline py-1 text-[13px] font-semibold text-[var(--color-primary)]`
                      : desktopLinkClass(state)
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </div>

            <div className="flex items-center justify-end gap-5">
              <button
                type="button"
                onClick={() => setIsSearchModalOpen(true)}
                className="group flex items-center gap-2 text-[13px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
              >
                <Search size={16} strokeWidth={2} />
                <span className="hidden lg:inline">Search</span>
                <kbd className="hidden lg:inline font-mono text-[10px] border border-[var(--color-border)] px-1.5 py-0.5 text-[var(--color-text-subtle)] group-hover:border-[var(--color-text)] transition-colors">
                  ⌘K
                </kbd>
              </button>

              <NavLink to="/wishlist" className="flex items-center gap-1.5 text-[13px] font-medium hover:text-[var(--color-primary)] transition-colors" aria-label="Wishlist">
                <Heart size={16} strokeWidth={2} />
                {wishlistCount > 0 && <Count value={wishlistCount} />}
              </NavLink>

              {showAdminLink && (
                <NavLink to="/admin" className="flex items-center hover:text-[var(--color-primary)] transition-colors" title="Admin" aria-label="Admin">
                  <Shield size={16} strokeWidth={2} />
                </NavLink>
              )}

              {isLoggedIn ? (
                <div className="relative group">
                  <NavLink to="/profile" className="flex items-center gap-2 text-[13px] font-medium">
                    <span className="flex h-7 w-7 items-center justify-center bg-[var(--color-text)] text-white text-[11px] font-bold">
                      {initial}
                    </span>
                    <span className="hidden lg:inline max-w-[90px] truncate">{firstName || "Account"}</span>
                  </NavLink>
                  <div className="absolute right-0 top-full pt-3 w-52 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
                    <div className="border border-[var(--color-text)] bg-[var(--color-bg-secondary)] shadow-print">
                      <p className="px-4 pt-3 pb-2 text-xs text-[var(--color-text-muted)] truncate border-b border-[var(--color-border)]">
                        {currentUser?.email || currentUser?.name}
                      </p>
                      <NavLink to="/profile" className="block px-4 py-2.5 text-[13px] hover:bg-[var(--color-surface)]">Profile & orders</NavLink>
                      {showAdminLink && (
                        <NavLink to="/admin" className="block px-4 py-2.5 text-[13px] hover:bg-[var(--color-surface)]">Admin portal</NavLink>
                      )}
                      <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] border-t border-[var(--color-border)]">
                        <LogOut size={14} /> Log out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink to="/login" className="link-underline py-1 text-[13px] font-medium">Sign in</NavLink>
              )}

              <NavLink
                to="/cart"
                className="flex items-center gap-2 h-9 pl-3 pr-3.5 bg-[var(--color-text)] text-white text-[13px] font-semibold hover:bg-[var(--color-primary)] transition-colors"
              >
                <ShoppingBag size={15} strokeWidth={2} />
                Bag
                <span className="font-mono text-[11px] opacity-70">(<Count value={cartCount} />)</span>
              </NavLink>
            </div>
          </nav>
        </div>

        {/* Shop mega panel */}
        <AnimatePresence>
          {isCollectionsOpen && (
            <motion.div
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{ clipPath: "inset(0 0 0% 0)" }}
              exit={{ clipPath: "inset(0 0 100% 0)" }}
              transition={{ duration: 0.45, ease: EASE }}
              className="absolute inset-x-0 top-full hidden md:block bg-[var(--color-bg)] border-y border-[var(--color-text)]"
            >
              <div className="mx-auto max-w-[1400px] px-10 py-8 grid grid-cols-12 gap-10">
                <div className="col-span-7 flex flex-col">
                  <p className="font-mono text-[11px] text-[var(--color-text-subtle)] mb-3">Shop by category</p>
                  {collectionLinks.map((c, i) => (
                    <Link
                      key={c.to}
                      to={c.to}
                      onMouseEnter={() => setPreviewIdx(i)}
                      className="group flex items-baseline justify-between border-b border-[var(--color-border)] py-2.5"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[11px] text-[var(--color-text-subtle)]">0{i + 1}</span>
                        <span className={`font-poster text-[40px] transition-[color,transform] duration-300 group-hover:translate-x-2 ${previewIdx === i ? "text-[var(--color-text)]" : "text-ink/30"}`}>
                          {c.label}
                        </span>
                      </span>
                      <span className="text-[13px] text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
                        {c.note}
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="col-span-5 relative aspect-[4/3] bg-[var(--color-lilac)] overflow-hidden">
                  <AnimatePresence mode="popLayout">
                    <motion.img
                      key={collectionLinks[previewIdx].image}
                      src={collectionLinks[previewIdx].image}
                      alt=""
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="absolute inset-0 h-full w-full object-contain object-bottom"
                    />
                  </AnimatePresence>
                  <Link
                    to={collectionLinks[previewIdx].to}
                    className="absolute bottom-0 right-0 flex items-center gap-1.5 bg-[var(--color-text)] text-white px-4 py-2.5 text-[13px] font-semibold hover:bg-[var(--color-primary)] transition-colors"
                  >
                    Shop {collectionLinks[previewIdx].label} <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="fixed inset-0 z-[100] md:hidden bg-[var(--color-text)] text-[var(--color-bg)] flex flex-col"
          >
            <div className="flex h-14 items-center justify-between px-4 border-b border-white/10">
              <span className="font-mono text-[11px] text-white/50">Menu</span>
              <button onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu" className="flex h-10 items-center gap-1.5 text-[13px] font-semibold">
                Close <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pt-6 pb-8">
              <ul>
                {navLinks.map((l, i) => (
                  <li key={l.to} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 }}
                    >
                      <NavLink
                        to={l.to}
                        end={l.to === "/"}
                        className={({ isActive }) =>
                          `flex items-baseline justify-between py-1 font-poster text-[56px] ${
                            l.isSale ? "text-[var(--color-primary)]" : isActive ? "text-[var(--color-volt)]" : "text-[var(--color-bg)]"
                          }`
                        }
                      >
                        {l.label}
                        <span className="font-mono text-[11px] text-white/40">0{i + 1}</span>
                      </NavLink>
                    </motion.div>
                  </li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.4 }}
                className="mt-8 border-t border-white/15 pt-5"
              >
                <p className="font-mono text-[11px] text-white/50 mb-3">Categories</p>
                <div className="grid grid-cols-2 gap-x-4">
                  {collectionLinks.map((c) => (
                    <NavLink key={c.to} to={c.to} className="py-2 text-[15px] font-medium border-b border-white/10">
                      {c.label}
                    </NavLink>
                  ))}
                  <NavLink to="/wishlist" className="py-2 text-[15px] font-medium border-b border-white/10 flex justify-between">
                    Wishlist <span className="font-mono text-white/50 text-xs">{wishlistCount}</span>
                  </NavLink>
                  {showAdminLink && (
                    <NavLink to="/admin" className="py-2 text-[15px] font-medium border-b border-white/10 text-[var(--color-volt)]">
                      Admin
                    </NavLink>
                  )}
                </div>
              </motion.div>
            </div>

            <div className="border-t border-white/15 p-4">
              {isLoggedIn ? (
                <div className="flex items-center justify-between">
                  <NavLink to="/profile" className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center bg-[var(--color-volt)] text-[var(--color-text)] text-sm font-bold">{initial}</span>
                    <span className="text-sm">
                      <span className="block font-semibold">{currentUser?.name || "Member"}</span>
                      <span className="block text-white/50 text-xs">{currentUser?.email}</span>
                    </span>
                  </NavLink>
                  <button onClick={handleLogout} className="text-[13px] font-semibold text-[var(--color-primary)]">Log out</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <NavLink to="/login" className="flex h-12 items-center justify-center bg-[var(--color-bg)] text-[var(--color-text)] text-sm font-semibold">Sign in</NavLink>
                  <NavLink to="/register" className="flex h-12 items-center justify-center border border-white/30 text-sm font-semibold">Create account</NavLink>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />
    </>
  );
};

export default Navbar;
