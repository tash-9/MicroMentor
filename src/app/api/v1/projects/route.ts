import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { requireUser } from "@/server/account";
import { listProjects } from "@/server/projects";

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    return NextResponse.json({ projects: await listProjects(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
