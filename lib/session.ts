import "server-only";
import { auth } from "@/lib/auth";
import { enforceRateLimit, type RuleName } from "@/lib/rate-limit";

export async function requireUserId() {
  const session = await auth();
  const id = session?.user?.id;

  if (!id) {
    throw new Error("Unauthorized");
  }

  return id;
}

export async function getAdminUserId() {
  if (!(await isAdmin())) return null;

  return requireUserId();
}

export async function isAdmin() {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const email = session?.user?.email?.toLowerCase();

  return !!adminEmail && !!email && email === adminEmail;
}

export async function requireAdmin() {
  const userId = await requireUserId();

  if (!(await isAdmin())) {
    throw new Error("Forbidden");
  }

  return userId;
}

export async function requireUserIdLimited(rule: RuleName) {
  const userId = await requireUserId();

  await enforceRateLimit(rule, userId);

  return userId;
}