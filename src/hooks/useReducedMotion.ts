import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const getMediaQuery = () =>
  typeof window !== "undefined" ? window.matchMedia?.(QUERY) : undefined;

function subscribe(onChange: () => void) {
  const mediaQuery = getMediaQuery();
  if (!mediaQuery) return () => {};
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

// Default to false (animation enabled) if the query isn't supported
const getSnapshot = () => getMediaQuery()?.matches ?? false;
const getServerSnapshot = () => false;

/**
 * Subscribes to `(prefers-reduced-motion: reduce)`. Returns `true` when the user prefers reduced motion
 * (or `false` when the query is unsupported).
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
