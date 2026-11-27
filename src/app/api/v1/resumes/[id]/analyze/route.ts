import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { requireUser } from "@/server/account";
import { reanalyzeResume } from "@/server/resumes";

export const runtime = "nodejs";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    return NextResponse.json({ resume: await reanalyzeResume(user.id, id) });
  } catch (error) {
    return jsonError(error);
  }
}
