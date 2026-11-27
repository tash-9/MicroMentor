import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { tooMany } from "@/lib/errors";
import { jsonError, readJson } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { registerSchema } from "@/lib/validation";
import { registerAccount } from "@/server/account";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`register:${clientIp(req.headers)}`, 8, 15 * 60 * 1000)) throw tooMany();
    const input = registerSchema.parse(await readJson(req));
    const result = await registerAccount({
      email: input.email,
      password: input.password,
      fullName: input.full_name,
    });
    const jar = await cookies();
    jar.set(SESSION_COOKIE, result.token, sessionCookieOptions());
    return NextResponse.json({ ok: true, access_token: result.token });
  } catch (error) {
    return jsonError(error);
  }
}
