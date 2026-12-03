import { NextResponse } from "next/server";
import { enrichMediaFromTmdb } from "@/lib/tmdb/enricher";

export async function POST() {
  try {
    const result = await enrichMediaFromTmdb();

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to sync TMDB data",
      },
      {
        status: 500,
      }
    );
  }
}