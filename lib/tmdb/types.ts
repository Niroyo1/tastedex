export interface TmdbFindResponse {
  movie_results: TmdbMovie[];
  tv_results: TmdbTv[];
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface TmdbMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  production_countries: ProductionCountry[] | null;
}

export interface TmdbTv {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  origin_country: string | null;
}

export interface TmdbMovieDetails {
  id: number;
  production_countries: {
    iso_3166_1: string;
    name: string;
  }[];
}