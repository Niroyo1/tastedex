import { NextResponse } from "next/server";
import { getAdminUserId } from "@/lib/session";
import { importBooks } from "@/lib/sync/books";
import { importImdbMedia } from "@/lib/sync/imdb";
import { importManga } from "@/lib/sync/manga";
import { importMusicArtists } from "@/lib/sync/music";
import { importSteamGames } from "@/lib/sync/steam";
import { enrichMediaFromTmdb } from "@/lib/sync/tmdb";

const handlers: Record<string, () => Promise<unknown>> = {
  steam: importSteamGames,
  books: importBooks,
  manga: importManga,
  music: importMusicArtists,
  imdb: importImdbMedia,
  tmdb: enrichMediaFromTmdb,
};

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ kind: string }> }
) {
  const { kind } = await params;

  try {
    if (!(await getAdminUserId())) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!Object.hasOwn(handlers, kind)) {
      return NextResponse.json({ error: "Unknown sync" }, { status: 404 });
    }

    return NextResponse.json(await handlers[kind]());
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: `Failed to sync ${kind}` },
      { status: 500 }
    );
  }
}