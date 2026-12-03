import React from "react";
import { Link } from "react-router-dom";

const Logo = ({ className = "", light = false }) => (
  <Link
    to="/"
    aria-label="GenZ Store home"
    className={`inline-flex items-baseline gap-0.5 ${className}`}
  >
    <span className="font-display text-[26px] font-extrabold leading-none tracking-[-0.06em]">
      <span className="text-brand">Gen</span>
      <span className={light ? "text-white" : "text-ink"}>Z</span>
    </span>
    <span className="h-2 w-2 rounded-full bg-brand" />
  </Link>
);

export default Logo;
