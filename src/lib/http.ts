import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { toPublicError } from "@/lib/errors";

export function jsonError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: error.issues[0]?.message ?? "Invalid input", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }
  const pub = toPublicError(error);
  if (pub.status >= 500) console.error(error);
  return NextResponse.json({ error: pub.message, code: pub.code }, { status: pub.status });
}

export async function readJson(req: Request) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
