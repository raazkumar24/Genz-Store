import React from "react";

/**
 * ============================================================================
 * Skeleton & ProductSkeleton UI Components
 * ============================================================================
 * Shimmering placeholder components displayed during asynchronous data fetching.
 * Ensures consistent visual feedback across all pages without layout shift.
 * 
 * Props for Skeleton:
 * - className: custom Tailwind classes (height, width, rounded, etc.)
 * 
 * Props for ProductSkeleton:
 * - count: number of skeleton cards to render (default: 1)
 * ============================================================================
 */

export const Skeleton = ({ className = "" }) => {
  return <div className={`animate-pulse bg-[var(--color-surface)] ${className}`} aria-hidden="true" />;
};

export const ProductSkeleton = ({ count = 1 }) => {
  const items = Array.from({ length: count });
  return (
    <>
      {items.map((_, idx) => (
        <div key={idx} className="flex flex-col animate-pulse" aria-hidden="true">
          <div className="aspect-[3/4] w-full bg-[var(--color-surface)]" />
          <div className="pt-3 space-y-2">
            <div className="h-3.5 w-4/5 bg-[var(--color-surface)]" />
            <div className="h-3.5 w-1/3 bg-[var(--color-surface)]" />
          </div>
        </div>
      ))}
    </>
  );
};

export default Skeleton;
