# Plano de Implementação — SpikeData-Web

## Visão Geral

Frontend web para visualização de estatísticas do cenário competitivo de Valorant. Consome a API FastAPI (SpikeData-API) e apresenta dados de jogadores, times, partidas, mapas, agentes e patches.

---

## Tech Stack

| Camada | Tecnologia |
|---|---|
| Framework | React 18 + TypeScript |
| Bundler | Vite |
| Routing | React Router v6 |
| State/Data | TanStack Query (React Query) |
| Charts | Recharts |
| Styling | Tailwind CSS v4 |
| HTTP Client | Axios |
| Icons | Lucide React |

---

## Features

### 1. Visão Geral (Dashboard)

- Agenda de partidas ao vivo e próximas (filtro por dia)
- Badge "AO VIVO" com indicador pulsante
- Player da Semana (card com foto, stats, destaque)
- Agente mais jogado (semanal) com barra de progresso
- Mapa mais jogado (semanal) com split ATK/DEF
- Stats globais no hero bar (partidas, jogadores, período)

### 2. Agentes

- Tier list com grupos S/A/B/C
- Cards de agentes com imagem, nome, função, tier
- Ordenação por Win Rate, Pick Rate, K/D Ratio
- Filtros por função (Duelist, Sentinel, Controller, Initiator)
- Métricas: WR%, PR%, K/D com cores condicionais
- Barra de progresso de Win Rate
- Hover com efeito de escala na imagem

### 3. Mapas

- Cards com imagem de fundo de cada mapa
- Win rate Ataque vs Defesa (barra visual split)
- Rounds médios por partida
- Pick Rate global
- Hover com borda destacada

### 4. Jogadores (Leaderboard)

- Tabela rankeada com colunas ordenáveis
- Filtros por região (ALL / NA / EU / APAC)
- Colunas: Rank, Jogador, Equipe, RR, K/D, HS%, ACS, Vitórias
- Top 3 com cor destacada
- Paginação via API
- Link para perfil detalhado do jogador

### 5. Partidas

- Lista de partidas recentes com placar
- Indicador de vitória/derrota por time
- Mapa jogado e duração
- Badge do evento/torneio
- Filtros por torneio, status, data
- Link para detalhe da partida

### 6. Patches

- Gráfico de evolução de pick rate por patch
- Seleção interativa de agentes para comparar
- Modo de exibição: agrupado ou empilhado
- Linhas de referência com eventos de buff/nerf
- Tooltip customizado com detalhes do patch
- Tabela de variação de pick rate (delta entre primeiro e último patch)

### 7. Páginas de Detalhe (Novas)

- **Perfil do Jogador**: stats completos, histórico por agente, transferências, partidas recentes
- **Perfil do Time**: roster ativo, stats agregados, partidas recentes
- **Detalhe da Partida**: stats por mapa, scoreboard individual, rodadas
- **Detalhe do Torneio**: stages, formatos, partidas do torneio

### 8. Funcionalidades Transversais

- Loading states (skeletons) para todas as pages
- Error boundaries com retry
- Sistema de cache do React Query
- Responsividade (mobile-first)
- Animações de entrada (fade-in)
- Scroll suave
- Sticky navbar com backdrop blur
- Custom scrollbar estilizado

---

## Estrutura de Componentes

```
src/
├── main.tsx
├── App.tsx
├── index.css
├── api/
│   ├── client.ts              # Axios instance + interceptors (API key)
│   ├── types.ts               # TypeScript interfaces (espelha API)
│   └── hooks/
│       ├── useTournaments.ts
│       ├── useMatches.ts
│       ├── usePlayers.ts
│       ├── useTeams.ts
│       └── useStats.ts
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── HeroBar.tsx
│   │   ├── Footer.tsx
│   │   └── PageContainer.tsx
│   ├── ui/
│   │   ├── Badge.tsx          # clip-badge
│   │   ├── Button.tsx         # clip-btn
│   │   ├── Card.tsx           # clip-card
│   │   ├── StatBar.tsx        # stat-bar-track + progress
│   │   ├── LiveDot.tsx        # indicador pulsante
│   │   ├── Tabs.tsx
│   │   ├── Skeleton.tsx
│   │   └── Pagination.tsx
│   ├── charts/
│   │   ├── PickRateChart.tsx
│   │   ├── WinRateBar.tsx
│   │   ├── CustomTooltip.tsx
│   │   └── ReferenceLines.tsx
│   └── shared/
│       ├── PlayerCard.tsx
│       ├── PlayerRow.tsx
│       ├── AgentCard.tsx
│       ├── MatchRow.tsx
│       ├── MapCard.tsx
│       ├── TeamBadge.tsx
│       └── TierGroup.tsx
├── pages/
│   ├── OverviewPage.tsx
│   ├── AgentsPage.tsx
│   ├── MapsPage.tsx
│   ├── PlayersPage.tsx
│   ├── PlayerDetailPage.tsx
│   ├── MatchesPage.tsx
│   ├── MatchDetailPage.tsx
│   ├── TeamsPage.tsx
│   ├── TeamDetailPage.tsx
│   └── PatchesPage.tsx
├── hooks/
│   ├── useDebounce.ts
│   └── useQueryParams.ts
└── lib/
    ├── constants.ts           # cores de tier, roles, regiões
    ├── formatters.ts          # formatação de numbers, datas
    └── queryClient.ts         # config do TanStack Query
```

---

## Endpoints da API (Referência)

Base URL: `http://localhost:8000/api/v1` — Todos requerem header `X-API-Key`

