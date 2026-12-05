import "server-only";
import { prisma } from "@/lib/prisma";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
const BATCH_SIZE = 5;

interface TmdbResult {
  poster_path: string | null;
  backdrop_path: string | null;
}

interface TmdbFindResponse {
  movie_results: TmdbResult[];
  tv_results: TmdbResult[];
}

type Kind = "MOVIE" | "SERIES";

interface Target {
  id: string;
  imdbId: string;
  kind: Kind;
}

async function tmdbFetch<T>(endpoint: string, attempt = 0): Promise<T> {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) {
    throw new Error("TMDB_ACCESS_TOKEN is not configured");
  }

  const response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
    cache: "no-store",
  });

  if (response.status === 429 && attempt < 3) {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return tmdbFetch<T>(endpoint, attempt + 1);
  }

  if (!response.ok) {
    throw new Error(
      `TMDB request failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

function imageUrl(size: string, path: string) {
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

async function enrichOne({
  id,
  imdbId,
  kind,
}: Target): Promise<"updated" | "not_found" | "error"> {
  try {
    const result = await tmdbFetch<TmdbFindResponse>(
      `/find/${imdbId}?external_source=imdb_id&language=en-US`
    );

    const match = (
      kind === "MOVIE" ? result.movie_results : result.tv_results
    )[0];

    if (!match || (!match.poster_path && !match.backdrop_path)) {
      return "not_found";
    }

    const data = {
      ...(match.poster_path
        ? { cover: imageUrl("w500", match.poster_path) }
        : {}),
      ...(match.backdrop_path
        ? { hero: imageUrl("w1280", match.backdrop_path) }
        : {}),
    };

    if (kind === "MOVIE") {
      await prisma.movie.update({ where: { id }, data });
    } else {
      await prisma.series.update({ where: { id }, data });
    }

    return "updated";
  } catch (error) {
    console.error(`TMDB error for ${imdbId}:`, error);

    return "error";
  }
}

export async function enrichMediaFromTmdb() {
  const missing = {
    imdbId: { not: null },
    OR: [{ cover: null }, { hero: null }],
  };

  const [movies, series] = await Promise.all([
    prisma.movie.findMany({
      where: missing,
      select: { id: true, imdbId: true },
    }),
    prisma.series.findMany({
      where: missing,
      select: { id: true, imdbId: true },
    }),
  ]);

  const targets: Target[] = [
    ...movies.map((movie) => ({
      id: movie.id,
      imdbId: movie.imdbId!,
      kind: "MOVIE" as const,
    })),
    ...series.map((show) => ({
      id: show.id,
      imdbId: show.imdbId!,
      kind: "SERIES" as const,
    })),
  ];

  let updated = 0;
  let notFound = 0;
  let errors = 0;

  for (let i = 0; i < targets.length; i += BATCH_SIZE) {
    const results = await Promise.all(
      targets.slice(i, i + BATCH_SIZE).map(enrichOne)
    );

    for (const result of results) {
      if (result === "updated") updated++;
      else if (result === "not_found") notFound++;
      else errors++;
    }
  }

  return {
    total: targets.length,
    updated,
    notFound,
    errors,
  };
}