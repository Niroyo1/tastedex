import LibraryFilters from "@/components/library/library-filters";
import { MediaKind } from "@/types/library-item";
import LibraryGrid from "@/components/library/library-grid";
import { getLibraryItems } from "@/lib/actions/library";
import { LIBRARY_PAGE_SIZE } from "@/lib/constants";
import { isAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

interface Props {
  searchParams: Promise<{ type?: string; rated?: string }>;
}

export default async function Page({ searchParams }: Props) {

  const session = await auth();

  if (!session?.user) redirect("/login");

  const params = await searchParams;

  const library = await getLibraryItems({
    type: params.type as MediaKind | undefined,
    rated: params.rated as "RATED" | "UNRATED" | undefined,
    limit: LIBRARY_PAGE_SIZE,
  });

  const admin = await isAdmin();

  return (
    <div>
      <LibraryFilters />
      <LibraryGrid
        key={`${params.type ?? "ALL"}-${params.rated ?? "ALL"}`}
        library={library}
        isAdmin={admin}
      />
    </div>
  );
}