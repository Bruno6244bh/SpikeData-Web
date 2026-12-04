import type {
  AgentPatchNoteResponse,
  PatchSummaryResponse,
  PaginatedResponse,
  ChangeType,
} from "./types";

export const MOCK_PATCH_NOTES: AgentPatchNoteResponse[] = [
  // Patch 13.02
  {
    id: 1,
    patch: "13.02",
    date: "2026-07-28",
    agent: "Phoenix",
    ability: "Run It Back",
    property: "Ultimate Points",
    before: "6",
    after: "7",
    unit: "points",
    change_type: "Nerf",
    original_text: "Ultimate points required for Run It Back increased from 6 to 7 to align with high impact rounds.",
    created_at: "2026-07-28T10:00:00Z",
  },
  {
    id: 2,
    patch: "13.02",
    date: "2026-07-28",
    agent: "Viper",
    ability: "Toxic Screen",
    property: "Fuel Drain Rate",
    before: "1.0x",
    after: "1.25x",
    unit: "multiplier",
    change_type: "Nerf",
    original_text: "Fuel consumption rate when active increased by 25% to reduce passive vision denial duration.",
    created_at: "2026-07-28T10:00:00Z",
  },
  {
    id: 3,
    patch: "13.02",
    date: "2026-07-28",
    agent: "Cypher",
    ability: "Trapwire",
    property: "Re-arm Time",
    before: "1.5s",
    after: "2.0s",
    unit: "seconds",
    change_type: "Adjustment",
    original_text: "Trapwire re-arm time increased from 1.5s to 2.0s, giving attackers slightly more window to bypass broken trips.",
    created_at: "2026-07-28T10:00:00Z",
  },
  {
    id: 4,
    patch: "13.02",
    date: "2026-07-28",
    agent: "Astra",
    ability: "Gravity Well",
    property: "Cooldown",
    before: "45s",
    after: "40s",
    unit: "seconds",
    change_type: "Buff",
    original_text: "Gravity Well cooldown reduced from 45s to 40s to allow faster rotation cycles in longer rounds.",
    created_at: "2026-07-28T10:00:00Z",
  },

  // Patch 13.01
  {
    id: 5,
    patch: "13.01",
    date: "2026-07-14",
    agent: "Iso",
    ability: "Double Tap",
    property: "Equip Speed",
    before: "0.5s",
    after: "Instant",
    unit: "seconds",
    change_type: "Buff",
    original_text: "The speed of equipping your weapon after unequipping Double Tap is now instant, sharpening reactive gunplay.",
    created_at: "2026-07-14T10:00:00Z",
  },
  {
    id: 6,
    patch: "13.01",
    date: "2026-07-14",
    agent: "Neon",
    ability: "High Gear",
    property: "Slide Spread",
    before: "0.4",
    after: "0.2",
    unit: "spread",
    change_type: "Buff",
    original_text: "Weapon spread penalty while executing a slide significantly tightened from 0.4 to 0.2.",
    created_at: "2026-07-14T10:00:00Z",
  },
  {
    id: 7,
    patch: "13.01",
    date: "2026-07-14",
    agent: "Harbor",
    ability: "High Tide",
    property: "Wall Duration",
    before: "14s",
    after: "16s",
    unit: "seconds",
    change_type: "Buff",
    original_text: "High Tide water wall active duration extended from 14s to 16s to assist site retake setups.",
    created_at: "2026-07-14T10:00:00Z",
  },
  {
    id: 8,
    patch: "13.01",
    date: "2026-07-14",
    agent: "Jett",
    ability: "Updraft",
    property: "Credit Cost",
    before: "150",
    after: "200",
    unit: "credits",
    change_type: "Nerf",
    original_text: "Updraft cost increased from 150 to 200 credits to balance eco round mobility dominance.",
    created_at: "2026-07-14T10:00:00Z",
  },

  // Patch 13.00
  {
    id: 9,
    patch: "13.00",
    date: "2026-06-23",
    agent: "Jett",
    ability: "Cloudburst",
    property: "Duration",
    before: "2.5s",
    after: "3.5s",
    unit: "seconds",
    change_type: "Buff",
    original_text: "Cloudburst smoke duration increased from 2.5s to 3.5s, allowing safer quick repositioning.",
    created_at: "2026-06-23T10:00:00Z",
  },
  {
    id: 10,
    patch: "13.00",
    date: "2026-06-23",
    agent: "Raze",
    ability: "Blast Pack",
    property: "Explosion Damage",
    before: "50",
    after: "35",
    unit: "HP",
    change_type: "Nerf",
    original_text: "Blast Pack max player damage lowered from 50 to 35, focusing utility on mobility rather than chip damage.",
    created_at: "2026-06-23T10:00:00Z",
  },
  {
    id: 11,
    patch: "13.00",
    date: "2026-06-23",
    agent: "Yoru",
    ability: "Gatecrash",
    property: "Audio Tether Range",
    before: "35m",
    after: "25m",
    unit: "meters",
    change_type: "Buff",
    original_text: "Enemy audible audio cue radius for moving Gatecrash beacon reduced from 35m down to 25m.",
    created_at: "2026-06-23T10:00:00Z",
  },
  {
    id: 12,
    patch: "13.00",
    date: "2026-06-23",
    agent: "Breach",
    ability: "Fault Line",
    property: "Charge Time",
    before: "1.0s",
    after: "0.8s",
    unit: "seconds",
    change_type: "Buff",
    original_text: "Fault Line maximum charge up time decreased from 1.0s to 0.8s for faster reactive stuns.",
    created_at: "2026-06-23T10:00:00Z",
  },
  {
    id: 13,
    patch: "13.00",
    date: "2026-06-23",
    agent: "Sova",
    ability: "Owl Drone",
    property: "Drone Health",
    before: "100",
    after: "120",
    unit: "HP",
    change_type: "Buff",
    original_text: "Owl Drone health increased from 100 to 120 HP to withstand glancing weapon sprays.",
    created_at: "2026-06-23T10:00:00Z",
  },

  // Patch 12.05
  {
    id: 14,
    patch: "12.05",
    date: "2026-03-17",
    agent: "Jett",
    ability: "Tailwind",
    property: "Windup Time",
    before: "0.75s",
    after: "1.0s",
    unit: "seconds",
    change_type: "Nerf",
    original_text: "Tailwind activation delay increased from 0.75s to 1.0s, requiring sharper advance commitment.",
    created_at: "2026-03-17T10:00:00Z",
  },
  {
    id: 15,
    patch: "12.05",
    date: "2026-03-17",
    agent: "Killjoy",
    ability: "Lockdown",
    property: "Device Health",
    before: "200",
    after: "175",
    unit: "HP",
    change_type: "Nerf",
    original_text: "Lockdown device health reduced from 200 to 175 HP to allow counter-play with standard utility.",
    created_at: "2026-03-17T10:00:00Z",
  },
  {
    id: 16,
    patch: "12.05",
    date: "2026-03-17",
    agent: "Clove",
    ability: "Not Dead Yet",
    property: "Kill Window",
    before: "12s",
    after: "10s",
    unit: "seconds",
    change_type: "Adjustment",
    original_text: "Time window to secure an assist or elimination after resurrection lowered from 12s to 10s.",
    created_at: "2026-03-17T10:00:00Z",
  },
  {
    id: 17,
    patch: "12.05",
    date: "2026-03-17",
    agent: "Deadlock",
    ability: "Sonic Sensor",
    property: "Activation Delay",
    before: "1.0s",
    after: "0.6s",
    unit: "seconds",
    change_type: "Buff",
    original_text: "Sonic Sensor trigger delay upon sound detection reduced from 1.0s to 0.6s.",
    created_at: "2026-03-17T10:00:00Z",
  },
  {
    id: 18,
    patch: "12.00",
    date: "2026-01-13",
    agent: "Omen",
    ability: "Dark Cover",
    property: "Travel Speed",
    before: "3200",
    after: "3600",
    unit: "units/s",
    change_type: "Buff",
    original_text: "Dark Cover projectile travel velocity increased by ~12% for quicker cross-map smoke delivery.",
    created_at: "2026-01-13T10:00:00Z",
  },
  {
    id: 19,
    patch: "12.00",
    date: "2026-01-13",
    agent: "Viper",
    ability: "Poison Cloud",
    property: "Pickup Cooldown",
    before: "8s",
    after: "10s",
    unit: "seconds",
    change_type: "Nerf",
    original_text: "Poison Cloud pickup cooldown increased from 8s to 10s to moderate rapid repositioning.",
    created_at: "2026-01-13T10:00:00Z",
  },
  {
    id: 20,
    patch: "12.00",
    date: "2026-01-13",
    agent: "Iso",
    ability: "Kill Contract",
    property: "Dimensional Arena",
    before: "Legacy",
    after: "Enhanced",
    unit: "mechanic",
    change_type: "Rework",
    original_text: "Kill Contract arena layout redesigned with optimized sightlines and fairer spawn protections.",
    created_at: "2026-01-13T10:00:00Z",
  },
];

