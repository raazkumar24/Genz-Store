import React from "react";
import { useInView } from "./useScroll";

export default function Reveal({ children, className = "", delay = 0, as: Tag = "div" }) {
  const [ref, seen] = useInView();
  return (
    <Tag
      ref={ref}
      className={`transition-all duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
        seen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
