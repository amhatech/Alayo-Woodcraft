import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["", "/about", "/services", "/projects", "/contact", "/quotation"].map((path) => ({
    url: `https://alayowoodcraft.com${path}`,
    lastModified: now,
  }));
}
