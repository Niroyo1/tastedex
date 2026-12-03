export interface SpotifyImage {
  url: string;
  height: number | null;
  width: number | null;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  images: SpotifyImage[];
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyAlbum {
  id: string;
  name: string;

  album_type: string;

  release_date: string;
  release_date_precision: string;

  total_tracks: number;

  images: SpotifyImage[];

  external_urls: {
    spotify: string;
  };

  artists: SpotifyArtist[];
}

export interface SpotifyAlbumPage {
  items: SpotifyAlbum[];
  limit: number;
  offset: number;
  total: number;
  next: string | null;
}