import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/http";
import { SESSION_COOKIE } from "@/lib/session";
import { logoutAccount } from "@/server/account";

export async function POST(req: Request) {
  try {
    await logoutAccount(req);
    const jar = await cookies();
    jar.delete(SESSION_COOKIE);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
