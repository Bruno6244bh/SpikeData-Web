import { getApiAssetUrl } from "@/api/types";

// CDN Fallback map by agent name / code
export const CDN_AGENT_PORTRAITS: Record<string, string> = {
  jett: "https://media.valorant-api.com/agents/20a1d874-4b05-4a8d-69ce-9074036f344d/fullportrait.png",
  raze: "https://media.valorant-api.com/agents/f929e77f-4497-466a-8223-219177c19b99/fullportrait.png",
  reyna: "https://media.valorant-api.com/agents/a3bfb853-43b2-7238-a4f1-ad90e9e46efc/fullportrait.png",
  phoenix: "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/fullportrait.png",
  yoru: "https://media.valorant-api.com/agents/7f949027-4232-b5ee-7ce8-12996e147ddc/fullportrait.png",
  neon: "https://media.valorant-api.com/agents/bb2a4828-46eb-8cd0-6727-8ac577451226/fullportrait.png",
  iso: "https://media.valorant-api.com/agents/0e38b542-4189-7b44-6b9f-f686f07f5441/fullportrait.png",
  waylay: "https://media.valorant-api.com/agents/0e38b542-4189-7b44-6b9f-f686f07f5441/fullportrait.png",
  sova: "https://media.valorant-api.com/agents/320b2a48-4d9b-a7d2-2840-77a80b1c0a00/fullportrait.png",
  breach: "https://media.valorant-api.com/agents/5f82f770-41da-4705-a30e-a6847d03455b/fullportrait.png",
  skye: "https://media.valorant-api.com/agents/6f2a04ca-43e0-be17-7f36-b0908d7cfc4d/fullportrait.png",
  kayo: "https://media.valorant-api.com/agents/60154196-4809-d73c-3b77-3390700c043e/fullportrait.png",
  kay_o: "https://media.valorant-api.com/agents/60154196-4809-d73c-3b77-3390700c043e/fullportrait.png",
  fade: "https://media.valorant-api.com/agents/56401a09-4cf5-331a-7704-adc312d132e6/fullportrait.png",
  gekko: "https://media.valorant-api.com/agents/e2f594e9-4171-0684-a441-94921600868f/fullportrait.png",
  tejo: "https://media.valorant-api.com/agents/e2f594e9-4171-0684-a441-94921600868f/fullportrait.png",
  omen: "https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/fullportrait.png",
  brimstone: "https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57569b1f/fullportrait.png",
  viper: "https://media.valorant-api.com/agents/70773516-4972-571c-e840-008d2b77db01/fullportrait.png",
  astra: "https://media.valorant-api.com/agents/41fb69c1-4370-76ac-033b-c692f9f8b666/fullportrait.png",
  harbor: "https://media.valorant-api.com/agents/22a516e0-432b-a17d-fcb8-4f8414035ac9/fullportrait.png",
  clove: "https://media.valorant-api.com/agents/1dbf2edd-4729-2984-3615-b197789d1cd6/fullportrait.png",
  sage: "https://media.valorant-api.com/agents/46851105-4700-437f-4b4d-779281f55f24/fullportrait.png",
  cypher: "https://media.valorant-api.com/agents/11794413-440f-ff40-5b68-9d01b0665ca8/fullportrait.png",
  killjoy: "https://media.valorant-api.com/agents/1e58d927-48f8-ab5d-d64f-61beb3e24740/fullportrait.png",
  chamber: "https://media.valorant-api.com/agents/2b2a42b0-4a27-0466-9a7a-8b8b60389332/fullportrait.png",
  deadlock: "https://media.valorant-api.com/agents/cc8b02ea-440e-7bcb-7d36-85856320013d/fullportrait.png",
  vyse: "https://media.valorant-api.com/agents/b0849610-410a-3642-45e0-b684a0d9b4b0/fullportrait.png",
  veto: "https://media.valorant-api.com/agents/b0849610-410a-3642-45e0-b684a0d9b4b0/fullportrait.png",
  miks: "https://media.valorant-api.com/agents/7c8a4701-4de6-9355-b254-e09bc2a34b72/fullportrait.png",
  hush: "https://media.valorant-api.com/agents/ddd5a15c-4fbe-42fa-3789-11a55ca5ee04/fullportrait.png",
};

