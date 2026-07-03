// Created: 2026-07-03 12:18:59
// Design Ref: mobile-web-app design doc #5.3 Component List (useMediaQuery)
import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

const MOBILE_QUERY = "(max-width: 480px)";

export function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_QUERY);
}
