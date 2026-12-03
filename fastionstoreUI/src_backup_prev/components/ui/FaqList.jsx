import React from "react";
import { Plus } from "lucide-react";

/** Accordion list of questions, shared by the Sale and Contact pages. */
export default function FaqList({ items, open, onToggle }) {
  return (
    <div className="divide-y divide-line border-y border-line font-outfit">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => onToggle(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium md:text-lg"
            >
              {f.q}
              <Plus
                size={18}
                className={`shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isOpen ? "rotate-45" : ""}`}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <p className="overflow-hidden pr-8 text-sm leading-relaxed text-muted">
                <span className="block pb-5">{f.a}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
