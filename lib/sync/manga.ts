import "server-only";
import { LibrarySource, MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readCsv, USER_AGENT } from "./shared";

interface MangaCsvRow {
  name: string;
  link: string;
  country: string;
}

interface MangaDexManga {
  title: string;
  author: string | null;
  cover: string | null;
  publicationStatus: string | null;
  volumes: number | null;
  chapters: number | null;
}

// Preferred order for picking a title out of MangaDex's localized title
// object, e.g. { en: "...", ja: "...", "ja-ro": "..." }.
const TITLE_LANG_PRIORITY = ["en", "ja-ro", "ja"];

/**
 * Fetches a manga from MangaDex by its UUID (the id embedded in a
 * mangadex.org/title/{uuid}/... link). Uses reference expansion
 * (includes[]=author&includes[]=artist&includes[]=cover_art) so author
 * name and cover filename come back in the same request — no follow-up
 * calls needed.
 *
 * Returns null if MangaDex has no record for this id.
 */
async function getMangaById(id: string): Promise<MangaDexManga | null> {
  const url =
    `https://api.mangadex.org/manga/${id}` +
    `?includes[]=author&includes[]=artist&includes[]=cover_art`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
  });

  if (response.status === 404) return null;

  if (!response.ok) {
    throw new Error(`MangaDex request failed for ${id}: ${response.status}`);
  }

  const { data } = await response.json();

  if (!data) return null;

  const attrs = data.attributes;

  const authorNames = [
    ...new Set(
      data.relationships
        .filter(
          (r: { type: string }) => r.type === "author" || r.type === "artist"
        )
        .map((r: { attributes?: { name?: string } }) => r.attributes?.name)
        .filter(Boolean)
    ),
  ] as string[];

  const coverRel = data.relationships.find(
    (r: { type: string }) => r.type === "cover_art"
  );
  const fileName = coverRel?.attributes?.fileName;

  return {
    title: pickTitle(attrs.title),
    author: authorNames.length > 0 ? authorNames.join(", ") : null,
    cover: fileName
      ? `https://uploads.mangadex.org/covers/${id}/${fileName}`
      : null,
    publicationStatus: attrs.status ?? null,
    volumes: attrs.lastVolume ? parseInt(attrs.lastVolume, 10) || null : null,
    chapters: attrs.lastChapter ? parseFloat(attrs.lastChapter) || null : null,
  };
}

function pickTitle(titleObj: Record<string, string> | undefined): string {
  if (!titleObj) return "";

  for (const lang of TITLE_LANG_PRIORITY) {
    if (titleObj[lang]) return titleObj[lang];
  }

  return Object.values(titleObj)[0] ?? "";
}

/**
 * Extracts the manga UUID from a mangadex.org link, e.g.
 * "https://mangadex.org/title/a1c7c817-4e59-43b7-9365-09675a149a6f/one-piece"
 * -> "a1c7c817-4e59-43b7-9365-09675a149a6f"
 */
function extractMangaDexId(link: string): string | null {
  const match = link.match(
    /\/title\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
  );

  return match ? match[1] : null;
}

export async function importManga(userId: string) {
  const rows = readCsv<MangaCsvRow>("manga.csv");

  let imported = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const mangadexId = extractMangaDexId(row.link);

    if (!mangadexId) {
      console.error(`Couldn't extract a MangaDex id from link: ${row.link}`);
      skipped++;
      continue;
    }

    const manga = await getMangaById(mangadexId);

    if (!manga) {
      console.error(
        `No MangaDex record found for ${mangadexId} (${row.name})`
      );
      skipped++;
      continue;
    }

    const data = {
      title: manga.title || row.name,
      author: manga.author,
      cover: manga.cover,
      publicationStatus: manga.publicationStatus,
      volumes: manga.volumes,
      chapters: manga.chapters,
      country: row.country || null,
    };

    const existed = await prisma.manga.findUnique({
      where: { mangadexId },
      select: { id: true },
    });

    const record = await prisma.manga.upsert({
      where: { mangadexId },
      update: data,
      create: { ...data, mangadexId },
      select: { id: true },
    });

    await prisma.library.upsert({
      where: {
        userId_source_mangaId: {
          userId,
          source: LibrarySource.MANGADEX,
          mangaId: record.id,
        },
      },
      update: {},
      create: {
        userId,
        type: MediaType.MANGA,
        source: LibrarySource.MANGADEX,
        mangaId: record.id,
      },
    });

    existed ? updated++ : imported++;
  }

  return {
    total: rows.length,
    imported,
    updated,
    skipped,
  };
}