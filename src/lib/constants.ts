export const TIER_COLORS: Record<string, string> = {
  S: "#ff4655",
  A: "#f5a623",
  B: "#7fba00",
  C: "#00bcd4",
};

export const ROLE_COLORS: Record<string, string> = {
  Duelist: "#ff4655",
  Sentinel: "#00d4aa",
  Controller: "#b39ddb",
  Initiator: "#f5a623",
};

export const REGIONS = ["ALL", "NA", "EU", "APAC"] as const;
export type Region = (typeof REGIONS)[number];
