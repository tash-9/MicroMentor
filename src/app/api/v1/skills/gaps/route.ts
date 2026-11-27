import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { requireUser } from "@/server/account";
import { gapReport } from "@/server/gaps";

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    const roleId = new URL(req.url).searchParams.get("role_id");
    return NextResponse.json(await gapReport(user.id, roleId));
  } catch (error) {
    return jsonError(error);
  }
}
