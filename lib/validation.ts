import { z } from "zod";
import { grades } from "@/lib/constants";
import { POSTER_HOSTS } from "@/lib/image-hosts";

export const idSchema = z
  .string()
  .min(10)
  .max(40)
  .regex(/^[A-Za-z0-9_-]+$/);

export const scoreSchema = z
  .number()
  .int()
  .nullable()
  .refine(
    (value) =>
      value === null ||
      grades.some((grade) => value >= grade.min && value <= grade.max),
    "Invalid score"
  );

export const countrySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2}$/)
  .nullable();

export const libraryFiltersSchema = z.object({
  type: z
    .enum(["GAME", "MOVIE", "SERIES", "BOOK", "MUSIC", "MANGA"])
    .optional()
    .catch(undefined),
  rated: z.enum(["RATED", "UNRATED"]).optional().catch(undefined),
  search: z.string().max(100).optional(),
  offset: z.number().int().min(0).max(100000).optional(),
  limit: z.number().int().min(1).max(200).default(100),
});

const RESERVED_HANDLES = new Set([
  "api",
  "login",
  "logout",
  "settings",
  "u",
  "admin",
  "about",
  "credits",
  "privacy",
  "terms",
  "help",
  "support",
  "static",
  "assets",
  "www",
  "app",
  "me",
  "profile",
  "search",
  "new",
  "edit",
  "delete",
  "tastedex",
  "root",
  "null",
  "undefined",
]);

const noControlChars = (value: string) => !/[\u0000-\u001F\u007F]/.test(value);

export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9][a-z0-9_-]{1,18}[a-z0-9]$/,
    "Use 3-20 characters: letters, numbers, - or _"
  )
  .refine((value) => !RESERVED_HANDLES.has(value), "That username is reserved");

export const displayNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(40, "Max 40 characters")
  .refine(noControlChars, "Invalid characters");

export const bioSchema = z
  .string()
  .trim()
  .max(160, "Max 160 characters")
  .refine(noControlChars, "Invalid characters");

function extractDriveId(url: URL): string | null {
  if (url.hostname !== "drive.google.com") return null;

  const fromPath = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})/);

  if (fromPath) return fromPath[1];

  const fromQuery = url.searchParams.get("id");

  return fromQuery && /^[A-Za-z0-9_-]{10,}$/.test(fromQuery) ? fromQuery : null;
}

export function parsePosterUrl(
  value: string
): { ok: true; url: string } | { ok: false; error: string } {
  const raw = value.trim();

  if (raw.length > 2048) {
    return { ok: false, error: "That link is too long" };
  }

  let url: URL;

  try {
    url = new URL(raw);
  } catch {
    return { ok: false, error: "Enter a valid link" };
  }

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port !== ""
  ) {
    return { ok: false, error: "Use a plain https link" };
  }

  if (url.hostname === "drive.google.com") {
    const driveId = extractDriveId(url);

    if (!driveId) {
      return {
        ok: false,
        error: "Use the share link of the image file, not a folder",
      };
    }

    const direct = new URL(`https://lh3.googleusercontent.com/d/${driveId}=w600`);
    const resourceKey = url.searchParams.get("resourcekey");

    if (resourceKey && /^[A-Za-z0-9_-]+$/.test(resourceKey)) {
      direct.searchParams.set("resourcekey", resourceKey);
    }

    url = direct;
  }

  if (!POSTER_HOSTS.includes(url.hostname)) {
    return { ok: false, error: "That image site isn't allowed yet" };
  }

  return { ok: true, url: url.toString() };
}