export const MOCK_PATCH_SUMMARIES: PatchSummaryResponse[] = [
  {
    patch: "13.02",
    date: "2026-07-28",
    total_changes: 4,
    buffs: 1,
    nerfs: 2,
    reworks: 0,
    adjustments: 1,
    agents: ["Astra", "Cypher", "Phoenix", "Viper"],
  },
  {
    patch: "13.01",
    date: "2026-07-14",
    total_changes: 4,
    buffs: 3,
    nerfs: 1,
    reworks: 0,
    adjustments: 0,
    agents: ["Harbor", "Iso", "Jett", "Neon"],
  },
  {
    patch: "13.00",
    date: "2026-06-23",
    total_changes: 5,
    buffs: 4,
    nerfs: 1,
    reworks: 0,
    adjustments: 0,
    agents: ["Breach", "Jett", "Raze", "Sova", "Yoru"],
  },
  {
    patch: "12.05",
    date: "2026-03-17",
    total_changes: 4,
    buffs: 1,
    nerfs: 2,
    reworks: 0,
    adjustments: 1,
    agents: ["Clove", "Deadlock", "Jett", "Killjoy"],
  },
  {
    patch: "12.00",
    date: "2026-01-13",
    total_changes: 3,
    buffs: 1,
    nerfs: 1,
    reworks: 1,
    adjustments: 0,
    agents: ["Iso", "Omen", "Viper"],
  },
];

