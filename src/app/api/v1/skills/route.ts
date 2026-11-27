import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { listSkills } from "@/server/catalog";

export async function GET() {
  try {
    const skills = await listSkills();
    return NextResponse.json({
      skills: skills.map((skill) => ({ id: skill.id, name: skill.name, category: skill.category })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
