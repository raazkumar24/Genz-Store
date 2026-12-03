import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const NotFound = () => (
  <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-[36px] bg-butter px-6 py-16 text-center sm:py-24">
      <p className="font-display text-[34vw] font-extrabold leading-[0.8] tracking-[-0.07em] text-ink sm:text-[16rem]">
        4<span className="text-brand">0</span>4
      </p>
      <h1 className="mt-6 font-display text-3xl font-extrabold sm:text-5xl">
        This page left the group chat.
      </h1>
      <p className="mx-auto mt-3 max-w-md text-ink/70">
        The link may be broken or the page moved. Let’s get you back to the fits.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="group inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-bold text-white hover:bg-brand"
        >
          Back home
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
            <ArrowRight size={16} />
          </span>
        </Link>
        <Link
          to="/new-arrivals"
          className="rounded-full border border-ink/20 bg-white/60 px-6 py-3 text-sm font-bold hover:bg-white"
        >
          Shop new in
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
