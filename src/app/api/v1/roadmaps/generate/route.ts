import { NextResponse } from "next/server";
import { tooMany } from "@/lib/errors";
import { jsonError, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { roadmapGenerateSchema } from "@/lib/validation";
import { requireUser } from "@/server/account";
import { generateRoadmap } from "@/server/roadmaps";

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    if (!rateLimit(`roadmap:${user.id}`, 20, 60 * 60 * 1000)) throw tooMany();
    const input = roadmapGenerateSchema.parse(await readJson(req));
    return NextResponse.json({ roadmap: await generateRoadmap(user.id, input) });
  } catch (error) {
    return jsonError(error);
  }
}
