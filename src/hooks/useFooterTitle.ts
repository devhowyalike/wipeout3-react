import { useRouteKeyedState } from "./useRouteKeyedState";

/**
 * Manages footer title text, keyed by pathname so returning via the history stack restores
 * the title for that route.
 */
export function useFooterTitle() {
  const [footerTitle, setFooterTitle] = useRouteKeyedState();
  return { footerTitle, setFooterTitle };
}
