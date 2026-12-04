export const TIER_COLORS: Record<string, string> = {
  S: "#ff4655",
  A: "#f5a623",
  B: "#7fba00",
  C: "#00bcd4",
};

export const ROLE_COLORS: Record<string, string> = {
  Duelist: "#ff4655",
  Sentinel: "#00d4aa",
  Controller: "#38bdf8",
  Initiator: "#f5a623",
};

/** Resolve a canonical SpikeData role accent color regardless of input casing. */
export function getRoleColor(role?: string | null): string {
  if (!role) return "#ff4655";
  const normalized = role.trim().toLowerCase();
  switch (normalized) {
    case "duelist":
    case "duelista":
      return ROLE_COLORS.Duelist;
    case "sentinel":
    case "sentinela":
      return ROLE_COLORS.Sentinel;
    case "controller":
    case "controlador":
      return ROLE_COLORS.Controller;
    case "initiator":
    case "iniciador":
      return ROLE_COLORS.Initiator;
    default:
      return "#ff4655";
  }
}

export const REGIONS = ["ALL", "NA", "EU", "APAC"] as const;
export type Region = (typeof REGIONS)[number];

export type VctRegion = "americas" | "emea" | "pacific" | "china";

const AMERICAS_COUNTRIES = new Set([
  "brazil", "united states", "usa", "canada", "argentina", "chile", "peru", "mexico",
  "colombia", "uruguay", "paraguay", "bolivia", "ecuador", "venezuela", "costa rica",
  "dominican republic", "puerto rico", "guatemala", "panama", "honduras", "nicaragua",
  "el salvador", "cuba", "trinidad and tobago",
]);

const EMEA_COUNTRIES = new Set([
  "france", "spain", "united kingdom", "uk", "england", "scotland", "wales", "germany",
  "poland", "sweden", "finland", "norway", "denmark", "netherlands", "belgium", "portugal",
  "italy", "ireland", "iceland", "estonia", "latvia", "lithuania", "czech republic",
  "czechia", "slovakia", "slovenia", "hungary", "romania", "bulgaria", "greece", "croatia",
  "serbia", "bosnia and herzegovina", "north macedonia", "albania", "austria", "switzerland",
  "ukraine", "russia", "belarus", "turkey", "georgia", "armenia", "azerbaijan", "kazakhstan",
  "israel", "saudi arabia", "united arab emirates", "jordan", "lebanon", "egypt", "morocco",
  "tunisia", "algeria", "south africa", "nigeria", "kenya", "kosovo", "moldova", "cyprus",
  "malta", "luxembourg",
]);

const PACIFIC_COUNTRIES = new Set([
  "south korea", "korea", "japan", "singapore", "philippines", "indonesia", "thailand",
  "india", "australia", "new zealand", "vietnam", "malaysia", "mongolia", "hong kong",
  "macau", "taiwan", "pakistan", "bangladesh", "sri lanka", "cambodia", "laos", "myanmar",
  "brunei",
]);

const CHINA_COUNTRIES = new Set(["china", "china mainland"]);

export function deriveRegionFromCountry(country?: string | null): VctRegion | null {
  if (!country) return null;
  const normalized = country.trim().toLowerCase();
  if (CHINA_COUNTRIES.has(normalized)) return "china";
  if (AMERICAS_COUNTRIES.has(normalized)) return "americas";
  if (EMEA_COUNTRIES.has(normalized)) return "emea";
  if (PACIFIC_COUNTRIES.has(normalized)) return "pacific";
  return null;
}
