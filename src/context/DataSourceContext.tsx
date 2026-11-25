import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";

export type DataSourceStatus = "live" | "mock" | "pending" | "offline";

export interface DataSourceItem {
  id: string;
  name: { en: string; pt: string };
  module: { en: string; pt: string };
  status: DataSourceStatus;
  endpoint?: string;
  details?: { en: string; pt: string };
}

interface DataSourceContextType {
  sources: Record<string, DataSourceItem>;
  setSourceStatus: (
    id: string,
    status: DataSourceStatus,
    metadata?: Partial<Omit<DataSourceItem, "id" | "status">>
  ) => void;
  hasMockData: boolean;
  liveCount: number;
  mockCount: number;
  offlineCount: number;
  pendingCount: number;
  totalCount: number;
}

const INITIAL_SOURCES: Record<string, DataSourceItem> = {
  comps: {
    id: "comps",
    name: { en: "Team Compositions", pt: "Composições de Equipe (Comps)" },
    module: { en: "Comps Page", pt: "Página de Comps" },
    status: "pending",
    endpoint: "/api/v1/stats/compositions",
    details: {
      en: "Aggregated 5-agent team comps from match maps",
      pt: "Agregação de composições de 5 agentes por mapa e time no VCT",
    },
  },
  tournaments: {
    id: "tournaments",
    name: { en: "VCT Tournaments & Filters", pt: "Torneios VCT & Filtros" },
    module: { en: "Filter Bar / Schedule", pt: "Filtros e Agenda" },
    status: "pending",
    endpoint: "/api/v1/tournaments",
    details: {
      en: "Official VCT tournaments, Kickoffs and Stages from database",
      pt: "Torneios e stages oficiais cadastrados no banco",
    },
  },
  matches: {
    id: "matches",
    name: { en: "Recent Matches & Results", pt: "Partidas Recentes & Resultados" },
    module: { en: "Overview Page", pt: "Página Inicial" },
    status: "pending",
    endpoint: "/api/v1/matches",
    details: {
      en: "Official VCT match scores and completed series",
      pt: "Resultados oficiais de partidas e mapas disputados",
    },
  },
  schedule: {
    id: "schedule",
    name: { en: "Schedule & Today Matches", pt: "Agenda & Partidas do Dia" },
    module: { en: "Header Schedule Strip", pt: "Barra Superior de Agenda" },
    status: "pending",
    endpoint: "/api/v1/matches/schedule",
    details: {
      en: "Live and upcoming scheduled matches",
      pt: "Partidas ao vivo e agendadas",
    },
  },
  leaderboard: {
    id: "leaderboard",
    name: { en: "Player Leaderboard (ACS)", pt: "Classificação de Jogadores (ACS)" },
    module: { en: "Overview Page", pt: "Página Inicial" },
    status: "pending",
    endpoint: "/api/v1/stats/players",
    details: {
      en: "Player performance ranking across matches",
      pt: "Ranking de desempenho dos jogadores no VCT",
    },
  },
  agentsStats: {
    id: "agentsStats",
    name: { en: "Individual Agent Metrics", pt: "Estatísticas Individuais de Agentes" },
    module: { en: "Agents Page", pt: "Página de Agentes" },
    status: "pending",
    endpoint: "/api/v1/stats/agents",
    details: {
      en: "Live individual agent pick, win, K/D and ACS aggregation from the match database",
      pt: "Agregação individual em tempo real de pick, win, K/D e ACS dos agentes no banco de partidas",
    },
  },
  mapsStats: {
    id: "mapsStats",
    name: { en: "Map Pick & Ban Metrics", pt: "Estatísticas de Mapas (Picks & Bans)" },
    module: { en: "Maps Page", pt: "Página de Mapas" },
    status: "pending",
    endpoint: "/api/v1/stats/maps",
    details: {
      en: "Competitive pick, ban & decider rates per map and team in VCT",
      pt: "Taxa de picks, bans e deciders competitivos por mapa e equipe no VCT",
    },
  },
  catalog: {
    id: "catalog",
    name: { en: "Agents, Maps & Teams Roster", pt: "Catálogo de Agentes, Mapas & Times" },
    module: { en: "Filters / Search", pt: "Filtros e Busca" },
    status: "pending",
    endpoint: "/api/v1/agents, /api/v1/maps, /api/v1/teams",
    details: {
      en: "Official Valorant agents, competitive maps and tracked pro teams",
      pt: "Agentes oficiais, mapas competitivos e times profissionais rastreados",
    },
  },
  heroStats: {
    id: "heroStats",
    name: { en: "Global Counters", pt: "Contadores Globais (Hero Bar)" },
    module: { en: "Hero Bar", pt: "Barra Hero" },
    status: "pending",
    endpoint: "/api/v1/stats/overview",
    details: {
      en: "Total tracked tournaments, matches and players in database",
      pt: "Total de torneios, partidas e jogadores cadastrados no banco de dados",
    },
  },
  patches: {
    id: "patches",
    name: { en: "Agent Patch Notes & Balance", pt: "Notas de Atualização & Balanceamento" },
    module: { en: "Patches Page", pt: "Página de Patches" },
    status: "pending",
    endpoint: "/api/v1/patches",
    details: {
      en: "Agent ability changes, buffs, nerfs and reworks across versions",
      pt: "Alterações de habilidades, buffs, nerfs e ajustes de agentes por versão",
    },
  },
  patchTimeline: {
    id: "patchTimeline",
    name: { en: "Pick Rate Evolution by Patch", pt: "Evolução de Pick Rate por Patch" },
    module: { en: "Patches Page", pt: "Página de Patches" },
    status: "pending",
    endpoint: "/api/v1/stats/agents/history",
    details: {
      en: "Historical per-patch pick rate curve aggregated from match data",
      pt: "Curva histórica de pick rate por patch agregada a partir das partidas",
    },
  },
  teams: {
    id: "teams",
    name: { en: "Pro Teams & Rosters", pt: "Times Pro & Elencos" },
    module: { en: "Filters / Search", pt: "Filtros e Busca" },
    status: "pending",
    endpoint: "/api/v1/teams",
    details: {
      en: "Tracked professional teams with country, logo and roster",
      pt: "Times profissionais rastreados com país, logo e elenco",
    },
  },
};

