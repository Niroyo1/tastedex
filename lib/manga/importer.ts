import { prisma } from "@/lib/prisma";
import { parseMangaCsv } from "./parser";
import { extractMangaDexId, getMangaById } from "@/lib/mangadex/lookup";
import { LibrarySource, MediaType } from "@prisma/client";

export async function importManga(userId: string) {
  const rows = parseMangaCsv();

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

    const existing = await prisma.manga.findUnique({
      where: { mangadexId },
      include: {
        library: {
          where: { userId, source: LibrarySource.MANGADEX },
        },
      },
    });

    const data = {
      title: manga.title || row.name,
      author: manga.author,
      cover: manga.cover,
      publicationStatus: manga.publicationStatus,
      volumes: manga.volumes,
      chapters: manga.chapters,
      country: row.country || null,
    };

    if (existing) {
      await prisma.manga.update({
        where: { id: existing.id },
        data,
      });

      if (existing.library.length === 0) {
        await prisma.library.create({
          data: {
            userId,
            type: MediaType.MANGA,
            source: LibrarySource.MANGADEX,
            mangaId: existing.id,

            // Nunca tocamos las preferencias del usuario.
            score: null,
            favorite: false,
            status: "BACKLOG",
            notes: null,
            ignored: false,
          },
        });
      }

      updated++;
      continue;
    }

    await prisma.manga.create({
      data: {
        ...data,
        mangadexId,

        library: {
          create: {
            userId,
            type: MediaType.MANGA,
            source: LibrarySource.MANGADEX,
            score: null,
            favorite: false,
            status: "BACKLOG",
            notes: null,
            ignored: false,
          },
        },
      },
    });

    imported++;
  }

  return {
    total: rows.length,
    imported,
    updated,
    skipped,
  };
}