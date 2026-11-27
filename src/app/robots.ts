import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const base = APP_URL.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: ["/", "/login", "/register", "/terms", "/privacy"], disallow: ["/dashboard", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
