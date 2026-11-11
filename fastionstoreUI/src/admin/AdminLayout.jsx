import React, { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Flame,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { clearAuth, getUser } from "../utils/auth";
import { useProducts } from "../context/ProductContext";
import { useToast } from "../context/ToastContext";

const NAV = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package, countKey: "products" },
  { to: "/admin/products/new", label: "Add product", icon: Plus },
  { to: "/admin/collections", label: "Collections", icon: Layers },
  { to: "/admin/hero-showcase", label: "Hero studio", icon: Flame },
];

const PAGE_META = [
  { match: "/admin/products/new", eyebrow: "Catalog", title: "New", accent: "drop" },
  { match: "/admin/products/edit", eyebrow: "Catalog", title: "Edit", accent: "product" },
  { match: "/admin/products", eyebrow: "Catalog", title: "Product", accent: "inventory" },
  {
    match: "/admin/collections",
    eyebrow: "Merchandising",
    title: "Collections &",
    accent: "banners",
  },
  { match: "/admin/hero-showcase", eyebrow: "Storefront", title: "Hero", accent: "studio" },
];

const notifTone = {
  success: "bg-mint text-green-900",
  error: "bg-blush text-red-900",
};

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const location = useLocation();
  const { products } = useProducts();
  const { notifications = [], clearNotifications } = useToast();
  const currentUser = getUser();

  const lowStockCount = useMemo(
    () =>
      (products || []).filter(
        (p) => (p.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0) <= 5,
      ).length,
    [products],
  );

  // Close drawers on navigation
  useEffect(() => {
    setIsSidebarOpen(false);
    setIsNotifOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    clearAuth();
    window.location.href = "/login";
  };

  const meta = PAGE_META.find((m) => location.pathname.includes(m.match)) || {
    eyebrow: "Dashboard",
    title: "Store",
    accent: "overview",
  };

  const firstName = currentUser?.name?.split(" ")[0] || "Admin";

  return (
    <div className="flex h-screen overflow-hidden bg-canvas font-sans text-ink">
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] shrink-0 flex-col p-3 transition-transform duration-300 md:relative md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[28px] bg-ink text-white">
          {/* Brand */}
          <div className="flex items-center justify-between px-6 pb-4 pt-6">
            <NavLink to="/admin/dashboard" className="inline-flex items-baseline gap-1.5">
              <span className="font-display text-[26px] font-extrabold leading-none tracking-[-0.06em]">
                <span className="text-brand">Gen</span>Z
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">
                Admin
              </span>
            </NavLink>
            <button
              type="button"
              aria-label="Close menu"
              className="grid h-9 w-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
            <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
              Manage
            </p>
            {NAV.map(({ to, label, icon: Icon, countKey }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-full py-2.5 pl-2.5 pr-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-white text-ink"
                      : "text-white/70 hover:bg-white/[0.07] hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-full transition ${
                          isActive
                            ? "bg-brand text-white"
                            : "bg-white/[0.06] group-hover:bg-white/10"
                        }`}
                      >
                        <Icon size={16} strokeWidth={2.2} />
                      </span>
                      {label}
                    </span>
                    {countKey && (
                      <span className="flex items-center gap-1.5">
                        {lowStockCount > 0 && (
                          <span
                            title={`${lowStockCount} items need restock`}
                            className="h-2 w-2 rounded-full bg-butter"
                          />
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isActive ? "bg-canvas text-ink" : "bg-white/10 text-white/80"
                          }`}
                        >
                          {products?.length || 0}
                        </span>
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Promo-style storefront card */}
          <div className="px-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-[22px] bg-brand p-4"
            >
              <span className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/15" />
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                Live store
              </p>
              <p className="mt-1 font-display text-lg font-extrabold leading-tight">
                See what shoppers see
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink">
                Open storefront
                <ArrowUpRight
                  size={14}
                  className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </a>
          </div>

          {/* User */}
          <div className="m-3 flex items-center gap-3 rounded-full bg-white/[0.06] p-1.5 pr-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-butter font-display text-sm font-extrabold text-ink">
              {currentUser?.name?.[0]?.toUpperCase() || "A"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{currentUser?.name || "Store admin"}</p>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white/50">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                Full access
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-brand hover:text-white"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="relative flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-30 flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-6 md:px-8 md:pt-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white md:hidden"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="hidden text-xs font-bold uppercase tracking-[0.16em] text-muted sm:block">
                {meta.eyebrow} · Hey {firstName}
              </p>
              <h1 className="truncate font-display text-2xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                {meta.title} <span className="text-outline-primary">{meta.accent}</span>
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {lowStockCount > 0 && (
              <NavLink
                to="/admin/products"
                className="hidden items-center gap-1.5 rounded-full bg-butter px-3.5 py-2 text-xs font-bold text-ink transition hover:brightness-95 lg:inline-flex"
              >
                <AlertTriangle size={14} />
                {lowStockCount} low stock
              </NavLink>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsNotifOpen((v) => !v)}
                aria-label="View notifications"
                className={`relative grid h-11 w-11 place-items-center rounded-full border transition ${
                  isNotifOpen
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white hover:border-ink/30"
                }`}
              >
                <Bell size={17} />
                {notifications.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white ring-2 ring-canvas">
                    {notifications.length > 9 ? "9+" : notifications.length}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
                  <div className="fixed inset-x-3 top-20 z-50 flex max-h-[75vh] flex-col rounded-[24px] border border-line bg-white p-2 shadow-[0_24px_60px_-20px_rgba(20,20,20,0.35)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
                    <div className="flex items-center justify-between px-3 py-2">
                      <p className="font-display text-lg font-extrabold tracking-tight">Activity</p>
                      <div className="flex items-center gap-1">
                        {notifications.length > 0 && (
                          <button
                            type="button"
                            onClick={clearNotifications}
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-muted hover:bg-canvas hover:text-brand"
                          >
                            <Trash2 size={12} /> Clear
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Close notifications"
                          onClick={() => setIsNotifOpen(false)}
                          className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-canvas"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 space-y-1 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-mint">
                            <CheckCircle2 size={20} />
                          </span>
                          <p className="mt-3 text-sm font-bold">All caught up</p>
                          <p className="text-xs text-muted">
                            Product updates and alerts land here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="rounded-2xl px-3 py-2.5 hover:bg-canvas">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  notifTone[n.type] || "bg-cloud text-ink"
                                }`}
                              >
                                {n.title || n.type}
                              </span>
                              <span className="shrink-0 text-[11px] font-medium text-muted">
                                {n.timestamp}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm font-semibold leading-snug">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <NavLink
              to="/admin/products/new"
              className="hidden items-center gap-2 rounded-full bg-ink py-1.5 pl-4 pr-1.5 text-sm font-bold text-white transition hover:bg-brand sm:inline-flex"
            >
              New drop
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink">
                <Plus size={16} />
              </span>
            </NavLink>
          </div>
        </header>

        <div className="relative z-0 flex-1 overflow-auto px-4 pb-10 pt-4 sm:px-6 md:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
