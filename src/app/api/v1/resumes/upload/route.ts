import { NextResponse } from "next/server";
import { tooMany } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/server/account";
import { uploadResume } from "@/server/resumes";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    if (!rateLimit(`resume:${user.id}`, 12, 60 * 60 * 1000)) throw tooMany();
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a resume file", code: "BAD_REQUEST" }, { status: 400 });
    }
    return NextResponse.json({ resume: await uploadResume(user.id, file) });
  } catch (error) {
    return jsonError(error);
  }
}
