import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { routeDefinitions } from "@/routes/routeDefinitions";

/** Lowercased route path → canonical route path. */
const knownPaths: ReadonlyMap<string, string> = new Map(
  routeDefinitions.flatMap((def) =>
    "path" in def ? [[def.path.toLowerCase(), def.path] as const] : [],
  ),
);

/**
 * Decodes one path segment, keeping encoded slashes escaped (as React Router
 * does) so `%2F` never becomes a hierarchy boundary.
 */
function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment).replace(/\//g, "%2F");
  } catch {
    return segment;
  }
}

/**
 * Returns the nearest ancestor of `pathname` that is a known page route,
 * falling back to the home page.
 *
 * Matches the way React Router matches routes (case-insensitive, on the
 * decoded path), so `/Teams/Feisar` or `/%74eams/feisar` resolve to `/teams`.
 */
export function getParentPath(pathname: string): string {
  const segments = pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => decodeSegment(segment).toLowerCase());

  while (segments.length > 1) {
    segments.pop();
    const match = knownPaths.get(`/${segments.join("/")}`);
    if (match) return match;
  }

  return "/";
}

type EntryState = { isEntry?: boolean } | null;

/**
 * Menu-hierarchy-aware back navigation.
 *
 * React Router gives the entry the app was loaded on the key `"default"`;
 * every in-app navigation gets a generated key. When the current entry is
 * the initial one (e.g. the visitor landed here from a search engine),
 * `navigate(-1)` would leave the site, so we go up to the parent page
 * instead.
 *
 * The fallback uses `replace` so a subsequent back keeps climbing the
 * hierarchy rather than returning to the deep-linked page. A replaced entry
 * gets a fresh key but still occupies the first history slot, so it is
 * tagged with `isEntry` state to keep it recognised as the entry point.
 */
export function useBackNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasInternalHistory =
    location.key !== "default" &&
    !(location.state as EntryState)?.isEntry;

  return useCallback(() => {
    if (hasInternalHistory) {
      navigate(-1);
    } else {
      navigate(getParentPath(location.pathname), {
        replace: true,
        state: { isEntry: true },
      });
    }
  }, [hasInternalHistory, location.pathname, navigate]);
}
