import { prisma } from "@/lib/prisma";
import { findByImdbId } from "./find";
import { getBackdropUrl, getPosterUrl } from "./images";
import { getMovieDetails } from "./find";

type EnrichTarget = "MOVIE" | "SERIES";

export async function enrichMediaFromTmdb() {
  const movies = await prisma.movie.findMany({
    where: {
      imdbId: { not: null },
    },
    select: {
      id: true,
      imdbId: true,
    },
  });

  const series = await prisma.series.findMany({
    where: {
      imdbId: { not: null },
    },
    select: {
      id: true,
      imdbId: true,
    },
  });

  let updated = 0;
  let notFound = 0;
  let errors = 0;

  for (const movie of movies) {
    const result = await enrichOne(movie.id, movie.imdbId!, "MOVIE");

    if (result === "updated") updated++;
    else if (result === "not_found") notFound++;
    else errors++;
  }

  for (const show of series) {
    const result = await enrichOne(show.id, show.imdbId!, "SERIES");

    if (result === "updated") updated++;
    else if (result === "not_found") notFound++;
    else errors++;
  }

  return {
    total: movies.length + series.length,
    updated,
    notFound,
    errors,
  };
}

async function enrichOne(
  id: string,
  imdbId: string,
  type: EnrichTarget
): Promise<"updated" | "not_found" | "error"> {
  try {
    const result = await findByImdbId(imdbId);

    let posterPath: string | null = null;
    let backdropPath: string | null = null;
    let country: string | null = null;

    if (type === "MOVIE" && result.movie_results.length > 0) {
      const movie = result.movie_results[0];

      posterPath = movie.poster_path;
      backdropPath = movie.backdrop_path;

      const details = await getMovieDetails(movie.id);

      country =
        details.production_countries[0]?.iso_3166_1 ?? null;
    }

    if (type === "SERIES" && result.tv_results.length > 0) {
      const show = result.tv_results[0];

      posterPath = show.poster_path;
      backdropPath = show.backdrop_path;

      country =
        show.origin_country?.[0] ?? null;
    }

    const data = {
      cover: getPosterUrl(posterPath),
      hero: getBackdropUrl(backdropPath),
      //country,
    };

    if (type === "MOVIE") {
      await prisma.movie.update({
        where: { id },
        data,
      });
    } else {
      await prisma.series.update({
        where: { id },
        data,
      });
    }

    return "updated";
  } catch (error) {
    console.error(`TMDB error for ${imdbId}:`, error);

    return "error";
  }
}