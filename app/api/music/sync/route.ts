import { NextResponse } from "next/server";
import { importMusicArtists } from "@/lib/music/importer";
import { getAdminUserId } from "@/lib/session";

export async function POST() {
  try {

    const userId = await getAdminUserId();
    
    if (!userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const result = await importMusicArtists(userId);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Music sync error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to sync music",
      },
      {
        status: 500,
      }
    );
  }
}