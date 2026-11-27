import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import { confirmSkillsSchema } from "@/lib/validation";
import { requireUser } from "@/server/account";
import { confirmResumeSkills } from "@/server/resumes";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const input = confirmSkillsSchema.parse(await readJson(req));
    return NextResponse.json(await confirmResumeSkills(user.id, id, input.skills));
  } catch (error) {
    return jsonError(error);
  }
}
