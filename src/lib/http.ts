import { NextResponse } from "next/server";
import { toPublicError } from "@/lib/errors";
import { captureServerException } from "@/lib/observability/sentry";

export function jsonError(error: unknown) {
  captureServerException(error);
  const pub = toPublicError(error);
  return NextResponse.json({ error: pub.message, code: pub.code }, { status: pub.status });
}
