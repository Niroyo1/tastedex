export type MediaKind =
  | "GAME"
  | "MOVIE"
  | "SERIES"
  | "BOOK"
  | "MUSIC"
  | "MANGA";

export interface LibraryItem {
  id: string;
  score: number | null;
  avgScore: number | null;
  ratingCount: number;

  media: {
    id: string;
    title: string;
    country: string | null;
    type: MediaKind;
    cover: string | null;
    secondaryInfo: string | null;
  };
}

export type LibrarySourceKind =
  | "STEAM"
  | "MANUAL"
  | "IMDB"
  | "SPOTIFY"
  | "OPEN_LIBRARY"
  | "MANGADEX";

export type LibraryStatusKind =
  | "BACKLOG"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DROPPED";

interface LibraryDetailBase {
  id: string;
  source: LibrarySourceKind;
  score: number | null;
  favorite: boolean;
  status: LibraryStatusKind;
  notes: string | null;
  updatedAt: Date;
  avgScore: number | null;
  ratingCount: number;
  customCover: string | null;
  canEditPoster: boolean;
}

interface MediaFieldsBase {
  id: string;
  title: string;
  cover: string | null;
  hero: string | null;
  country: string | null;
  createdAt: Date;
}

export interface GameDetail extends LibraryDetailBase {
  type: "GAME";
  media: MediaFieldsBase & {
    steamAppId: number | null;
    hoursPlayed: number | null;
  };
}

export interface MovieDetail extends LibraryDetailBase {
  type: "MOVIE";
  media: MediaFieldsBase & {
    imdbId: string | null;
    imdbRating: number | null;
    imdbUrl: string | null;
    releaseDate: string | null;
    runtime: number | null;
  };
}

export interface SeriesDetail extends LibraryDetailBase {
  type: "SERIES";
  media: MediaFieldsBase & {
    imdbId: string | null;
    imdbRating: number | null;
    imdbUrl: string | null;
    releaseDate: string | null;
    seasons: number | null;
  };
}

export interface BookDetail extends LibraryDetailBase {
  type: "BOOK";
  media: MediaFieldsBase & {
    author: string | null;
    pageCount: number | null;
    openLibraryId: string | null;
    publishedDate: string | null;
    publisher: string | null;
  };
}

export interface MusicDetail extends LibraryDetailBase {
  type: "MUSIC";
  media: MediaFieldsBase & {
    spotifyId: string;
    spotifyUrl: string;
  };
}

export interface MangaDetail extends LibraryDetailBase {
  type: "MANGA";
  media: MediaFieldsBase & {
    author: string | null;
    publicationStatus: string | null;
    volumes: number | null;
    chapters: number | null;
    mangadexId: string | null;
  };
}

export type LibraryItemDetail =
  | GameDetail
  | MovieDetail
  | SeriesDetail
  | BookDetail
  | MusicDetail
  | MangaDetail;