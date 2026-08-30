import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/config/platform";
import { prisma, isNextBuildPhase } from "@/lib/db";
import { ExpertStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = APP_URL.replace(/\/$/, "");
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/explore",
    "/become-expert",
    "/terms",
    "/privacy",
    "/refund-policy",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/explore" ? "hourly" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  let experts: { username: string; updatedAt: Date }[] = [];
  if (!isNextBuildPhase()) {
    try {
      experts = await prisma.expertProfile.findMany({
        where: { status: ExpertStatus.ACTIVE },
        select: { username: true, updatedAt: true },
        take: 5000,
      });
    } catch {
      experts = [];
    }
  }

  return [
    ...staticRoutes,
    ...experts.map((e) => ({
      url: `${base}/expert/${e.username}`,
      lastModified: e.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