export const CDN_AGENT_ICONS: Record<string, string> = {
  jett: "https://media.valorant-api.com/agents/20a1d874-4b05-4a8d-69ce-9074036f344d/displayicon.png",
  raze: "https://media.valorant-api.com/agents/f929e77f-4497-466a-8223-219177c19b99/displayicon.png",
  reyna: "https://media.valorant-api.com/agents/a3bfb853-43b2-7238-a4f1-ad90e9e46efc/displayicon.png",
  phoenix: "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/displayicon.png",
  yoru: "https://media.valorant-api.com/agents/7f949027-4232-b5ee-7ce8-12996e147ddc/displayicon.png",
  neon: "https://media.valorant-api.com/agents/bb2a4828-46eb-8cd0-6727-8ac577451226/displayicon.png",
  iso: "https://media.valorant-api.com/agents/0e38b542-4189-7b44-6b9f-f686f07f5441/displayicon.png",
  waylay: "https://media.valorant-api.com/agents/0e38b542-4189-7b44-6b9f-f686f07f5441/displayicon.png",
  sova: "https://media.valorant-api.com/agents/320b2a48-4d9b-a7d2-2840-77a80b1c0a00/displayicon.png",
  breach: "https://media.valorant-api.com/agents/5f82f770-41da-4705-a30e-a6847d03455b/displayicon.png",
  skye: "https://media.valorant-api.com/agents/6f2a04ca-43e0-be17-7f36-b0908d7cfc4d/displayicon.png",
  kayo: "https://media.valorant-api.com/agents/60154196-4809-d73c-3b77-3390700c043e/displayicon.png",
  kay_o: "https://media.valorant-api.com/agents/60154196-4809-d73c-3b77-3390700c043e/displayicon.png",
  fade: "https://media.valorant-api.com/agents/56401a09-4cf5-331a-7704-adc312d132e6/displayicon.png",
  gekko: "https://media.valorant-api.com/agents/e2f594e9-4171-0684-a441-94921600868f/displayicon.png",
  tejo: "https://media.valorant-api.com/agents/e2f594e9-4171-0684-a441-94921600868f/displayicon.png",
  omen: "https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/displayicon.png",
  brimstone: "https://media.valorant-api.com/agents/9f0d8ba9-4140-b941-57d3-a7ad57569b1f/displayicon.png",
  viper: "https://media.valorant-api.com/agents/70773516-4972-571c-e840-008d2b77db01/displayicon.png",
  astra: "https://media.valorant-api.com/agents/41fb69c1-4370-76ac-033b-c692f9f8b666/displayicon.png",
  harbor: "https://media.valorant-api.com/agents/22a516e0-432b-a17d-fcb8-4f8414035ac9/displayicon.png",
  clove: "https://media.valorant-api.com/agents/1dbf2edd-4729-2984-3615-b197789d1cd6/displayicon.png",
  sage: "https://media.valorant-api.com/agents/46851105-4700-437f-4b4d-779281f55f24/displayicon.png",
  cypher: "https://media.valorant-api.com/agents/11794413-440f-ff40-5b68-9d01b0665ca8/displayicon.png",
  killjoy: "https://media.valorant-api.com/agents/1e58d927-48f8-ab5d-d64f-61beb3e24740/displayicon.png",
  chamber: "https://media.valorant-api.com/agents/2b2a42b0-4a27-0466-9a7a-8b8b60389332/displayicon.png",
  deadlock: "https://media.valorant-api.com/agents/cc8b02ea-440e-7bcb-7d36-85856320013d/displayicon.png",
  vyse: "https://media.valorant-api.com/agents/b0849610-410a-3642-45e0-b684a0d9b4b0/displayicon.png",
  veto: "https://media.valorant-api.com/agents/b0849610-410a-3642-45e0-b684a0d9b4b0/displayicon.png",
  miks: "https://media.valorant-api.com/agents/7c8a4701-4de6-9355-b254-e09bc2a34b72/displayicon.png",
  hush: "https://media.valorant-api.com/agents/ddd5a15c-4fbe-42fa-3789-11a55ca5ee04/displayicon.png",
};

export const CDN_MAP_SPLASHES: Record<string, string> = {
  ascent: "https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png",
  bind: "https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png",
  haven: "https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png",
  split: "https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/splash.png",
  icebox: "https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/splash.png",
  lotus: "https://media.valorant-api.com/maps/2fe4ed3a-450a-948b-6d6b-e89a78e680a9/splash.png",
  sunset: "https://media.valorant-api.com/maps/92584fbe-486a-b1b2-9faa-39b0f486b498/splash.png",
  breeze: "https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-a969-74b4046ebd53/splash.png",
  pearl: "https://media.valorant-api.com/maps/fd267378-4d1d-484f-ff52-77821ed10dc2/splash.png",
  fracture: "https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/splash.png",
  abyss: "https://media.valorant-api.com/maps/224b0a95-48b9-f703-1bd8-67aca101a61f/splash.png",
};

