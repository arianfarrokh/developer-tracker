import type { MetadataRoute } from "next";
import { publicOverviewPath, siteOrigin } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return siteOrigin ? [{ url: new URL(publicOverviewPath, siteOrigin).href }] : [];
}
