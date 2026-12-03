import { tmdbFetch } from "./client";
import {
  TmdbFindResponse,
  TmdbMovieDetails,
} from "./types";

export async function findByImdbId(imdbId: string) {
  return tmdbFetch<TmdbFindResponse>(
    `/find/${imdbId}?external_source=imdb_id&language=en-US`
  );
}

export async function getMovieDetails(movieId: number) {
  return tmdbFetch<TmdbMovieDetails>(
    `/movie/${movieId}?language=en-US`
  );
}