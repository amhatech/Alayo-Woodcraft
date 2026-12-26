import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://alayowoodcraft.com").replace(/\/$/, "");
  return ["", "/about", "/services", "/projects", "/contact", "/quotation"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
  }));
}
