import { prisma } from "@/lib/prisma";
import { parseImdbCsv } from "./parser";
import { LibrarySource, MediaType } from "@prisma/client";

export async function importImdbMedia(userId: string) {
  const media = parseImdbCsv();

  let imported = 0;
  let updated = 0;

  for (const item of media) {
    const result =
      item.type === MediaType.MOVIE
        ? await upsertMovie(item, userId)
        : await upsertSeries(item, userId);

    result === "created" ? imported++ : updated++;
  }

  return {
    total: media.length,
    imported,
    updated,
  };
}

async function upsertMovie(
  item: ReturnType<typeof parseImdbCsv>[number],
  userId: string
): Promise<"created" | "updated"> {
  const existing = await prisma.movie.findUnique({
    where: {
      imdbId: item.imdbId,
    },
    include: {
      library: {
        where: {
          userId,
          source: LibrarySource.IMDB,
        },
      },
    },
  });

  if (existing) {
    await prisma.movie.update({
      where: {
        id: existing.id,
      },
      data: {
        title: item.title,
        imdbRating: item.imdbRating,
        runtime: item.runtime,
        releaseDate: item.releaseDate,
        imdbUrl: item.imdbUrl,
      },
    });

    if (existing.library.length === 0) {
      await prisma.library.create({
        data: {
          userId,
          type: MediaType.MOVIE,
          source: LibrarySource.IMDB,
          movieId: existing.id,

          // Nunca tocamos las preferencias del usuario.
          score: null,
          favorite: false,
          status: "BACKLOG",
          notes: null,
          ignored: false,
        },
      });
    }

    return "updated";
  }

  await prisma.movie.create({
    data: {
      title: item.title,

      imdbId: item.imdbId,
      imdbRating: item.imdbRating,
      runtime: item.runtime,
      releaseDate: item.releaseDate,
      imdbUrl: item.imdbUrl,

      library: {
        create: {
          userId,
          type: MediaType.MOVIE,
          source: LibrarySource.IMDB,
          score: null,
          favorite: false,
          status: "BACKLOG",
          notes: null,
          ignored: false,
        },
      },
    },
  });

  return "created";
}

async function upsertSeries(
  item: ReturnType<typeof parseImdbCsv>[number],
  userId: string
): Promise<"created" | "updated"> {
  const existing = await prisma.series.findUnique({
    where: {
      imdbId: item.imdbId,
    },
    include: {
      library: {
        where: {
          userId,
          source: LibrarySource.IMDB,
        },
      },
    },
  });

  if (existing) {
    await prisma.series.update({
      where: {
        id: existing.id,
      },
      data: {
        title: item.title,
        imdbRating: item.imdbRating,
        releaseDate: item.releaseDate,
        imdbUrl: item.imdbUrl,
      },
    });

    if (existing.library.length === 0) {
      await prisma.library.create({
        data: {
          userId,
          type: MediaType.SERIES,
          source: LibrarySource.IMDB,
          seriesId: existing.id,

          // Nunca tocamos las preferencias del usuario.
          score: null,
          favorite: false,
          status: "BACKLOG",
          notes: null,
          ignored: false,
        },
      });
    }

    return "updated";
  }

  await prisma.series.create({
    data: {
      title: item.title,

      imdbId: item.imdbId,
      imdbRating: item.imdbRating,
      releaseDate: item.releaseDate,
      imdbUrl: item.imdbUrl,

      library: {
        create: {
          userId,
          type: MediaType.SERIES,
          source: LibrarySource.IMDB,
          score: null,
          favorite: false,
          status: "BACKLOG",
          notes: null,
          ignored: false,
        },
      },
    },
  });

  return "created";
}