import {
  useEffect,
  useCallback,
  createContext,
  useMemo,
  ReactNode,
  useRef,
} from "react";
import { useLocation } from "react-router-dom";
import { useBackNavigation } from "@/hooks/useBackNavigation";

type EscapeHandler = () => void;

interface EscapeContextType {
  registerHandler: (handler: EscapeHandler) => void;
  unregisterHandler: (handler: EscapeHandler) => void;
}

/** React context for the stacked Escape-key handler system provided by `EscapeNavigation`. */
// eslint-disable-next-line react-refresh/only-export-components -- context and provider are intentionally co-located
export const EscapeContext = createContext<EscapeContextType | undefined>(
  undefined
);

/**
 * Provides a stacked escape-key handler system; the most recently registered handler fires first,
 * falling back to back-navigation (see `useBackNavigation`) when no handlers are registered.
 */
export function EscapeNavigation({ children }: { children: ReactNode }) {
  const goBack = useBackNavigation();
  const location = useLocation();
  const handlersRef = useRef<EscapeHandler[]>([]);
  // Refs let the stable keydown listener (attached once, never re-created)
  // always read the latest values without closing over stale state.
  const goBackRef = useRef(goBack);
  const pathnameRef = useRef(location.pathname);

  useEffect(() => {
    goBackRef.current = goBack;
  }, [goBack]);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  const registerHandler = useCallback((handler: EscapeHandler) => {
    handlersRef.current.push(handler);
  }, []);

  const unregisterHandler = useCallback((handler: EscapeHandler) => {
    handlersRef.current = handlersRef.current.filter((h) => h !== handler);
  }, []);

  // Empty deps → listener attached once, never torn down/re-attached on route
  // changes. Reads goBack and pathname through refs so the closure is never
  // stale. preventDefault on both paths suppresses the native dialog `cancel`
  // event that the browser would otherwise fire on any open <dialog>.
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (handlersRef.current.length > 0) {
          e.preventDefault();
          const lastHandler =
            handlersRef.current[handlersRef.current.length - 1];
          lastHandler();
        } else if (pathnameRef.current !== "/") {
          e.preventDefault();
          goBackRef.current();
        }
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  // Memoised so useEscapeKey consumers only run their registration effect on
  // mount/unmount — not on every navigation that re-renders this provider.
  const contextValue = useMemo(
    () => ({ registerHandler, unregisterHandler }),
    [registerHandler, unregisterHandler],
  );

  return (
    <EscapeContext.Provider value={contextValue}>
      {children}
    </EscapeContext.Provider>
  );
}
