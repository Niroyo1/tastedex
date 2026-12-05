"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUserIdLimited } from "@/lib/session";
import { countrySchema, idSchema, scoreSchema } from "@/lib/validation";

export async function updateScore(
  libraryId: string,
  score: number | null
) {
  const userId = await requireUserIdLimited("write");

  idSchema.parse(libraryId);
  scoreSchema.parse(score);

  await prisma.$transaction(async (tx) => {
    if (score === null) {
      await tx.userItem.updateMany({
        where: { userId, libraryId },
        data: { score: null, ratedAt: null },
      });
    } else {
      await tx.userItem.upsert({
        where: { userId_libraryId: { userId, libraryId } },
        update: { score, ratedAt: new Date() },
        create: { userId, libraryId, score, ratedAt: new Date() },
      });
    }

    const stats = await tx.userItem.aggregate({
      where: { libraryId, score: { not: null } },
      _avg: { score: true },
      _count: { score: true },
    });

    await tx.library.update({
      where: { id: libraryId },
      data: {
        ratingCount: stats._count.score,
        avgScore: stats._avg.score,
      },
    });
  });
}

export async function updateCountry(
  libraryId: string,
  country: string | null
) {
  await requireAdmin();

  idSchema.parse(libraryId);

  const normalizedCountry = countrySchema.parse(
    country?.trim() ? country : null
  );

  const library = await prisma.library.findUnique({
    where: { id: libraryId },
    select: {
      type: true,
      gameId: true,
      movieId: true,
      seriesId: true,
      musicArtistId: true,
      bookId: true,
      mangaId: true,
    },
  });

  if (!library) {
    throw new Error("Library item not found");
  }

  switch (library.type) {
    case "GAME":
      if (library.gameId) {
        await prisma.game.update({
          where: { id: library.gameId },
          data: { country: normalizedCountry },
        });
      }
      break;

    case "MOVIE":
      if (library.movieId) {
        await prisma.movie.update({
          where: { id: library.movieId },
          data: { country: normalizedCountry },
        });
      }
      break;

    case "SERIES":
      if (library.seriesId) {
        await prisma.series.update({
          where: { id: library.seriesId },
          data: { country: normalizedCountry },
        });
      }
      break;

    case "MUSIC":
      if (library.musicArtistId) {
        await prisma.musicArtist.update({
          where: { id: library.musicArtistId },
          data: { country: normalizedCountry },
        });
      }
      break;

    case "BOOK":
      if (library.bookId) {
        await prisma.book.update({
          where: { id: library.bookId },
          data: { country: normalizedCountry },
        });
      }
      break;

    case "MANGA":
      if (library.mangaId) {
        await prisma.manga.update({
          where: { id: library.mangaId },
          data: { country: normalizedCountry },
        });
      }
      break;
  }
}

export async function ignoreLibraryItem(libraryId: string) {
  const userId = await requireUserIdLimited("write");

  idSchema.parse(libraryId);

  await prisma.userItem.upsert({
    where: { userId_libraryId: { userId, libraryId } },
    update: { ignored: true },
    create: { userId, libraryId, ignored: true },
  });
}