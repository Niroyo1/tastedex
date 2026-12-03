const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function getPosterUrl(
  path: string | null
) {
  if (!path) return null;

  return `${IMAGE_BASE_URL}/w500${path}`;
}

export function getBackdropUrl(
  path: string | null
) {
  if (!path) return null;

  return `${IMAGE_BASE_URL}/w1280${path}`;
}