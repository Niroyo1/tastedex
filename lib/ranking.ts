import { prisma } from "@/lib/prisma";

/**
 * Rebuilds the global rank (1 = favorite thing overall) across every
 * scored, non-ignored Library item, ordered by score DESC. Ties keep
 * their previous relative order (existing rank as a tiebreaker), so a
 * manual drag-to-reorder among same-score items survives this running
 * again later — then falls back to updatedAt DESC for full determinism.
 *
 * Call this any time a score changes (set, changed, or cleared), or an
 * item is ignored/un-ignored. It re-derives the whole sequence from
 * current data rather than patching incrementally, which is simple and
 * cheap at personal-library scale (hundreds of rows, not millions).
 */
export async function recalculateRanks(userId: string) {
  const ranked = await prisma.library.findMany({
    where: {
      userId,
      ignored: false,
      score: { not: null },
    },
    orderBy: [
      { score: "desc" },
      { rank: { sort: "asc", nulls: "last" } },
      { updatedAt: "desc" },
    ],
    select: { id: true },
  });

  await prisma.$transaction([
    // Clear rank from anything no longer eligible (ignored, or score cleared)
    prisma.library.updateMany({
      where: {
        userId,
        rank: { not: null },
        OR: [{ ignored: true }, { score: null }],
      },
      data: { rank: null },
    }),
    ...ranked.map((item, index) =>
      prisma.library.update({
        where: { id: item.id },
        data: { rank: index + 1 },
      })
    ),
  ]);
}

/**
 * Directly sets (or clears) an item's global rank — used by the "global
 * position" modal. Handles three cases: moving an already-ranked item,
 * inserting a currently-unranked item into the sequence at a chosen spot,
 * and clearing a rank back to null. In all cases everything between the
 * old and new position shifts by one, same idea as moveRank used to do.
 *
 * The requested rank is clamped into [1, rankedCount] (or rankedCount+1
 * if this item isn't part of the sequence yet), so the modal can't create
 * gaps or push a rank past the end of the list.
 */
export async function setRank(
  userId: string,
  libraryId: string,
  newRank: number | null
) {
  const item = await prisma.library.findFirst({
    where: { id: libraryId, userId },
    select: { rank: true },
  });

  if (!item) {
    throw new Error("Library item not found");
  }

  const oldRank = item.rank;

  if (newRank === null) {
    if (oldRank === null) return;

    await prisma.$transaction([
      prisma.library.updateMany({
        where: { userId, rank: { gt: oldRank } },
        data: { rank: { decrement: 1 } },
      }),
      prisma.library.update({
        where: { id: libraryId },
        data: { rank: null },
      }),
    ]);
    return;
  }

  const rankedCount = await prisma.library.count({
    where: { userId, ignored: false, rank: { not: null } },
  });

  const maxRank = oldRank === null ? rankedCount + 1 : rankedCount;
  const clampedRank = Math.max(1, Math.min(newRank, maxRank));

  if (oldRank === null) {
    await prisma.$transaction([
      prisma.library.updateMany({
        where: { userId, rank: { gte: clampedRank } },
        data: { rank: { increment: 1 } },
      }),
      prisma.library.update({
        where: { id: libraryId },
        data: { rank: clampedRank },
      }),
    ]);
    return;
  }

  if (clampedRank === oldRank) return;

  if (clampedRank < oldRank) {
    await prisma.$transaction([
      prisma.library.updateMany({
        where: { userId, rank: { gte: clampedRank, lt: oldRank } },
        data: { rank: { increment: 1 } },
      }),
      prisma.library.update({
        where: { id: libraryId },
        data: { rank: clampedRank },
      }),
    ]);
  } else {
    await prisma.$transaction([
      prisma.library.updateMany({
        where: { userId, rank: { gt: oldRank, lte: clampedRank } },
        data: { rank: { decrement: 1 } },
      }),
      prisma.library.update({
        where: { id: libraryId },
        data: { rank: clampedRank },
      }),
    ]);
  }
}