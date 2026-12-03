"use server";

import { idSchema, libraryFiltersSchema } from "@/lib/validation";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  LibraryItem,
  LibraryItemDetail,
  MediaKind,
} from "@/types/library-item";
import { requireUserId } from "@/lib/session";

export interface LibraryFilters {
  type?: MediaKind;
  rated?: "RATED" | "UNRATED";
  search?: string;
  offset?: number;
  limit?: number;
}

export async function getLibraryItems(
  rawFilters: LibraryFilters = {}
): Promise<LibraryItem[]> {
  const userId = await requireUserId();
  const filters = libraryFiltersSchema.parse(rawFilters);
  const where: Prisma.LibraryWhereInput = {
    ignored: false,
  };

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.rated === "RATED") {
    where.score = { not: null };
  } else if (filters.rated === "UNRATED") {
    where.score = null;
  }

  if (filters.search?.trim()) {
    const q = filters.search.trim();

    where.OR = [
      { game: { title: { contains: q, mode: "insensitive" } } },
      { movie: { title: { contains: q, mode: "insensitive" } } },
      { series: { title: { contains: q, mode: "insensitive" } } },
      { book: { title: { contains: q, mode: "insensitive" } } },
      { musicArtist: { title: { contains: q, mode: "insensitive" } } },
      { manga: { title: { contains: q, mode: "insensitive" } } },
    ];
  }

  const rows = await prisma.library.findMany({
    where,
    include: {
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
          country: true,
        },
      },
      series: {
        select: {
          id: true,
          title: true,
          cover: true,
          seasons: true,
          country: true,
        },
      },
      book: {
        select: {
          id: true,
          title: true,
          cover: true,
          pageCount: true,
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
    },
    orderBy: [
      // Global rank wins when it's set...
      // ...otherwise fall back to score (highest first) rather than
      // recency, so scored-but-not-yet-ranked items don't look shuffled.
      { score: { sort: "desc", nulls: "last" } },
      { updatedAt: "desc" },
      { id: "asc" },
    ],
    skip: filters.offset ?? 0,
    take: filters.limit,
  });

  const items: LibraryItem[] = [];

  for (const row of rows) {
    const item = toLibraryItem(row);

    if (item) {
      items.push(item);
    }
  }

  return items;
}

/**
 * Thin wrapper around getLibraryItems for the topbar search dropdown —
 * capped small since it's a live-typing autocomplete, not a full list.
 */
export async function searchLibraryItems(query: string): Promise<LibraryItem[]> {
  if (typeof query !== "string" || !query.trim()) return [];

  return getLibraryItems({ search: query.trim().slice(0, 100), limit: 8 });
}

/**
 * Fetches everything the schema has for a single library item — every
 * column on its Library row plus every column on the specific media
 * table it points to. Used by the detail modal, so no field is left out
 * just because the summary card doesn't need it.
 */
export async function getLibraryItemDetail(
  libraryId: string
): Promise<LibraryItemDetail | null> {
   const userId = await requireUserId();
   idSchema.parse(libraryId);

  const row = await prisma.library.findFirst({
    where: { id: libraryId, userId },
    include: {
      game: true,
      movie: true,
      series: true,
      book: true,
      musicArtist: true,
      manga: true,
    },
  });

  if (!row) return null;

  const base = {
    id: row.id,
    source: row.source,
    score: row.score,
    rank: row.rank,
    favorite: row.favorite,
    status: row.status,
    notes: row.notes,
    updatedAt: row.updatedAt,
  };

  switch (row.type) {
    case "GAME":
      return row.game
        ? { ...base, type: "GAME", media: row.game }
        : null;

    case "MOVIE":
      return row.movie
        ? { ...base, type: "MOVIE", media: row.movie }
        : null;

    case "SERIES":
      return row.series
        ? { ...base, type: "SERIES", media: row.series }
        : null;

    case "BOOK":
      return row.book
        ? { ...base, type: "BOOK", media: row.book }
        : null;

    case "MUSIC":
      return row.musicArtist
        ? { ...base, type: "MUSIC", media: row.musicArtist }
        : null;

    case "MANGA":
      return row.manga
        ? { ...base, type: "MANGA", media: row.manga }
        : null;

    default:
      return null;
  }
}

function toLibraryItem(
  row: Awaited<ReturnType<typeof prisma.library.findMany>>[number] & {
    game: {
      id: string;
      title: string;
      cover: string | null;
      hoursPlayed: number | null;
      country: string | null;
    } | null;

    movie: {
      id: string;
      title: string;
      cover: string | null;
      runtime: number | null;
      country: string | null;
    } | null;

    series: {
      id: string;
      title: string;
      cover: string | null;
      seasons: number | null;
      country: string | null;
    } | null;

    book: {
      id: string;
      title: string;
      cover: string | null;
      pageCount: number | null;
      country: string | null;
    } | null;

    manga: {
      id: string;
      title: string;
      cover: string | null;
      country: string | null;
    } | null;

    musicArtist: {
      id: string;
      title: string;
      cover: string | null;
      country: string | null;
    } | null;
  }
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

  const secondaryInfo =
    row.type === "GAME"
      ? row.game?.hoursPlayed != null
        ? `${row.game.hoursPlayed} hours`
        : null
      : row.type === "MOVIE"
        ? row.movie?.runtime != null
          ? `${row.movie.runtime} min`
          : null
        : row.type === "SERIES"
          ? row.series?.seasons != null
            ? `${row.series.seasons} seasons`
            : null
          : row.type === "BOOK"
            ? row.book?.pageCount != null
              ? `${row.book.pageCount} pages`
              : null
            : null;

  return {
    id: row.id,
    score: row.score,
    rank: row.rank,
    media: {
      id: media.id,
      title: media.title,
      country: media.country ?? null,
      type: row.type as MediaKind,
      cover: media.cover,
      secondaryInfo,
    },
  };
}