export function extractCleanKey(input: string | null | undefined): string {
  if (!input) return "";
  let text = input.trim();
  // Se for caminho de arquivo (ex: "media/agents/kay_o.png" ou "/media/agents/kay_o.png")
  if (
    text.includes("media/") ||
    text.endsWith(".png") ||
    text.endsWith(".jpg") ||
    text.endsWith(".webp") ||
    text.endsWith(".svg")
  ) {
    const parts = text.split("/");
    text = parts[parts.length - 1];
  } else {
    // Normaliza nomes com barra como "KAY/O" para "kay_o"
    text = text.replace(/\//g, "_");
  }
  const nameWithoutExt = text.split(".")[0];
  const cleaned = nameWithoutExt.toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (cleaned === "kayo" || cleaned === "kay_o") {
    return "kay_o";
  }
  return cleaned;
}

/**
 * Retorna a URL do ícone do agente a partir do nosso bucket do Supabase
 * consumido via endpoint da nossa API através do Proxy / Rewrite (/media/agents/{slug}.png).
 */
export function getAgentIconUrl(nameOrPath: string | null | undefined): string {
  if (!nameOrPath) return getApiAssetUrl("media/agents/omen.png");
  if (nameOrPath.startsWith("http://") || nameOrPath.startsWith("https://")) {
    return nameOrPath;
  }
  const key = extractCleanKey(nameOrPath);
  return getApiAssetUrl(`media/agents/${key || "omen"}.png`);
}

/**
 * Retorna a URL da imagem de retrato (portrait) do agente a partir do nosso bucket do Supabase
 * consumido via endpoint da nossa API através do Proxy / Rewrite (/media/agents/{slug}.png).
 */
export function getAgentPortraitUrl(nameOrPath: string | null | undefined): string {
  if (!nameOrPath) return getApiAssetUrl("media/agents/omen.png");
  if (nameOrPath.startsWith("http://") || nameOrPath.startsWith("https://")) {
    return nameOrPath;
  }
  const key = extractCleanKey(nameOrPath);
  return getApiAssetUrl(`media/agents/${key || "omen"}.png`);
}

/**
 * Retorna o ícone de fallback da CDN pública externa caso a API / bucket esteja temporariamente indisponível.
 */
export function getAgentCdnFallbackIcon(name: string): string {
  const key = extractCleanKey(name);
  return CDN_AGENT_ICONS[key] || CDN_AGENT_ICONS.omen;
}

/**
 * Retorna a imagem de retrato de fallback da CDN pública externa caso a API / bucket esteja temporariamente indisponível.
 */
export function getAgentCdnFallbackPortrait(name: string): string {
  const key = extractCleanKey(name);
  return CDN_AGENT_PORTRAITS[key] || CDN_AGENT_PORTRAITS.omen;
}

/**
 * Retorna a imagem do mapa via endpoint da nossa API / bucket do Supabase (/media/maps/{slug}.png).
 */
export function getMapImageUrl(nameOrPathOrCode: string | null | undefined): string {
  if (!nameOrPathOrCode) return CDN_MAP_SPLASHES.split;
  if (nameOrPathOrCode.startsWith("http://") || nameOrPathOrCode.startsWith("https://")) {
    return nameOrPathOrCode;
  }
  const key = extractCleanKey(nameOrPathOrCode);
  if (CDN_MAP_SPLASHES[key]) {
    return CDN_MAP_SPLASHES[key];
  }
  return getApiAssetUrl(`media/maps/${key || "split"}.png`);
}

/**
 * Retorna o splash do mapa de fallback da CDN pública externa caso a API / bucket esteja indisponível.
 */
export function getMapCdnFallbackSplash(nameOrCode: string): string {
  const key = extractCleanKey(nameOrCode);
  return CDN_MAP_SPLASHES[key] || CDN_MAP_SPLASHES.split;
}

/**
 * Retorna a URL do logo do time (priorizando URL externa ou path do bucket).
 */
export function getTeamLogoUrl(logoUrlOrPath: string | null | undefined): string {
  if (!logoUrlOrPath) return "";
  if (logoUrlOrPath.startsWith("http://") || logoUrlOrPath.startsWith("https://")) {
    return logoUrlOrPath;
  }
  return getApiAssetUrl(logoUrlOrPath);
}

// Single local silhouette used when a player has photo_url = null ("sem foto")
export const DEFAULT_PLAYER_SILHOUETTE = "/player-silhouette.png";

/**
 * Resolve a player photo URL. When photoUrlOrPath is null/empty or points to
 * VLR's generic silhouette, returns our single local silhouette asset.
 */
export function getPlayerPhotoUrl(photoUrlOrPath: string | null | undefined): string {
  if (!photoUrlOrPath) return DEFAULT_PLAYER_SILHOUETTE;
  const lower = photoUrlOrPath.toLowerCase();
  if (lower.includes("sil.png") || lower.includes("/img/base/ph/") || lower.includes("_default_silhouette")) {
    return DEFAULT_PLAYER_SILHOUETTE;
  }
  if (photoUrlOrPath.startsWith("http://") || photoUrlOrPath.startsWith("https://")) {
    return photoUrlOrPath;
  }
  if (photoUrlOrPath.startsWith("/img/")) {
    return `https://www.vlr.gg${photoUrlOrPath}`;
  }
  return getApiAssetUrl(photoUrlOrPath);
}

const COUNTRY_NAME_TO_CODE: Record<string, string> = {
  // Americas
  "brazil": "br",
  "brasil": "br",
  "united states": "us",
  "usa": "us",
  "canada": "ca",
  "argentina": "ar",
  "chile": "cl",
  "colombia": "co",
  "peru": "pe",
  "mexico": "mx",
  "uruguay": "uy",
  "paraguay": "py",
  "bolivia": "bo",
  "ecuador": "ec",
  "venezuela": "ve",
  "costa rica": "cr",
  "dominican republic": "do",
  "puerto rico": "pr",
  "guatemala": "gt",
  "panama": "pa",
  "honduras": "hn",
  "nicaragua": "ni",
  "el salvador": "sv",
  "cuba": "cu",
  "trinidad and tobago": "tt",
  // EMEA
  "united kingdom": "gb",
  "uk": "gb",
  "england": "gb-eng",
  "scotland": "gb-sct",
  "wales": "gb-wls",
  "france": "fr",
  "spain": "es",
  "portugal": "pt",
  "germany": "de",
  "sweden": "se",
  "finland": "fi",
  "denmark": "dk",
  "norway": "no",
  "netherlands": "nl",
  "belgium": "be",
  "italy": "it",
  "ireland": "ie",
  "iceland": "is",
  "poland": "pl",
  "russia": "ru",
  "ukraine": "ua",
  "belarus": "by",
  "turkey": "tr",
  "türkiye": "tr",
  "turkiye": "tr",
  "estonia": "ee",
  "latvia": "lv",
  "lithuania": "lt",
  "czech republic": "cz",
  "czechia": "cz",
  "slovakia": "sk",
  "slovenia": "si",
  "hungary": "hu",
  "romania": "ro",
  "bulgaria": "bg",
  "greece": "gr",
  "croatia": "hr",
  "serbia": "rs",
  "bosnia and herzegovina": "ba",
  "north macedonia": "mk",
  "albania": "al",
  "austria": "at",
  "switzerland": "ch",
  "georgia": "ge",
  "armenia": "am",
  "azerbaijan": "az",
  "kazakhstan": "kz",
  "israel": "il",
  "saudi arabia": "sa",
  "united arab emirates": "ae",
  "jordan": "jo",
  "lebanon": "lb",
  "egypt": "eg",
  "morocco": "ma",
  "tunisia": "tn",
  "algeria": "dz",
  "south africa": "za",
  "nigeria": "ng",
  "kenya": "ke",
  "kosovo": "xk",
  "moldova": "md",
  "cyprus": "cy",
  "malta": "mt",
  "luxembourg": "lu",
  // Pacific & China
  "south korea": "kr",
  "korea": "kr",
  "japan": "jp",
  "china": "cn",
  "china mainland": "cn",
  "taiwan": "tw",
  "chinese taipei": "tw",
  "hong kong": "hk",
  "macau": "mo",
  "singapore": "sg",
  "philippines": "ph",
  "indonesia": "id",
  "thailand": "th",
  "vietnam": "vn",
  "malaysia": "my",
  "india": "in",
  "australia": "au",
  "new zealand": "nz",
  "mongolia": "mn",
  "pakistan": "pk",
  "bangladesh": "bd",
  "sri lanka": "lk",
  "cambodia": "kh",
  "laos": "la",
  "myanmar": "mm",
  "brunei": "bn",
};

/**
 * Resolve a player's country name or 2-letter code into a lowercase ISO code
 * compatible with flagcdn.com. Returns null if unknown/empty.
 */
export function getCountryCode(country?: string | null): string | null {
  if (!country) return null;
  const trimmed = country.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (COUNTRY_NAME_TO_CODE[lower]) {
    return COUNTRY_NAME_TO_CODE[lower];
  }
  if (/^[a-z]{2}$/i.test(trimmed)) {
    return lower;
  }
  return null;
}

/**
 * Resolve a flag image URL (flagcdn.com) for a country name or ISO code.
 */
export function getCountryFlagUrl(country?: string | null): string | null {
  const code = getCountryCode(country);
  return code ? `https://flagcdn.com/w80/${code}.png` : null;
}

