/**
 * Site root for static GitHub Pages (project or user site).
 * Paths resolve from this JS file so a project site under /repo/ still finds css/.
 */

export function siteRootFrom(moduleUrl) {
  return new URL("../", moduleUrl);
}

export const SITE_ROOT = siteRootFrom(import.meta.url);

export function siteHref(path, root = SITE_ROOT) {
  const rel = String(path || "").replace(/^\/+/, "");
  return new URL(rel, root).href;
}
