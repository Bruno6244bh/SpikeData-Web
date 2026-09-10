import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";

export type DataSourceStatus = "live" | "mock";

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
  totalCount: number;
}

const INITIAL_SOURCES: Record<string, DataSourceItem> = {
  comps: {
    id: "comps",
    name: { en: "Team Compositions", pt: "Composições de Equipe (Comps)" },
    module: { en: "Comps Page", pt: "Página de Comps" },
    status: "mock",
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
    status: "live",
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
    status: "live",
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
    status: "live",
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
    status: "live",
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
    status: "mock",
    endpoint: "mockAgentsData.ts",
    details: {
      en: "Simulated in-memory stats (awaiting individual agent aggregation API)",
      pt: "Dados simulados em memória (aguardando endpoint de agregação individual da API)",
    },
  },
  mapsStats: {
    id: "mapsStats",
    name: { en: "Map Pick & Ban Metrics", pt: "Estatísticas de Mapas (Picks & Bans)" },
    module: { en: "Maps Page", pt: "Página de Mapas" },
    status: "mock",
    endpoint: "/api/v1/stats/maps",
    details: {
      en: "Competitive pick, ban & decider rates per map and team in VCT",
      pt: "Taxa de picks, bans e deciders competitivos por mapa e equipe no VCT",
    },
  },
  catalog: {
    id: "catalog",
    name: { en: "Agents & Maps Roster", pt: "Catálogo de Agentes & Mapas" },
    module: { en: "Agents / Comps Page", pt: "Páginas de Agentes e Comps" },
    status: "live",
    endpoint: "/api/v1/agents, /api/v1/maps",
    details: {
      en: "Official Valorant agents and competitive map list",
      pt: "Relação de agentes e mapas competitivos",
    },
  },
  heroStats: {
    id: "heroStats",
    name: { en: "Global Counters", pt: "Contadores Globais (Hero Bar)" },
    module: { en: "Hero Bar", pt: "Barra Hero" },
    status: "live",
    endpoint: "/api/v1/tournaments, /api/v1/players",
    details: {
      en: "Total tracked tournaments and players in database",
      pt: "Total de torneios e jogadores cadastrados no banco de dados",
    },
  },
  patches: {
    id: "patches",
    name: { en: "Agent Patch Notes & Balance", pt: "Notas de Atualização & Balanceamento" },
    module: { en: "Patches Page", pt: "Página de Patches" },
    status: "mock",
    endpoint: "/api/v1/patches",
    details: {
      en: "Agent ability changes, buffs, nerfs and reworks across versions",
      pt: "Alterações de habilidades, buffs, nerfs e ajustes de agentes por versão",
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
