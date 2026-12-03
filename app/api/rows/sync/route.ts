import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { ensureLibraryRows } from "@/lib/library-rows";

export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await ensureLibraryRows();

  return NextResponse.json({ ok: true });
}