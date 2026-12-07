const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

function getSiteOrigin() {
  if (!configuredUrl) return undefined;

  try {
    const url = new URL(configuredUrl);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.origin;
    }
  } catch {
    return undefined;
  }
}

export const siteOrigin = getSiteOrigin();
export const publicOverviewPath = "/about";
