import "server-only";
import { LibrarySource, MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readCsv } from "./shared";

type ImdbMediaType = "MOVIE" | "SERIES";

interface ImdbMedia {
  imdbId: string;
  title: string;
  type: ImdbMediaType;
  imdbRating: number | null;
  runtime: number | null;
  releaseDate: string | null;
  imdbUrl: string;
}

function getMediaType(titleType: string): ImdbMediaType | null {
  switch (titleType) {
    case "Movie":
      return "MOVIE";

    case "TV Series":
    case "TV Mini Series":
    case "TV Special":
      return "SERIES";

    default:
      return null;
  }
}

function parseImdbCsv(): ImdbMedia[] {
  return readCsv<Record<string, string>>("movies.csv")
    .map((row): ImdbMedia | null => {
      const type = getMediaType(row["Title Type"]);

      if (!row.Const || !row.Title || !type) {
        return null;
      }

      return {
        imdbId: row.Const,
        title: row.Title,
        type,
        imdbRating: row["IMDb Rating"] ? Number(row["IMDb Rating"]) : null,
        runtime: row["Runtime (mins)"] ? Number(row["Runtime (mins)"]) : null,
        releaseDate: row["Release Date"] || null,
        imdbUrl: row.URL,
      };
    })
    .filter((item): item is ImdbMedia => item !== null);
}

export async function importImdbMedia(userId: string) {
  const media = parseImdbCsv();

  let imported = 0;
  let updated = 0;

  for (const item of media) {
    const created =
      item.type === "MOVIE"
        ? await upsertMovie(item, userId)
        : await upsertSeries(item, userId);

    created ? imported++ : updated++;
  }

  return {
    total: media.length,
    imported,
    updated,
  };
}

async function upsertMovie(item: ImdbMedia, userId: string): Promise<boolean> {
  const data = {
    title: item.title,
    imdbRating: item.imdbRating,
    runtime: item.runtime,
    releaseDate: item.releaseDate,
    imdbUrl: item.imdbUrl,
  };

  const existed = await prisma.movie.findUnique({
    where: { imdbId: item.imdbId },
    select: { id: true },
  });

  const movie = await prisma.movie.upsert({
    where: { imdbId: item.imdbId },
    update: data,
    create: { ...data, imdbId: item.imdbId },
    select: { id: true },
  });

  await prisma.library.upsert({
    where: {
      userId_source_movieId: {
        userId,
        source: LibrarySource.IMDB,
        movieId: movie.id,
      },
    },
    update: {},
    create: {
      userId,
      type: MediaType.MOVIE,
      source: LibrarySource.IMDB,
      movieId: movie.id,
    },
  });

  return !existed;
}

async function upsertSeries(item: ImdbMedia, userId: string): Promise<boolean> {
  const data = {
    title: item.title,
    imdbRating: item.imdbRating,
    releaseDate: item.releaseDate,
    imdbUrl: item.imdbUrl,
  };

  const existed = await prisma.series.findUnique({
    where: { imdbId: item.imdbId },
    select: { id: true },
  });

  const series = await prisma.series.upsert({
    where: { imdbId: item.imdbId },
    update: data,
    create: { ...data, imdbId: item.imdbId },
    select: { id: true },
  });

  await prisma.library.upsert({
    where: {
      userId_source_seriesId: {
        userId,
        source: LibrarySource.IMDB,
        seriesId: series.id,
      },
    },
    update: {},
    create: {
      userId,
      type: MediaType.SERIES,
      source: LibrarySource.IMDB,
      seriesId: series.id,
    },
  });

  return !existed;
}