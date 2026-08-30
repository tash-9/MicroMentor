import { ExpertStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type ExpertSearchQuery = {
  q?: string;
  category?: string;
  skill?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  duration?: number;
  availableFrom?: string;
  page?: number;
  pageSize?: number;
};

export async function searchExperts(query: ExpertSearchQuery) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, query.pageSize ?? 12));
  const skip = (page - 1) * pageSize;

  const where: Prisma.ExpertProfileWhereInput = {
    status: ExpertStatus.ACTIVE,
    acceptingBookings: true,
  };

  if (query.q) {
    where.OR = [
      { username: { contains: query.q, mode: "insensitive" } },
      { headline: { contains: query.q, mode: "insensitive" } },
      { biography: { contains: query.q, mode: "insensitive" } },
      { skills: { some: { name: { contains: query.q, mode: "insensitive" } } } },
    ];
  }
  if (query.category) {
    where.categories = { some: { slug: query.category } };
  }
  if (query.skill) {
    where.skills = { some: { name: { contains: query.skill, mode: "insensitive" } } };
  }
  if (query.minRating) {
    where.averageRating = { gte: query.minRating * 10 };
  }
  if (query.minPrice || query.maxPrice || query.duration) {
    where.sessionTypes = {
      some: {
        active: true,
        ...(query.duration ? { durationMinutes: query.duration } : {}),
        ...(query.minPrice || query.maxPrice
          ? {
              priceMinor: {
                ...(query.minPrice ? { gte: query.minPrice } : {}),
                ...(query.maxPrice ? { lte: query.maxPrice } : {}),
              },
            }
          : {}),
      },
    };
  }

  const [total, experts] = await prisma.$transaction([
    prisma.expertProfile.count({ where }),
    prisma.expertProfile.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: [{ averageRating: "desc" }, { reviewCount: "desc" }],
      select: {
        id: true,
        username: true,
        headline: true,
        photoUrl: true,
        averageRating: true,
        reviewCount: true,
        user: { select: { name: true, imageUrl: true } },
        skills: { select: { name: true }, take: 6 },
        sessionTypes: {
          where: { active: true },
          select: { durationMinutes: true, priceMinor: true, currency: true },
          orderBy: { priceMinor: "asc" },
        },
        categories: { select: { name: true, slug: true } },
      },
    }),
  ]);

  return { total, page, pageSize, experts };
}
