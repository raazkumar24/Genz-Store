import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORY_TABS,
  FILTER_COLORS,
  FILTER_SIZES,
  PRICE_PRESETS,
  SORT_OPTIONS,
} from "../utils/productFilters";

export * from "../utils/productFilters";

const GENDERS = [
  { id: "all", label: "Everyone" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
];

const Pill = ({ active, children, ...props }) => (
  <button
    type="button"
    aria-pressed={active}
    className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${
      active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40"
    }`}
    {...props}
  >
    {children}
  </button>
);

const Group = ({ title, children }) => {
  const id = `filter-${title.toLowerCase()}`;
  return (
    <div role="group" aria-labelledby={id} className="border-b border-line py-5 last:border-0">
      <h3
        id={id}
        className="mb-3 font-sans text-xs font-bold uppercase tracking-[0.14em] text-muted"
      >
        {title}
      </h3>
      {children}
    </div>
  );
};

const Toggle = ({ checked, onChange, label }) => (
  <label className="flex cursor-pointer items-center justify-between py-1.5 text-sm font-semibold">
    {label}
    <span className="relative">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="block h-6 w-11 rounded-full bg-line transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2" />
      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
    </span>
  </label>
);

const ProductFilters = ({
  filters,
  onFilterChange,
  onResetFilters,
  totalResults = 0,
  showCategoryTabs = true,
}) => {
  const [open, setOpen] = useState(false);
  const set = (patch) => onFilterChange({ ...filters, ...patch });

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const chips = useMemo(() => {
    const list = [];
    if (filters.gender && filters.gender !== "all")
      list.push({
        key: "gender",
        label: GENDERS.find((g) => g.id === filters.gender)?.label || filters.gender,
      });
    if (filters.priceRange && filters.priceRange !== "all")
      list.push({
        key: "priceRange",
        label: PRICE_PRESETS.find((p) => p.id === filters.priceRange)?.label,
      });
    if (filters.size && filters.size !== "all")
      list.push({ key: "size", label: `Size ${filters.size}` });
    if (filters.color && filters.color !== "all") list.push({ key: "color", label: filters.color });
    if (filters.inStockOnly) list.push({ key: "inStockOnly", label: "In stock", reset: false });
    if (filters.onSaleOnly) list.push({ key: "onSaleOnly", label: "On sale", reset: false });
    return list;
  }, [filters]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {showCategoryTabs ? (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 hide-scrollbar sm:mx-0 sm:px-0">
            {CATEGORY_TABS.map((tab) => (
              <Pill
                key={tab.id}
                active={(filters.category || "all") === tab.id}
                onClick={() => set({ category: tab.id })}
              >
                {tab.label}
              </Pill>
            ))}
          </div>
        ) : (
          <p className="text-sm font-semibold text-muted">
            <span className="text-ink">{totalResults}</span>{" "}
            {totalResults === 1 ? "style" : "styles"}
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold transition hover:border-ink/40"
          >
            <SlidersHorizontal size={16} />
            Filters
            {chips.length > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {chips.length}
              </span>
            )}
          </button>
          <label className="relative">
            <span className="sr-only">Sort by</span>
            <select
              value={filters.sortBy || "latest"}
              onChange={(e) => set({ sortBy: e.target.value })}
              className="appearance-none rounded-full border border-line bg-white py-2 pl-4 pr-9 text-sm font-semibold outline-none transition hover:border-ink/40"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            />
          </label>
          {showCategoryTabs && (
            <span className="ml-auto hidden text-sm font-semibold text-muted sm:inline lg:ml-2">
              <span className="text-ink">{totalResults}</span>{" "}
              {totalResults === 1 ? "style" : "styles"}
            </span>
          )}
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => set({ [c.key]: c.reset === false ? false : "all" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-3 py-1.5 text-xs font-semibold capitalize text-ink transition hover:bg-ink/10"
            >
              {c.label} <X size={13} />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetFilters}
            className="px-2 text-xs font-bold text-brand hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-[60]"
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
          >
            <motion.div
              className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-canvas sm:rounded-l-[28px]"
            >
              <header className="flex items-center justify-between px-6 pb-2 pt-6">
                <h2 className="font-display text-2xl font-bold">Filters</h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close filters"
                  className="grid h-10 w-10 place-items-center rounded-full bg-white transition hover:bg-ink hover:text-white"
                >
                  <X size={18} />
                </button>
              </header>

              <div className="flex-1 overflow-y-auto px-6">
                <Group title="For">
                  <div className="flex flex-wrap gap-2">
                    {GENDERS.map((g) => (
                      <Pill
                        key={g.id}
                        active={(filters.gender || "all") === g.id}
                        onClick={() => set({ gender: g.id })}
                      >
                        {g.label}
                      </Pill>
                    ))}
                  </div>
                </Group>
                <Group title="Price">
                  <div className="flex flex-wrap gap-2">
                    {PRICE_PRESETS.map((p) => (
                      <Pill
                        key={p.id}
                        active={(filters.priceRange || "all") === p.id}
                        onClick={() => set({ priceRange: p.id })}
                      >
                        {p.label}
                      </Pill>
                    ))}
                  </div>
                </Group>
                <Group title="Size">
                  <div className="grid grid-cols-6 gap-2">
                    {FILTER_SIZES.map((s) => {
                      const active = filters.size === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={active}
                          onClick={() => set({ size: active ? "all" : s })}
                          className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                            active
                              ? "border-ink bg-ink text-white"
                              : "border-line bg-white hover:border-ink/40"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </Group>
                <Group title="Colour">
                  <div className="grid grid-cols-4 gap-3">
                    {FILTER_COLORS.map((c) => {
                      const active = String(filters.color).toLowerCase() === c.name.toLowerCase();
                      return (
                        <button
                          key={c.name}
                          type="button"
                          aria-pressed={active}
                          onClick={() => set({ color: active ? "all" : c.name })}
                          className="flex flex-col items-center gap-1.5 text-xs font-semibold"
                        >
                          <span
                            className={`grid h-10 w-10 place-items-center rounded-full border border-black/10 transition ${
                              active ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas" : ""
                            }`}
                            style={{ backgroundColor: c.hex }}
                          >
                            {active && (
                              <Check
                                size={16}
                                className={
                                  c.name === "White" || c.name === "Beige"
                                    ? "text-ink"
                                    : "text-white"
                                }
                              />
                            )}
                          </span>
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </Group>
                <Group title="Availability">
                  <Toggle
                    label="In stock only"
                    checked={!!filters.inStockOnly}
                    onChange={(v) => set({ inStockOnly: v })}
                  />
                  <Toggle
                    label="On sale"
                    checked={!!filters.onSaleOnly}
                    onChange={(v) => set({ onSaleOnly: v })}
                  />
                </Group>
              </div>

              <footer className="flex gap-3 border-t border-line bg-canvas p-5">
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold transition hover:border-ink"
                >
                  <RotateCcw size={15} /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-brand"
                >
                  Show {totalResults} results
                </button>
              </footer>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductFilters;