export function getMockPatchNotes(params: {
  patch?: string;
  agent?: string;
  change_type?: string;
  search?: string;
  page?: number;
  page_size?: number;
}): PaginatedResponse<AgentPatchNoteResponse> {
  let filtered = [...MOCK_PATCH_NOTES];

  if (params.patch && params.patch !== "all") {
    filtered = filtered.filter((n) => n.patch === params.patch);
  }

  if (params.agent && params.agent !== "all") {
    filtered = filtered.filter(
      (n) => n.agent.toLowerCase() === params.agent!.toLowerCase()
    );
  }

  if (params.change_type && params.change_type !== "all") {
    filtered = filtered.filter(
      (n) => n.change_type.toLowerCase() === params.change_type!.toLowerCase()
    );
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (n) =>
        (n.ability && n.ability.toLowerCase().includes(q)) ||
        (n.property && n.property.toLowerCase().includes(q)) ||
        n.original_text.toLowerCase().includes(q) ||
        n.agent.toLowerCase().includes(q)
    );
  }

  const page = params.page || 1;
  const pageSize = params.page_size || 50;
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize) || 1;
  const offset = (page - 1) * pageSize;
  const items = filtered.slice(offset, offset + pageSize);

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  };
}

export interface AgentPatchPickRatePoint {
  patch: string;
  date: string;
  patchLabel: string;
  [agentName: string]: number | string;
}

export const PATCH_TIMELINE_POINTS = [
  { patch: "12.00", date: "2026-01-13", label: "v12.00" },
  { patch: "12.02", date: "2026-02-10", label: "v12.02" },
  { patch: "12.05", date: "2026-03-17", label: "v12.05" },
  { patch: "13.00", date: "2026-06-23", label: "v13.00" },
  { patch: "13.01", date: "2026-07-14", label: "v13.01" },
  { patch: "13.02", date: "2026-07-28", label: "v13.02" },
];

