import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import CardStack from "./CardStack";

/** Empty bag / wishlist / 404 state with a fan of live products to pull people back in. */
export default function EmptyDrop({ title, accent, text, primary, secondary, offset = 0 }) {
  const { products } = useProducts();
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col items-center overflow-x-clip px-5 py-16 text-center font-outfit md:py-24">
      <div className="flex w-full justify-center">
        <CardStack products={products} count={3} offset={offset} size={110} />
      </div>
      <h1 className="mt-10">
        <span className="block text-3xl font-light tracking-tight md:text-4xl">{title}</span>
        <span className="block text-5xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-7xl">{accent}</span>
      </h1>
      <p className="mt-4 max-w-sm text-muted">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {primary && (
          <Link
            to={primary.to}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            {primary.label} <ArrowRight size={15} />
          </Link>
        )}
        {secondary && (
          <Link
            to={secondary.to}
            className="rounded-full bg-white px-6 py-3 text-sm font-medium ring-1 ring-black/5 transition hover:bg-ink hover:text-white"
          >
            {secondary.label}
          </Link>
        )}
      </div>
    </section>
  );
}
