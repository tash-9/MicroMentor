import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { requireUser } from "@/server/account";
import { dashboardSummary } from "@/server/dashboard";

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    return NextResponse.json(await dashboardSummary(user.id));
  } catch (error) {
    return jsonError(error);
  }
}
