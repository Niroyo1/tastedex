import "server-only";
import { LibrarySource, MediaType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const STEAM_URL = "https://api.steampowered.com";
const IGDB_URL = "https://api.igdb.com/v4";
const TWITCH_TOKEN_URL = "https://id.twitch.tv/oauth2/token";

interface SteamOwnedGame {
  appid: number;
  name: string;
  playtime_forever: number;
}

interface IgdbExternalGame {
  game: number;
}

interface IgdbGame {
  involved_companies?: {
    developer: boolean;
    company: { country?: number };
  }[];
}

const COUNTRY_CODES: Record<number, string> = {
  8: "AL",
  32: "AR",
  36: "AU",
  40: "AT",
  56: "BE",
  76: "BR",
  124: "CA",
  152: "CL",
  156: "CN",
  170: "CO",
  191: "HR",
  208: "DK",
  233: "EE",
  246: "FI",
  250: "FR",
  276: "DE",
  300: "GR",
  348: "HU",
  352: "IS",
  356: "IN",
  372: "IE",
  376: "IL",
  380: "IT",
  392: "JP",
  398: "KZ",
  410: "KR",
  417: "KG",
  428: "LV",
  440: "LT",
  442: "LU",
  458: "MY",
  484: "MX",
  528: "NL",
  554: "NZ",
  578: "NO",
  604: "PE",
  616: "PL",
  620: "PT",
  643: "RU",
  702: "SG",
  703: "SK",
  705: "SI",
  724: "ES",
  752: "SE",
  756: "CH",
  764: "TH",
  792: "TR",
  804: "UA",
  826: "GB",
  840: "US",
  858: "UY",
  862: "VE",
  704: "VN",
  710: "ZA",
};

async function getOwnedGames(): Promise<SteamOwnedGame[]> {
  const key = process.env.STEAM_API_KEY;
  const steamId = process.env.STEAM_USER_ID;

  if (!key || !steamId) {
    throw new Error("STEAM_API_KEY and STEAM_USER_ID are required");
  }

  const params = new URLSearchParams({
    key,
    steamid: steamId,
    include_appinfo: "true",
    include_played_free_games: "true",
    include_free_sub: "true",
    skip_unvetted_apps: "false",
    format: "json",
  });

  const response = await fetch(
    `${STEAM_URL}/IPlayerService/GetOwnedGames/v1/?${params}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Steam API Error");
  }

  const json = await response.json();

  return json.response.games ?? [];
}

let igdbToken: string | null = null;
let igdbTokenExpiresAt = 0;

async function getIgdbToken(): Promise<string> {
  if (igdbToken && Date.now() < igdbTokenExpiresAt) {
    return igdbToken;
  }

  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET are required");
  }

  const response = await fetch(TWITCH_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "client_credentials",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const error = await response.text();

    throw new Error(`Twitch OAuth error: ${response.status} ${error}`);
  }

  const data = await response.json();

  igdbToken = data.access_token;

  // Dejamos un margen antes de la expiración.
  igdbTokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

  return data.access_token;
}

async function igdbFetch<T>(
  endpoint: string,
  query: string,
  attempt = 0
): Promise<T> {
  const token = await getIgdbToken();

  const response = await fetch(`${IGDB_URL}/${endpoint}`, {
    method: "POST",
    headers: {
      "Client-ID": process.env.TWITCH_CLIENT_ID!,
      Authorization: `Bearer ${token}`,
      "Content-Type": "text/plain",
    },
    body: query,
    cache: "no-store",
  });

  if (response.status === 429 && attempt < 3) {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return igdbFetch<T>(endpoint, query, attempt + 1);
  }

  if (!response.ok) {
    const error = await response.text();

    throw new Error(`IGDB error: ${response.status} ${error}`);
  }

  return response.json();
}

async function getGameCountry(steamAppId: number): Promise<string | null> {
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

  const games = await igdbFetch<IgdbGame[]>(
    "games",
    `
      fields
        name,
        involved_companies.developer,
        involved_companies.publisher,
        involved_companies.company.name,
        involved_companies.company.country;
      where id = ${externalGames[0].game};
      limit 1;
    `
  );

  const developer = games[0]?.involved_companies?.find(
    (company) => company.developer
  );

  const code = developer?.company.country;

  return code ? (COUNTRY_CODES[code] ?? null) : null;
}

export async function importSteamGames(userId: string) {
  const games = await getOwnedGames();

  let imported = 0;
  let updated = 0;

  for (const game of games) {
    const existing = await prisma.game.findUnique({
      where: { steamAppId: game.appid },
      select: { id: true, country: true },
    });

    let country = existing?.country ?? null;

    if (!country) {
      try {
        country = await getGameCountry(game.appid);
      } catch (error) {
        console.error(`IGDB error for Steam App ${game.appid}:`, error);
      }
    }

    const hoursPlayed = Math.round(game.playtime_forever / 60);

    const record = await prisma.game.upsert({
      where: { steamAppId: game.appid },
      update: {
        title: game.name,
        hoursPlayed,
        ...(country && !existing?.country ? { country } : {}),
      },
      create: {
        steamAppId: game.appid,
        title: game.name,
        hoursPlayed,
        country,
        cover: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_600x900.jpg`,
        hero: `https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_hero.jpg`,
      },
      select: { id: true },
    });

    await prisma.library.upsert({
      where: {
        userId_source_gameId: {
          userId,
          source: LibrarySource.STEAM,
          gameId: record.id,
        },
      },
      update: {},
      create: {
        userId,
        type: MediaType.GAME,
        source: LibrarySource.STEAM,
        gameId: record.id,
      },
    });

    existing ? updated++ : imported++;
  }

  return {
    total: games.length,
    imported,
    updated,
  };
}