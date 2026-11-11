import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const SquadBanner = () => (
  <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-[36px] bg-[#16a34a]">
      <img
        src="/models/squad_5_models.png"
        alt="Five friends in oversized hoodies and cargos"
        loading="lazy"
        className="h-[420px] w-full object-cover object-[50%_30%] sm:h-[520px] lg:h-[600px]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent lg:bg-gradient-to-r lg:from-ink/80 lg:via-ink/20" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10 lg:inset-y-0 lg:right-auto lg:flex lg:max-w-xl lg:flex-col lg:justify-center lg:p-14">
        <span className="inline-flex w-fit rounded-full bg-butter px-3 py-1.5 text-xs font-bold text-ink">
          Hoodie season
        </span>
        <h2 className="mt-4 font-display text-5xl font-extrabold leading-[0.9] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
          Fits for the
          <br />
          <span className="italic text-butter">whole group chat.</span>
        </h2>
        <p className="mt-4 max-w-sm text-sm text-white/75 sm:text-base">
          Heavyweight fleece, relaxed cargos and caps — mix, match and match again.
        </p>
        <Link
          to="/collections/hoodies"
          className="group mt-7 inline-flex w-fit items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-sm font-bold text-ink transition hover:bg-butter"
        >
          Shop hoodies
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition group-hover:translate-x-0.5">
            <ArrowRight size={16} />
          </span>
        </Link>
      </div>
    </div>
  </section>
);

export default SquadBanner;
