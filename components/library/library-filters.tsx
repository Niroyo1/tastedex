"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function LibraryFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function setFilter(key: string, value: string) {
    const search = new URLSearchParams(params);

    if (value === "ALL")
      search.delete(key);
    else
      search.set(key, value);

    router.replace(`${pathname}?${search.toString()}`);
  }

  return (
    <div className="mb-8 flex flex-wrap gap-4">

      <select
        value={params.get("type") ?? "ALL"}
        onChange={(e) => setFilter("type", e.target.value)}
        className="rounded-app border border-border bg-surface px-3 py-2"
      >
        <option value="ALL">Todos</option>
        <option value="GAME">Juegos</option>
        <option value="MOVIE">Películas</option>
        <option value="BOOK">Libros</option>
        <option value="SERIES">Series</option>
        <option value="MUSIC">Música</option>
        <option value="MANGA">Manga</option>
      </select>

      <select
        value={params.get("rated") ?? "ALL"}
        onChange={(e) => setFilter("rated", e.target.value)}
        className="rounded-app border border-border bg-surface px-3 py-2"
      >
        <option value="ALL">Todos</option>
        <option value="RATED">Calificados</option>
        <option value="UNRATED">Sin calificar</option>
      </select>

    </div>
  );
}