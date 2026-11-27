import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import { taskUpdateSchema } from "@/lib/validation";
import { requireUser } from "@/server/account";
import { updateTask } from "@/server/roadmaps";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const input = taskUpdateSchema.parse(await readJson(req));
    return NextResponse.json(await updateTask(user.id, id, input.status));
  } catch (error) {
    return jsonError(error);
  }
}
