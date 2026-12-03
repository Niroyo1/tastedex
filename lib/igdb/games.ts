import { igdbFetch } from "./client";
import { countryCodeToIso } from "./countries";
import {
  IgdbExternalGame,
  IgdbGame,
} from "./types";

export async function findGameBySteamAppId(
  steamAppId: number
): Promise<IgdbGame | null> {
  const externalGames = await igdbFetch<IgdbExternalGame[]>(
    "external_games",
    `
      fields game, uid, category;
      where uid = "${steamAppId}";
      limit 1;
    `
  );

  if (externalGames.length === 0) {
    return null;
  }

  const igdbGameId = externalGames[0].game;

  const games = await igdbFetch<IgdbGame[]>(
    "games",
    `
      fields
        name,
        involved_companies.developer,
        involved_companies.publisher,
        involved_companies.company.name,
        involved_companies.company.country;
      where id = ${igdbGameId};
      limit 1;
    `
  );

  return games[0] ?? null;
}

export async function getGameCountry(
  steamAppId: number
): Promise<string | null> {
  const game = await findGameBySteamAppId(steamAppId);

  if (!game?.involved_companies) {
    return null;
  }

  const developer = game.involved_companies.find(
    (company) => company.developer
  );

  if (!developer?.company.country) {
    return null;
  }

  return countryCodeToIso(developer.company.country);
}