export const MOCK_PICK_RATE_TIMELINE: AgentPatchPickRatePoint[] = [
  {
    patch: "12.00",
    date: "2026-01-13",
    patchLabel: "v12.00",
    Jett: 78,
    Reyna: 50,
    Omen: 68,
    Viper: 65,
    Cypher: 48,
    Iso: 12,
    Sova: 58,
    Killjoy: 62,
    Neon: 20,
    Raze: 55,
    Breach: 25,
    Astra: 18,
    Phoenix: 22,
    Clove: 30,
    Deadlock: 8,
    Fade: 42,
    Gekko: 38,
    "KAY/O": 35,
    Skye: 28,
    Harbor: 14,
    Brimstone: 32,
    Sage: 20,
    Chamber: 26,
    Yoru: 16,
    Vyse: 15,
  },
  {
    patch: "12.02",
    date: "2026-02-10",
    patchLabel: "v12.02",
    Jett: 74,
    Reyna: 72,
    Omen: 72,
    Viper: 64,
    Cypher: 54,
    Iso: 15,
    Sova: 60,
    Killjoy: 64,
    Neon: 22,
    Raze: 56,
    Breach: 28,
    Astra: 20,
    Phoenix: 25,
    Clove: 35,
    Deadlock: 12,
    Fade: 44,
    Gekko: 42,
    "KAY/O": 36,
    Skye: 30,
    Harbor: 16,
    Brimstone: 34,
    Sage: 22,
    Chamber: 28,
    Yoru: 18,
    Vyse: 18,
  },
  {
    patch: "12.05",
    date: "2026-03-17",
    patchLabel: "v12.05",
    Jett: 61,
    Reyna: 84,
    Omen: 75,
    Viper: 62,
    Cypher: 58,
    Iso: 18,
    Sova: 62,
    Killjoy: 51,
    Neon: 25,
    Raze: 58,
    Breach: 30,
    Astra: 22,
    Phoenix: 28,
    Clove: 48,
    Deadlock: 28,
    Fade: 45,
    Gekko: 44,
    "KAY/O": 38,
    Skye: 31,
    Harbor: 18,
    Brimstone: 35,
    Sage: 24,
    Chamber: 29,
    Yoru: 20,
    Vyse: 22,
  },
  {
    patch: "13.00",
    date: "2026-06-23",
    patchLabel: "v13.00",
    Jett: 82,
    Reyna: 86,
    Omen: 77,
    Viper: 59,
    Cypher: 62,
    Iso: 24,
    Sova: 69,
    Killjoy: 53,
    Neon: 28,
    Raze: 42,
    Breach: 45,
    Astra: 24,
    Phoenix: 32,
    Clove: 46,
    Deadlock: 30,
    Fade: 42,
    Gekko: 45,
    "KAY/O": 36,
    Skye: 30,
    Harbor: 20,
    Brimstone: 33,
    Sage: 23,
    Chamber: 27,
    Yoru: 38,
    Vyse: 25,
  },
  {
    patch: "13.01",
    date: "2026-07-14",
    patchLabel: "v13.01",
    Jett: 71,
    Reyna: 58,
    Omen: 76,
    Viper: 56,
    Cypher: 65,
    Iso: 85,
    Sova: 68,
    Killjoy: 52,
    Neon: 58,
    Raze: 44,
    Breach: 46,
    Astra: 26,
    Phoenix: 35,
    Clove: 45,
    Deadlock: 32,
    Fade: 41,
    Gekko: 43,
    "KAY/O": 34,
    Skye: 29,
    Harbor: 36,
    Brimstone: 32,
    Sage: 22,
    Chamber: 26,
    Yoru: 37,
    Vyse: 28,
  },
  {
    patch: "13.02",
    date: "2026-07-28",
    patchLabel: "v13.02",
    Jett: 68,
    Reyna: 56,
    Omen: 74,
    Viper: 44,
    Cypher: 52,
    Iso: 78,
    Sova: 70,
    Killjoy: 50,
    Neon: 54,
    Raze: 46,
    Breach: 48,
    Astra: 42,
    Phoenix: 24,
    Clove: 43,
    Deadlock: 34,
    Fade: 40,
    Gekko: 42,
    "KAY/O": 35,
    Skye: 28,
    Harbor: 38,
    Brimstone: 31,
    Sage: 21,
    Chamber: 25,
    Yoru: 36,
    Vyse: 30,
  },
];

export function getPickRateTimelineData(): AgentPatchPickRatePoint[] {
  return MOCK_PICK_RATE_TIMELINE;
}

export function getMockAgentPatchNotes(
  agentNameOrId: string,
  changeType?: ChangeType | null
): AgentPatchNoteResponse[] {
  const agentNormalized = agentNameOrId.trim().toLowerCase();
  let notes = MOCK_PATCH_NOTES.filter(
    (n) => n.agent.toLowerCase() === agentNormalized
  );

  if (changeType) {
    notes = notes.filter((n) => n.change_type === changeType);
  }

  return notes;
}


