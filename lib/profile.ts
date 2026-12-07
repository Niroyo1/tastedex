import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { catalogInclude, toLibraryItem } from "@/lib/catalog";
import { grades } from "@/lib/constants";
import { handleSchema } from "@/lib/validation";
import { LibraryItem, MediaKind } from "@/types/library-item";

const TOP_SIZE = 12;

const S_TIER_MIN = grades.find((grade) => grade.label === "S")?.min ?? 90;

export interface PublicProfile {
  handle: string;
  displayName: string;
  bio: string | null;
  image: string | null;
  stats: {
    ratedCount: number;
    averageScore: number | null;
    sTierCount: number;
    byType: Partial<Record<MediaKind, number>>;
  };
  top: LibraryItem[];
}

export const getPublicProfile = cache(
  async (rawHandle: string): Promise<PublicProfile | null> => {
    const parsed = handleSchema.safeParse(rawHandle);

    if (!parsed.success) return null;

    const user = await prisma.user.findFirst({
      where: { handle: parsed.data, isPublic: true },
      select: {
        id: true,
        handle: true,
        displayName: true,
        bio: true,
        showAvatar: true,
        image: true,
      },
    });

    if (!user || !user.handle) return null;

    const where = {
      userId: user.id,
      score: { not: null },
      ignored: false,
    };

    const [rated, topRows] = await Promise.all([
      prisma.userItem.findMany({
        where,
        select: { score: true, library: { select: { type: true } } },
      }),
      prisma.userItem.findMany({
        where,
        orderBy: [{ score: "desc" }, { updatedAt: "desc" }, { id: "asc" }],
        include: { library: { include: catalogInclude } },
        take: TOP_SIZE,
      }),
    ]);

    let total = 0;
    let sTierCount = 0;
    const byType: Partial<Record<MediaKind, number>> = {};

    for (const row of rated) {
      const score = row.score ?? 0;
      const type = row.library.type as MediaKind;

      total += score;

      if (score >= S_TIER_MIN) sTierCount++;

      byType[type] = (byType[type] ?? 0) + 1;
    }

    const top: LibraryItem[] = [];

    for (const row of topRows) {
      const item = toLibraryItem(row.library, row.score);

      if (item) top.push(item);
    }

    return {
      handle: user.handle,
      displayName: user.displayName ?? user.handle,
      bio: user.bio,
      image: user.showAvatar ? user.image : null,
      stats: {
        ratedCount: rated.length,
        averageScore: rated.length > 0 ? total / rated.length : null,
        sTierCount,
        byType,
      },
      top,
    };
  }
);