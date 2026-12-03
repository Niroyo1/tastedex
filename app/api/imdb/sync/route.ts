import { NextResponse } from "next/server";
import { importImdbMedia } from "@/lib/imdb/importer";
import { getAdminUserId } from "@/lib/session";

export async function POST() {
  try {

    const userId = await getAdminUserId();

    if (!userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const result = await importImdbMedia(userId);

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to import IMDb data",
      },
      {
        status: 500,
      }
    );
  }
}