const DataSourceContext = createContext<DataSourceContextType | undefined>(undefined);

export function DataSourceProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<Record<string, DataSourceItem>>(INITIAL_SOURCES);

  const setSourceStatus = useCallback(
    (
      id: string,
      status: DataSourceStatus,
      metadata?: Partial<Omit<DataSourceItem, "id" | "status">>
    ) => {
      setSources((prev) => {
        const existing = prev[id];
        if (existing && existing.status === status && !metadata) {
          return prev;
        }
        return {
          ...prev,
          [id]: {
            ...existing,
            ...metadata,
            id,
            status,
            name: metadata?.name || existing?.name || { en: id, pt: id },
            module: metadata?.module || existing?.module || { en: "System", pt: "Sistema" },
          },
        };
      });
    },
    []
  );

  const valuesArray = useMemo(() => Object.values(sources), [sources]);
  const liveCount = useMemo(() => valuesArray.filter((s) => s.status === "live").length, [valuesArray]);
  const mockCount = useMemo(() => valuesArray.filter((s) => s.status === "mock").length, [valuesArray]);
  const offlineCount = useMemo(() => valuesArray.filter((s) => s.status === "offline").length, [valuesArray]);
  const pendingCount = useMemo(() => valuesArray.filter((s) => s.status === "pending").length, [valuesArray]);
  const hasMockData = useMemo(() => mockCount > 0, [mockCount]);
  const totalCount = useMemo(() => valuesArray.length, [valuesArray]);

  return (
    <DataSourceContext.Provider
      value={{
        sources,
        setSourceStatus,
        hasMockData,
        liveCount,
        mockCount,
        offlineCount,
        pendingCount,
        totalCount,
      }}
    >
      {children}
    </DataSourceContext.Provider>
  );
}

export function useDataSource(): DataSourceContextType {
  const context = useContext(DataSourceContext);
  if (!context) {
    throw new Error("useDataSource must be used within a DataSourceProvider");
  }
  return context;
}
