import { useEffect, useState } from "react";
import { fetchHeroMasterConfig, getHeroMasterConfig } from "../../services/heroShowcaseService";

/** Admin-managed homepage content (cached locally, refreshed from the API). */
export const useHeroConfig = () => {
  const [config, setConfig] = useState(() => getHeroMasterConfig());

  useEffect(() => {
    let alive = true;
    fetchHeroMasterConfig().then((c) => alive && c && setConfig(c));
    const onUpdate = (e) => e.detail && setConfig(e.detail);
    window.addEventListener("heroConfigUpdated", onUpdate);
    return () => {
      alive = false;
      window.removeEventListener("heroConfigUpdated", onUpdate);
    };
  }, []);

  return config;
};

/** Softens ALL-CAPS admin copy into title case so it fits the editorial type style. */
export const softCase = (text = "") =>
  text && text === text.toUpperCase()
    ? text.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, sep, ch) => sep + ch.toUpperCase())
    : text;
