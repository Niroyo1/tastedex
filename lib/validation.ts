import { z } from "zod";
import { grades } from "@/lib/constants";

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