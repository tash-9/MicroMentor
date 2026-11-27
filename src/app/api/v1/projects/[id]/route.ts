import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import { projectUpdateSchema } from "@/lib/validation";
import { requireUser } from "@/server/account";
import { updateProject } from "@/server/projects";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const input = projectUpdateSchema.parse(await readJson(req));
    return NextResponse.json({ projects: await updateProject(user.id, id, input) });
  } catch (error) {
    return jsonError(error);
  }
}
