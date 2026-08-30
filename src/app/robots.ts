import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/config/platform";

export default function robots(): MetadataRoute.Robots {
  const base = APP_URL.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/explore", "/expert/", "/terms", "/privacy", "/refund-policy"],
        disallow: ["/admin", "/dashboard", "/expert/dashboard", "/api/", "/sign-in", "/sign-up"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
