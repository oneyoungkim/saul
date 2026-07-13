import type { MetadataRoute } from "next";
import { getEntries } from "@/lib/diary";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getEntries();

  const diaryUrls: MetadataRoute.Sitemap = entries.map((e) => ({
    url: `${SITE.url}/diary/${e.slug}`,
    lastModified: e.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    {
      url: SITE.url,
      lastModified: new Date().toISOString(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE.url}/diary`,
      lastModified: entries[0]?.date ?? new Date().toISOString(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...diaryUrls,
  ];
}
