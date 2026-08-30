import { z } from "zod";
import { NextResponse } from "next/server";
import { searchExperts } from "@/lib/experts/search";
import { jsonError } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { trackEvent } from "@/lib/analytics";

const schema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  skill: z.string().max(80).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  minRating: z.coerce.number().int().min(1).max(5).optional(),
  duration: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).optional(),
});

export async function GET(req: Request) {
  if (!rateLimit(`search:${clientIp(req.headers)}`, 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const url = new URL(req.url);
    const parsed = schema.parse(Object.fromEntries(url.searchParams.entries()));
    const result = await searchExperts(parsed);
    trackEvent("anon", "search_performed", { page: parsed.page ?? 1 });
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
