import { useEffect } from "react";
import { useRouteKeyedState } from "./useRouteKeyedState";

/**
 * Manages the browser document title (prefixed with the app name). Stores the title per route
 * pathname and restores it when navigating back to that path.
 */
export function useDocumentTitle() {
  const [documentTitle, setDocumentTitle] = useRouteKeyedState();

  useEffect(() => {
    if (documentTitle) {
      const prevTitle = document.title;
      document.title = `WIPEOUT 3 | ${documentTitle.toUpperCase()}`;
      return () => {
        document.title = prevTitle;
      };
    }
  }, [documentTitle]);

  return {
    documentTitle,
    setDocumentTitle,
  };
}
