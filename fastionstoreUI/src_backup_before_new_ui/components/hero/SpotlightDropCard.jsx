import React from "react";
import { DropTile } from "./DropTile";

/**
 * Featured topwear tile. Content is admin-configurable via the Hero Showcase editor.
 */
export const SpotlightDropCard = ({
  spotlightConfig = {},
  spotlightLink,
  spotlightImg,
  spotlightName,
  spotlightPrice,
  spotlightBadge,
  spotlightTag,
  brand = "GENZ ORIGINALS",
}) => (
  <DropTile
    index={0}
    to={spotlightLink || "/collections/hoodies"}
    image={spotlightImg}
    fallbackImage="/models/model1.png"
    label={spotlightTag}
    tag={spotlightBadge}
    brand={brand || "GENZ ORIGINALS"}
    name={spotlightName}
    price={spotlightPrice}
    field={spotlightConfig.cardTheme === "light" ? "var(--color-surface)" : "var(--color-lilac)"}
  />
);

export default SpotlightDropCard;
