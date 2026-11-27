import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { tooMany } from "@/lib/errors";
import { jsonError, readJson } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import { loginAccount } from "@/server/account";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`login:${clientIp(req.headers)}`, 10, 15 * 60 * 1000)) throw tooMany();
    const input = loginSchema.parse(await readJson(req));
    const result = await loginAccount(input);
    const jar = await cookies();
    jar.set(SESSION_COOKIE, result.token, sessionCookieOptions());
    return NextResponse.json({ ok: true, access_token: result.token });
  } catch (error) {
    return jsonError(error);
  }
}
