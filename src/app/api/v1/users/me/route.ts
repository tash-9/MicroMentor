import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import { profileSchema, skillsReplaceSchema } from "@/lib/validation";
import { requireUser, replaceUserSkills, updateProfile, userWithSkills } from "@/server/account";

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    return NextResponse.json(await userWithSkills(user.id));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(req: Request) {
  try {
    const user = await requireUser(req);
    const body = await readJson(req);
    const profile = profileSchema.parse(body);
    await updateProfile(user.id, profile);
    if (body && typeof body === "object" && "skills" in body) {
      const skills = skillsReplaceSchema.parse(body);
      await replaceUserSkills(user.id, skills.skills, "self_reported");
    }
    return NextResponse.json(await userWithSkills(user.id));
  } catch (error) {
    return jsonError(error);
  }
}
