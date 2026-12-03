import { spotifyFetch } from "./client";
import { SpotifyArtist } from "./types";

export async function getArtist(
  artistId: string
): Promise<SpotifyArtist> {
  return spotifyFetch<SpotifyArtist>(`/artists/${artistId}`);
}