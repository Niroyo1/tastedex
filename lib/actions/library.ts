"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { catalogInclude, toLibraryItem } from "@/lib/catalog";
import { isAdmin, requireUserIdLimited } from "@/lib/session";
import { idSchema, libraryFiltersSchema } from "@/lib/validation";
import {
  LibraryItem,
  LibraryItemDetail,
  MediaKind,
} from "@/types/library-item";

export interface LibraryFilters {
  type?: MediaKind;
  rated?: "RATED" | "UNRATED";
  search?: string;
  offset?: number;
  limit?: number;
}

function searchFilter(search?: string): Prisma.LibraryWhereInput {
  const q = search?.trim();

  if (!q) return {};

  const contains = { contains: q, mode: "insensitive" as const };

  return {
    OR: [
      { game: { title: contains } },
      { movie: { title: contains } },
      { series: { title: contains } },
      { book: { title: contains } },
      { musicArtist: { title: contains } },
      { manga: { title: contains } },
    ],
  };
}

export async function getLibraryItems(
  rawFilters: LibraryFilters = {}
): Promise<LibraryItem[]> {
  const userId = await requireUserIdLimited("read");
  const filters = libraryFiltersSchema.parse(rawFilters);

  const offset = filters.offset ?? 0;
  const limit = filters.limit;

  const catalog: Prisma.LibraryWhereInput = {
    ...(filters.type ? { type: filters.type } : {}),
    ...searchFilter(filters.search),
  };

  const ratedWhere: Prisma.UserItemWhereInput = {
    userId,
    score: { not: null },
    ignored: false,
    library: catalog,
  };

  const wantRated = filters.rated !== "UNRATED";
  const wantUnrated = filters.rated !== "RATED";

  const ratedTotal = wantRated
    ? await prisma.userItem.count({ where: ratedWhere })
    : 0;

  const items: LibraryItem[] = [];

  if (wantRated && offset < ratedTotal) {
    const rows = await prisma.userItem.findMany({
      where: ratedWhere,
      orderBy: [{ score: "desc" }, { updatedAt: "desc" }, { id: "asc" }],
      include: { library: { include: catalogInclude } },
      skip: offset,
      take: limit,
    });

    for (const row of rows) {
      const item = toLibraryItem(row.library, row.score);

      if (item) items.push(item);
    }
  }

  const remaining = limit - items.length;

  if (wantUnrated && remaining > 0) {
    const rows = await prisma.library.findMany({
      where: {
        ...catalog,
        items: {
          none: {
            userId,
            OR: [{ score: { not: null } }, { ignored: true }],
          },
        },
      },
      include: catalogInclude,
      orderBy: [
        { avgScore: { sort: "desc", nulls: "last" } },
        { id: "asc" },
      ],
      skip: Math.max(0, offset - ratedTotal),
      take: remaining,
    });

    for (const row of rows) {
      const item = toLibraryItem(row, null);

      if (item) items.push(item);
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
 * Fetches everything the schema has for a single catalog item — the
 * shared media columns plus the current user's own rating state and the
 * global average. Used by the detail modal.
 */
export async function getLibraryItemDetail(
  libraryId: string
): Promise<LibraryItemDetail | null> {
  const userId = await requireUserIdLimited("read");

  idSchema.parse(libraryId);

  const row = await prisma.library.findUnique({
    where: { id: libraryId },
    include: {
      game: true,
      movie: true,
      series: true,
      book: true,
      musicArtist: true,
      manga: true,
      items: { where: { userId }, take: 1 },
    },
  });

  if (!row) return null;

  const mine = row.items[0];

  const base = {
    id: row.id,
    source: row.source,
    score: mine?.score ?? null,
    favorite: mine?.favorite ?? false,
    status: mine?.status ?? ("BACKLOG" as const),
    notes: mine?.notes ?? null,
    updatedAt: mine?.updatedAt ?? row.updatedAt,
    avgScore: row.avgScore,
    ratingCount: row.ratingCount,
    customCover: row.customCover,
    canEditPoster: await isAdmin(),
  };

  const cover = row.customCover;

  switch (row.type) {
    case "GAME":
      return row.game
        ? {
            ...base,
            type: "GAME",
            media: { ...row.game, cover: cover ?? row.game.cover },
          }
        : null;

    case "MOVIE":
      return row.movie
        ? {
            ...base,
            type: "MOVIE",
            media: { ...row.movie, cover: cover ?? row.movie.cover },
          }
        : null;

    case "SERIES":
      return row.series
        ? {
            ...base,
            type: "SERIES",
            media: { ...row.series, cover: cover ?? row.series.cover },
          }
        : null;

    case "BOOK":
      return row.book
        ? {
            ...base,
            type: "BOOK",
            media: { ...row.book, cover: cover ?? row.book.cover },
          }
        : null;

    case "MUSIC":
      return row.musicArtist
        ? {
            ...base,
            type: "MUSIC",
            media: { ...row.musicArtist, cover: cover ?? row.musicArtist.cover },
          }
        : null;

    case "MANGA":
      return row.manga
        ? {
            ...base,
            type: "MANGA",
            media: { ...row.manga, cover: cover ?? row.manga.cover },
          }
        : null;

    default:
      return null;
  }
}