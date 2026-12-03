import { NextResponse } from "next/server";
import { importBooks } from "@/lib/books/importer";
import { getAdminUserId } from "@/lib/session";

export async function POST() {
  try {

    const userId = await getAdminUserId();

    if (!userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const result = await importBooks(userId);

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to import books",
      },
      {
        status: 500,
      }
    );
  }
}