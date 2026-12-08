"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { LibraryItem, MediaKind } from "@/types/library-item";
import { LIBRARY_PAGE_SIZE } from "@/lib/constants";
import { getLibraryItems } from "@/lib/actions/library";
import LibraryCard from "./library-card";

interface Props {
  library: LibraryItem[];
  isAdmin: boolean;
}

export default function LibraryGrid({ library, isAdmin }: Props) {
  const [items, setItems] = useState(library);
  const [hasMore, setHasMore] = useState(
    library.length === LIBRARY_PAGE_SIZE
  );
  const [loading, setLoading] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const params = useSearchParams();

  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          loadMore();
        }
      },
      { rootMargin: "600px" }
    );

    observer.observe(sentinelRef.current);

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loading, items.length]);

  async function loadMore() {
    setLoading(true);

    try {
      const type = (params.get("type") as MediaKind | null) ?? undefined;
      const rated =
        (params.get("rated") as "RATED" | "UNRATED" | null) ?? undefined;

      const nextItems = await getLibraryItems({
        type,
        rated,
        offset: items.length,
        limit: LIBRARY_PAGE_SIZE + 1,
      });

      setHasMore(nextItems.length > LIBRARY_PAGE_SIZE);
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));

        return [
          ...prev,
          ...nextItems
            .slice(0, LIBRARY_PAGE_SIZE)
            .filter((item) => !seen.has(item.id)),
        ];
      });
    } finally {
      setLoading(false);
    }
  }

  function handleIgnored(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  if (!items.length) {
    return (
      <div className="rounded-app border border-border bg-surface p-12 text-center text-foreground-secondary">
        No media found.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] sm:gap-4">
        {items.map((item, index) => (
          <LibraryCard
            key={item.id}
            item={item}
            index={index}
            isAdmin={isAdmin}
            onIgnored={handleIgnored}
          />
        ))}
      </div>

      {hasMore && (
        <div
          ref={sentinelRef}
          className="flex justify-center py-8 text-sm text-foreground-secondary"
        >
          {loading ? "Loading more..." : ""}
        </div>
      )}
    </>
  );
}