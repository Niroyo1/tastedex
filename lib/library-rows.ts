import "server-only";

import { prisma } from "@/lib/prisma";

export async function ensureLibraryRows(userId?: string) {
  const users = userId
    ? [{ id: userId }]
    : await prisma.user.findMany({ select: { id: true } });

  const catalog = await prisma.library.findMany({
    distinct: [
      "type",
      "source",
      "gameId",
      "movieId",
      "seriesId",
      "bookId",
      "musicArtistId",
      "mangaId",
    ],
    select: {
      type: true,
      source: true,
      gameId: true,
      movieId: true,
      seriesId: true,
      bookId: true,
      musicArtistId: true,
      mangaId: true,
    },
  });

  if (!catalog.length) return;

  for (const user of users) {
    await prisma.library.createMany({
      data: catalog.map((item) => ({ ...item, userId: user.id })),
      skipDuplicates: true,
    });
  }
}