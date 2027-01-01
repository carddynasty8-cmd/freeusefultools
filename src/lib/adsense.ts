const EXCLUDED_ADSENSE_PREFIXES = [
  "/auth",
  "/admin",
  "/premium",
  "/reset-password",
  "/account",
] as const;

export interface AdSenseRouteMatch {
  pathname: string;
  status: string;
  _notFound?: boolean;
}

/**
 * AdSense policies prohibit ads on screens with no publisher content
 * (sign-in, admin, checkout/code activation, password reset, and 404/error pages).
 */
export function isAdSenseExcludedPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return EXCLUDED_ADSENSE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

export function shouldLoadAdSense(matches: ReadonlyArray<AdSenseRouteMatch>): boolean {
  if (matches.length === 0) return false;
  for (const match of matches) {
    if (match._notFound || match.status === "notFound" || match.status === "error") {
      return false;
    }
    if (isAdSenseExcludedPath(match.pathname)) {
      return false;
    }
  }
  return true;
}