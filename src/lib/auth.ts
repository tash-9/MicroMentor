import { currentUser } from "@clerk/nextjs/server";
import { UserRole, type User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { forbidden, unauthorized } from "@/lib/errors";
import { ADMIN_CLERK_USER_IDS } from "@/lib/config/platform";

export async function syncCurrentUser(): Promise<User | null> {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email = clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) return null;

  const existing = await prisma.user.findUnique({ where: { clerkId: clerkUser.id } });
  const adminFromEnv = ADMIN_CLERK_USER_IDS.includes(clerkUser.id);
  const nextRole = adminFromEnv
    ? UserRole.ADMIN
    : existing?.role === UserRole.ADMIN
      ? UserRole.ADMIN
      : (existing?.role ?? UserRole.CUSTOMER);

  return prisma.user.upsert({
    where: { clerkId: clerkUser.id },
    create: {
      clerkId: clerkUser.id,
      email,
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username,
      imageUrl: clerkUser.imageUrl,
      role: nextRole,
    },
    update: {
      email,
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username,
      imageUrl: clerkUser.imageUrl,
      ...(adminFromEnv ? { role: UserRole.ADMIN } : {}),
    },
  });
}

export async function requireUser(): Promise<User> {
  const user = await syncCurrentUser();
  if (!user) throw unauthorized();
  return user;
}

export async function requireExpert(): Promise<User> {
  const user = await requireUser();
  if (user.role === UserRole.EXPERT || user.role === UserRole.ADMIN) {
    return user;
  }
  const profile = await prisma.expertProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  if (profile) {
    return prisma.user.update({ where: { id: user.id }, data: { role: UserRole.EXPERT } });
  }
  throw forbidden("Expert access required");
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== UserRole.ADMIN && !ADMIN_CLERK_USER_IDS.includes(user.clerkId)) {
    throw forbidden("Admin access required");
  }
  if (user.role !== UserRole.ADMIN) {
    return prisma.user.update({ where: { id: user.id }, data: { role: UserRole.ADMIN } });
  }
  return user;
}

export function isAdmin(user: User) {
  return user.role === UserRole.ADMIN || ADMIN_CLERK_USER_IDS.includes(user.clerkId);
}
