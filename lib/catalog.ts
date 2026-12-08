import "server-only";
import { Prisma } from "@prisma/client";
import { LibraryItem, MediaKind } from "@/types/library-item";

export const catalogInclude = {
  game: {
    select: {
      id: true,
      title: true,
      cover: true,
      hoursPlayed: true,
      country: true,
    },
  },
  movie: {
    select: {
      id: true,
      title: true,
      cover: true,
      runtime: true,
      releaseDate: true,
      country: true,
    },
  },
  series: {
    select: {
      id: true,
      title: true,
      cover: true,
      seasons: true,
      releaseDate: true,
      country: true,
    },
  },
  book: {
    select: {
      id: true,
      title: true,
      cover: true,
      pageCount: true,
      publishedDate: true,
      country: true,
    },
  },
  musicArtist: {
    select: {
      id: true,
      title: true,
      cover: true,
      country: true,
    },
  },
  manga: {
    select: {
      id: true,
      title: true,
      cover: true,
      country: true,
    },
  },
} satisfies Prisma.LibraryInclude;

export type CatalogRow = Prisma.LibraryGetPayload<{
  include: typeof catalogInclude;
}>;

function yearOf(value: string | null | undefined) {
  const match = value?.match(/\d{4}/);

  return match ? match[0] : null;
}

function describe(row: CatalogRow): string | null {
  const parts: (string | null)[] = [];

  switch (row.type) {
    case "GAME":
      parts.push(
        row.game?.hoursPlayed != null ? `${row.game.hoursPlayed} hours` : null
      );
      break;

    case "MOVIE":
      parts.push(
        yearOf(row.movie?.releaseDate),
        row.movie?.runtime != null ? `${row.movie.runtime} min` : null
      );
      break;

    case "SERIES":
      parts.push(
        yearOf(row.series?.releaseDate),
        row.series?.seasons != null ? `${row.series.seasons} seasons` : null
      );
      break;

    case "BOOK":
      parts.push(
        yearOf(row.book?.publishedDate),
        row.book?.pageCount != null ? `${row.book.pageCount} pages` : null
      );
      break;
  }

  return parts.filter(Boolean).join(" · ") || null;
}

export function toLibraryItem(
  row: CatalogRow,
  score: number | null
): LibraryItem | null {
  const media =
    row.type === "GAME"
      ? row.game
      : row.type === "MOVIE"
        ? row.movie
        : row.type === "SERIES"
          ? row.series
          : row.type === "BOOK"
            ? row.book
            : row.type === "MANGA"
              ? row.manga
              : row.musicArtist;

  if (!media) {
    return null;
  }

  return {
    id: row.id,
    score,
    avgScore: row.avgScore,
    ratingCount: row.ratingCount,
    media: {
      id: media.id,
      title: media.title,
      country: media.country ?? null,
      type: row.type as MediaKind,
      cover: row.customCover ?? media.cover,
      secondaryInfo: describe(row),
    },
  };
}