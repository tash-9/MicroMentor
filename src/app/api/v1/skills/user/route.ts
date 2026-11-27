import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import { skillsReplaceSchema } from "@/lib/validation";
import { requireUser, replaceUserSkills, userWithSkills } from "@/server/account";

export async function PUT(req: Request) {
  try {
    const user = await requireUser(req);
    const input = skillsReplaceSchema.parse(await readJson(req));
    await replaceUserSkills(user.id, input.skills, "self_reported");
    return NextResponse.json(await userWithSkills(user.id));
  } catch (error) {
    return jsonError(error);
  }
}
