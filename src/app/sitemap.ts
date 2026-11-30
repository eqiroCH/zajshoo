import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const urls = [
    site.url,
    site.coachUrl,
    `${site.coachUrl}/plaene/trainingsplan`,
    `${site.coachUrl}/plaene/ernaehrungsplan`,
    `${site.coachUrl}/buchen`,
    `${site.url}/impressum`,
    `${site.url}/datenschutz`,
    `${site.url}/agb`,
  ];
  return urls.map((url, i) => ({ url, changeFrequency: "monthly", priority: i < 2 ? 1 : 0.6 }));
}
