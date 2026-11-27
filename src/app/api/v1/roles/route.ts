import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { listRoles } from "@/server/catalog";

export async function GET() {
  try {
    return NextResponse.json({ roles: await listRoles() });
  } catch (error) {
    return jsonError(error);
  }
}
