import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { requireUser } from "@/server/account";
import { getResume } from "@/server/resumes";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    return NextResponse.json({ resume: await getResume(user.id, id) });
  } catch (error) {
    return jsonError(error);
  }
}