| Endpoint | Método | Descrição |
|---|---|---|
| `/health` | GET | Health check (público) |
| `/tournaments` | GET | Lista de torneios (filtros: year, region, is_tracked) |
| `/tournaments/{id}` | GET | Detalhe do torneio com stages |
| `/matches` | GET | Lista de partidas (filtros: tournament_id, status) |
| `/matches/{id}` | GET | Detalhe da partida com mapas |
| `/matches/{id}/stats` | GET | Stats dos jogadores por partida/mapa |
| `/teams` | GET | Lista de times (filtros: name, country) |
| `/teams/{id}` | GET | Detalhe do time |
| `/teams/{id}/roster` | GET | Roster ativo do time |
| `/players` | GET | Lista de jogadores (filtros: ign, country) |
| `/players/{id}` | GET | Perfil do jogador |
| `/players/{id}/transfers` | GET | Histórico de transferências |
| `/players/{id}/stats` | GET | Stats por mapa (filtros: agent_name, tournament_id) |
| `/transfers` | GET | Feed global de transferências |
| `/stats/players` | GET | Leaderboard global (filtros: tournament_id, agent_name, sort_by) |
| `/stats/players/{id}` | GET | Stats agregados do jogador |

### Formato de Resposta Paginada

```json
{
  "items": [...],
  "total": 150,
  "page": 1,
  "page_size": 20,
  "total_pages": 8
}
```

---

## Modelo de Tipos (Principais)

```typescript
// Resposta paginada genérica
interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

interface Player {
  id: number;
  ign: string;
  real_name: string | null;
  country: string;
  photo_url: string | null;
  is_active: boolean;
}

interface Team {
  id: number;
  name: string;
  tag: string;
  logo_url: string | null;
  country: string;
  is_active: boolean;
}

interface Tournament {
  id: number;
  name: string;
  region: string;
  is_tracked: boolean;
  year: number;
  logo_url: string | null;
}

interface Match {
  id: number;
  stage_id: number;
  team_a: Team;
  team_b: Team;
  winner_team_id: number | null;
  scores: { team_a: number; team_b: number };
  best_of: number;
  status: "upcoming" | "live" | "completed";
  scheduled_at: string;
}

interface MatchMap {
  id: number;
  map_name: string;
  scores: { team_a: number; team_b: number; team_a_half: number; team_b_half: number };
  is_decider: boolean;
}

interface PlayerMapStats {
  player_id: number;
  agent_name: string;
  map_name: string;
  rating: number;
  acs: number;
  kd: number;
  kills: number;
  deaths: number;
  assists: number;
  kast: number;
  adr: number;
  hs_percent: number;
}
```

---

## Fases de Desenvolvimento

### Fase 1 — Setup do Projeto

- Scaffold Vite + React + TypeScript
- Instalar dependências: Tailwind CSS v4, React Router, TanStack Query, Axios, Recharts, Lucide React
- Configurar Tailwind com o tema do protótipo (cores, fonts, utilities)
- Configurar Axios client com API key e interceptors
- Configurar React Router com rotas base
- Configurar TanStack Query provider

### Fase 2 — Layout Base

- Componente Navbar (logo, tabs, badge AO VIVO)
- Componente HeroBar (título, stats globais)
- Componente Footer
- Sistema de páginas com React Router
- CSS utilities do protótipo (clip-card, clip-badge, clip-btn, grid-bg, etc.)
- Tema de cores e tipografia

### Fase 3 — API Layer

- Tipagem completa dos modelos da API em `api/types.ts`
- Hooks customizados com React Query para cada endpoint
- Tratamento de erro e loading states
- Configuração de cache e refetch

### Fase 4 — Dashboard (Visão Geral)

- Seção de agenda com filtros por dia
- Card Player da Semana
- Card Agente mais jogado
- Card Mapa mais jogado
- HeroBar com stats dinâmicos da API

### Fase 5 — Agentes

- Cards de agentes com tier list
- Ordenação (WR, PR, K/D)
- Filtros por função
- Conexão com API (endpoint de stats agregados)

### Fase 6 — Mapas

- Cards de mapas com imagem
- Barra visual ATK vs DEF
- Stats: rounds médios, pick rate
- Conexão com API

### Fase 7 — Jogadores (Leaderboard)

- Tabela rankeada com colunas ordenáveis
- Filtros por região
- Paginação
- Navegação para detalhe do jogador

### Fase 8 — Partidas

- Lista de partidas com placar
- Indicador AO VIVO
- Filtros por torneio/status
- Navegação para detalhe da partida

### Fase 9 — Patches

- Gráfico de pick rate por patch (Recharts)
- Seleção de agentes
- Modo agrupado/empilhado
- Linhas de referência com eventos
- Tabela de delta

### Fase 10 — Páginas de Detalhe

- PlayerDetailPage (stats, agent breakdown, transferências, match history)
- TeamDetailPage (roster, stats, partidas)
- MatchDetailPage (scoreboard, stats por mapa, rodadas)
- TournamentDetailPage (stages, partidas)

### Fase 11 — Polish

- Skeletons para todos os estados de loading
- Error boundaries com retry
- Animações de entrada
- Responsividade completa
- Otimização de performance (lazy loading de rotas)
- Testes ponta a ponta

---

## Convenções de Código

- Componentes em PascalCase, arquivos em kebab-case
- Um componente por arquivo
- Hooks customizados em `hooks/` com prefixo `use`
- Estilos inline seguindo o padrão do protótipo (style objects)
- Sem comentários desnecessários
- Cores do tema via CSS variables do Tailwind

---

## Notas

- O app consome a API local em `localhost:8000` com API key
- CORS configurado para `localhost:3000` e `localhost:8000`
- Dados do protótipo são hardcoded — serão substituídos pela API
- O scraper (SpikeData-scraper) popula o banco; o frontend apenas consome