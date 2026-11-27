import { NextResponse } from "next/server";
import { tooMany } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/server/account";
import { generateProjects } from "@/server/projects";

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    if (!rateLimit(`projects:${user.id}`, 20, 60 * 60 * 1000)) throw tooMany();
    return NextResponse.json({ projects: await generateProjects(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
