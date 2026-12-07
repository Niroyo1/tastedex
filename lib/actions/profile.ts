"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserIdLimited } from "@/lib/session";
import { bioSchema, displayNameSchema, handleSchema } from "@/lib/validation";

export interface ProfileInput {
  handle: string;
  displayName: string;
  bio: string;
  isPublic: boolean;
  showAvatar: boolean;
}

export type ProfileResult =
  | { ok: true }
  | { ok: false; field?: keyof ProfileInput; error: string };

type Parsed =
  | { ok: true; value: string | null }
  | { ok: false; error: string };

function parseOptional(schema: z.ZodType<string>, value: unknown): Parsed {
  const raw = typeof value === "string" ? value.trim() : "";

  if (raw === "") return { ok: true, value: null };

  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid value",
    };
  }

  return { ok: true, value: parsed.data };
}

export async function updateProfile(
  input: ProfileInput
): Promise<ProfileResult> {
  const userId = await requireUserIdLimited("write");

  const handle = parseOptional(handleSchema, input.handle);

  if (!handle.ok) {
    return { ok: false, field: "handle", error: handle.error };
  }

  const displayName = parseOptional(displayNameSchema, input.displayName);

  if (!displayName.ok) {
    return { ok: false, field: "displayName", error: displayName.error };
  }

  const bio = parseOptional(bioSchema, input.bio);

  if (!bio.ok) {
    return { ok: false, field: "bio", error: bio.error };
  }

  const isPublic = input.isPublic === true;
  const showAvatar = input.showAvatar === true;

  if (isPublic && !handle.value) {
    return {
      ok: false,
      field: "handle",
      error: "Choose a username to make your profile public",
    };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        handle: handle.value,
        displayName: displayName.value,
        bio: bio.value,
        isPublic,
        showAvatar,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { ok: false, field: "handle", error: "That username is taken" };
    }

    throw error;
  }

  revalidatePath("/settings");

  return { ok: true };
}