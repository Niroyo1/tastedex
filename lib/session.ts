import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { auth } from "@/lib/auth";

const redisUrl =
  process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const redisToken =
  process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

const redis =
  redisUrl && redisToken
    ? new Redis({ url: redisUrl, token: redisToken })
    : null;

const rules = {
  read: { limit: 120, window: "1 m" },
  write: { limit: 60, window: "1 m" },
} as const;

type RuleName = keyof typeof rules;

const limiters: Partial<Record<RuleName, Ratelimit>> = {};

function getLimiter(name: RuleName) {
  if (!redis) return null;

  if (!limiters[name]) {
    limiters[name] = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(rules[name].limit, rules[name].window),
      prefix: `tastedex:${name}`,
    });
  }

  return limiters[name]!;
}

async function enforceRateLimit(name: RuleName, userId: string) {
  const limiter = getLimiter(name);

  if (!limiter) return;

  let success = true;

  try {
    ({ success } = await limiter.limit(userId));
  } catch (error) {
    console.error("Rate limiter unavailable", error);
    return;
  }

  if (!success) {
    throw new Error("Too many requests");
  }
}

async function requireUserId() {
  const session = await auth();
  const id = session?.user?.id;

  if (!id) {
    throw new Error("Unauthorized");
  }

  return id;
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

export async function getAdminUserId() {
  if (!(await isAdmin())) return null;

  return requireUserId();
}

export async function requireUserIdLimited(rule: RuleName) {
  const userId = await requireUserId();

  await enforceRateLimit(rule, userId);

  return userId;
}