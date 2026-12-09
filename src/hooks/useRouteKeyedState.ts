import { useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * String state remembered per route pathname. Setting the value stores it for the current
 * pathname; navigating to a pathname with a stored value restores it, otherwise the current
 * value is kept.
 */
export function useRouteKeyedState() {
  const { pathname } = useLocation();
  const [value, setValueState] = useState("");
  const [history, setHistory] = useState<Record<string, string>>({});
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Restore the saved value during render when the route changes
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    const saved = history[pathname];
    if (saved) setValueState(saved);
  }

  const setValue = (next: string) => {
    setValueState(next);
    setHistory((prev) => ({ ...prev, [pathname]: next }));
  };

  return [value, setValue] as const;
}
