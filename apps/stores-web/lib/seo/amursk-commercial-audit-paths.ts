/** Routes eligible for repeated public SEO verification. Excludes Miska. */
export function isMonitoredCommercialPath(path: string): boolean {
  if (path.startsWith('/stores/') && path !== '/stores/') {
    return /^\/stores\/[^/?#]+\/(?:[^/?#]+\/)?$/.test(path);
  }
  return /^\/(?:amper|ventil|metiz-market)\/[^/?#]+\/$/.test(path);
}

// Keep _next CSS/JS fetchable: crawlers may need these assets to render pages.
export const REQUIRED_ROBOTS_DISALLOWS = ["/api/", "/admin/", "/preview/", "/directus/"] as const;
