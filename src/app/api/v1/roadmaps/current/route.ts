import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { requireUser } from "@/server/account";
import { currentRoadmap } from "@/server/roadmaps";

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    return NextResponse.json({ roadmap: await currentRoadmap(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
