import React from "react";
import { DropTile } from "./DropTile";

/**
 * Trending bottomwear tile. Content is admin-configurable via the Hero Showcase editor.
 */
export const TacticalDropCard = ({
  cargoImg,
  cargoName = "Parachute Cargos",
  cargoLink = "/collections/cargos",
  brand = "GENZ ARCHIVE",
  cargoBadge,
  cargoTag = "Trending",
  cargoPrice,
  cargoOriginalPrice,
  cargoSubtitle,
}) => (
  <DropTile
    index={1}
    to={cargoLink}
    image={cargoImg || "/collections/baggy_pants.png"}
    fallbackImage="/collections/baggy_pants.png"
    label={cargoTag}
    tag={cargoBadge}
    brand={brand}
    note={cargoSubtitle}
    name={cargoName}
    price={cargoPrice}
    originalPrice={cargoOriginalPrice}
    field="var(--color-surface)"
  />
);

export default TacticalDropCard;
