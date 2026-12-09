import { useRouteKeyedState } from "./useRouteKeyedState";

/**
 * Manages footer subtitle text, keyed by pathname so returning via the history stack restores
 * the subtitle for that route.
 */
export function useFooterSubtitle() {
  const [footerSubtitle, setFooterSubtitle] = useRouteKeyedState();
  return { footerSubtitle, setFooterSubtitle };
}
