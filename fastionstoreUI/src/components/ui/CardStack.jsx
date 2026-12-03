import React, { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { coverImage, displayName, productKey } from "../drop/adapt";

/**
 * A small fan of product cards dealt in on mount. Used by page headers,
 * auth screens and empty states so every page shares the hero's language.
 */
export default function CardStack({ products = [], count = 4, offset = 0, size: maxSize = 132, className = "", linked = true }) {
  // `offset` lets each page fan out a different set of pieces from the same catalogue.
  const start = products.length ? offset % products.length : 0;
  const cards = [...products.slice(start), ...products.slice(0, start)].slice(0, count);
  const n = cards.length;
  const spanFactor = 1 + (n - 1) * 0.62;
  const ref = useRef(null);
  const [room, setRoom] = useState(Infinity);

  // Shrink the cards so the whole fan fits its container on narrow screens.
  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const measure = () => setRoom(parent.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [n]);

  if (!n) return null;
  // The outer cards tilt and lift a little, so keep a small margin.
  const size = Math.max(64, Math.min(maxSize, (room - 16) / spanFactor));
  const h = size * 1.3;

  return (
    <div
      ref={ref}
      aria-hidden={!linked}
      className={`relative ${className}`}
      style={{ height: h * 1.15, width: size * spanFactor }}
    >
      {cards.map((p, i) => {
        const c = i - (n - 1) / 2;
        const Card = linked ? Link : "span";
        return (
          <Card
            key={productKey(p)}
            {...(linked ? { to: `/products/${p._id}`, "aria-label": displayName(p) } : {})}
            className="group absolute left-1/2 top-1/2 animate-deal"
            style={{
              width: size,
              height: h,
              marginLeft: -size / 2,
              marginTop: -h / 2,
              zIndex: 10 - Math.round(Math.abs(c) * 2),
              "--tx": `${c * size * 0.62}px`,
              "--ty": `${c * c * 6}px`,
              "--tr": `${c * 6}deg`,
              animationDelay: `${200 + i * 90}ms`,
            }}
          >
            <span className="block size-full overflow-hidden rounded-[16px] bg-line shadow-[0_16px_34px_-14px_rgba(0,0,0,0.4)] ring-1 ring-black/5 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-3">
              <img src={coverImage(p, 360)} alt="" decoding="async" className="size-full object-cover" />
            </span>
          </Card>
        );
      })}
    </div>
  );
}
