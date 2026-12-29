const KEY = "toolbox:auto-reload-at";

/**
 * Decides whether a page that failed to load may reload itself once.
 * A failure is usually momentary (the site was updated while the tab was open, or a
 * tap landed while the page was still starting), so one fresh load fixes it. A second
 * failure inside the window shows the error screen instead, so it can never loop.
 */
export function shouldAutoReload(
  storage: Pick<Storage, "getItem" | "setItem">,
  now: number,
  windowMs = 30_000,
): boolean {
  try {
    const last = Number(storage.getItem(KEY));
    if (Number.isFinite(last) && last > 0 && now - last < windowMs) return false;
    storage.setItem(KEY, String(now));
    return true;
  } catch {
    return false;
  }
}
