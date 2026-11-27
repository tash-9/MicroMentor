import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  let database: "up" | "down" = "down";
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = "up";
  } catch {
    database = "down";
  }
  return NextResponse.json({
    status: database === "up" ? "healthy" : "degraded",
    service: "MicroMentor AI API",
    database,
  });
}
