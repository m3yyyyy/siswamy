import type { MetadataRoute } from "next";
import {
  ALL_CATEGORIES,
  categoryToSlug,
  getAllBenefits,
  getCatalogGeneratedAt,
} from "@/lib/benefits/catalog";
import { getSiteUrl } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date(`${getCatalogGeneratedAt()}T00:00:00.000Z`);

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/offline`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = ALL_CATEGORIES.map(
    (category) => ({
      url: `${siteUrl}/categories/${categoryToSlug(category)}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  const benefitRoutes: MetadataRoute.Sitemap = getAllBenefits({
    includeExpired: true,
  }).map((b) => ({
    url: `${siteUrl}/benefits/${b.slug}`,
    lastModified: new Date(b.last_verified_at),
    changeFrequency: b.status === "EXPIRED" ? "monthly" : "weekly",
    priority: b.status === "ACTIVE" ? 0.8 : 0.4,
  }));

  return [...coreRoutes, ...categoryRoutes, ...benefitRoutes];
}