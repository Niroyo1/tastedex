import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token =
  process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

const redis = url && token ? new Redis({ url, token }) : null;

const rules = {
  read: { limit: 120, window: "1 m" },
  write: { limit: 60, window: "1 m" },
} as const;

export type RuleName = keyof typeof rules;

const limiters: Partial<Record<RuleName, Ratelimit>> = {};

function getLimiter(name: RuleName) {
  if (!redis) return null;

  if (!limiters[name]) {
    limiters[name] = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(rules[name].limit, rules[name].window),
      prefix: `paladar:${name}`,
    });
  }

  return limiters[name]!;
}

export async function enforceRateLimit(name: RuleName, userId: string) {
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