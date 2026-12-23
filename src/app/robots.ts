import type { MetadataRoute } from "next";
import { DEFAULT_APP_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = DEFAULT_APP_URL.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
