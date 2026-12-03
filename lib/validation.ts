import { z } from "zod";
import { grades } from "@/lib/constants/grades";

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

export const rankSchema = z.number().int().min(1).max(100000).nullable();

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