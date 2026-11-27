import { NextResponse } from "next/server";
import { jsonError, readJson } from "@/lib/http";
import { onboardingSchema } from "@/lib/validation";
import { completeOnboarding, requireUser, userWithSkills } from "@/server/account";

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const input = onboardingSchema.parse(await readJson(req));
    await completeOnboarding(user.id, {
      ...input,
      github_url: input.github_url ?? null,
      portfolio_url: input.portfolio_url ?? null,
    });
    return NextResponse.json(await userWithSkills(user.id));
  } catch (error) {
    return jsonError(error);
  }
}
