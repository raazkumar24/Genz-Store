import React from "react";
import EmptyDrop from "../components/ui/EmptyDrop";

const NotFound = () => (
  <div className="relative overflow-hidden">
    <p
      aria-hidden
      className="text-stroke pointer-events-none absolute inset-x-0 top-4 select-none text-center font-outfit text-[38vw] font-light leading-none opacity-25 md:text-[22vw]"
    >
      404
    </p>
    <div className="relative">
      <EmptyDrop
        offset={5}
        title="This page left"
        accent="The chat"
        text="The link may be broken or the page moved. Let’s get you back to the fits."
        primary={{ to: "/", label: "Back home" }}
        secondary={{ to: "/new-arrivals", label: "Shop new in" }}
      />
    </div>
  </div>
);

export default NotFound;
