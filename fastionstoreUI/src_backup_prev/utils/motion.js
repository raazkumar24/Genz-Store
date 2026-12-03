/** Shared motion tokens so every page eases the same way. */
export const EASE_OUT = [0.2, 0.8, 0.2, 1];
export const EASE_IN = [0.4, 0, 1, 1];

export const routeVariants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16, ease: EASE_IN } },
};
