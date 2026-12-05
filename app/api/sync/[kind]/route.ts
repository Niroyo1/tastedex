import { NextResponse } from "next/server";
import { ensureLibraryRows } from "@/lib/library-rows";
import { getAdminUserId } from "@/lib/session";
import { importBooks } from "@/lib/sync/books";
import { importImdbMedia } from "@/lib/sync/imdb";
import { importManga } from "@/lib/sync/manga";
import { importMusicArtists } from "@/lib/sync/music";
import { importSteamGames } from "@/lib/sync/steam";
import { enrichMediaFromTmdb } from "@/lib/sync/tmdb";

const handlers: Record<string, (userId: string) => Promise<unknown>> = {
  steam: importSteamGames,
  books: importBooks,
  manga: importManga,
  music: importMusicArtists,
  imdb: importImdbMedia,
  tmdb: enrichMediaFromTmdb,
  rows: async () => {
    await ensureLibraryRows();

    return { ok: true };
  },
};

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ kind: string }> }
) {
  const { kind } = await params;

  try {
    const userId = await getAdminUserId();

    if (!userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!Object.hasOwn(handlers, kind)) {
      return NextResponse.json({ error: "Unknown sync" }, { status: 404 });
    }

    return NextResponse.json(await handlers[kind](userId));
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: `Failed to sync ${kind}` },
      { status: 500 }
    );
  }
}