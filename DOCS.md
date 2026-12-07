# Documentação Técnica — SpikeData Web

> **Regra obrigatória de manutenção:** Sempre que houver qualquer alteração de página, rota, hook, componente, tema ou integração neste repositório, atualize este arquivo (`DOCS.md`) e o Changelog do [`README.md`](./README.md).

---

## 1. Estrutura de Diretórios

```text
SpikeData-Web/
├── spikeArena/              # Site principal atual (minigames na navbar, Home preservada)
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── vite.config.ts       # Porta 3000
├── spikeData/               # Site original preservado em paralelo
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── vite.config.ts       # Porta 3001
├── package.json             # Workspaces npm (comandos padrão -> spikeArena; *:data -> spikeData)
├── Dockerfile               # Aceita ARG APP_DIR=spikeArena|spikeData (padrão spikeArena)
└── docker-compose.yml       # Containers independentes (spike-arena:3000, spike-data:3001)
```

Dentro de cada pasta (`spikeArena/` e `spikeData/`), a estrutura interna segue:

```text
<app>/
├── public/                  # Assets estáticos (logo.png, favicon.png, icons.svg)
├── src/
│   ├── api/
│   │   ├── client.ts        # Instância Axios (usa baseURL "" para passar pelo proxy Vite)
│   │   ├── types.ts         # Tipos compartilhados da API REST
│   │   ├── mock*.ts         # Dados de fallback/mock para desenvolvimento offline
│   │   └── hooks/           # Hooks React Query por domínio (useArena, useTeams, useMatches, useTournaments, usePlayers, etc.)
│   ├── components/
│   │   ├── arena/           # Componentes dos minigames (incluindo valogrid/)
│   │   ├── layout/          # Navbar, Footer, LanguageSwitch, LiveDataBadge, ProfileMenu
│   │   ├── shared/          # TwitchPlayer, ScheduleStrip, cards reutilizáveis, badges
│   │   ├── tournaments/     # TournamentBracketTree, TournamentGroupStandings
│   │   └── agents/ comps/ maps/ patches/ players/ ui/
│   ├── context/             # DataSourceContext, LanguageContext (EN/PT), AuthContext
│   ├── i18n/                # Dicionário de traduções (translations.ts)
│   ├── lib/                 # Constantes, formatadores e helpers de assets
│   ├── pages/
│   │   ├── OverviewPage.tsx # Hub principal (/)
│   │   └── arena/           # Páginas dedicadas dos minigames (ValoGrid, Guess, Pick'em, Fantasy)
│   ├── types/               # Definições de tipos (ex.: arena.ts)
│   └── App.tsx              # Definição de rotas (React Router) e Providers
├── index.html               # Entrypoint HTML (favicon.png + Twitch Embed SDK)
└── vite.config.ts           # Proxy /api e /media -> VITE_BACKEND_URL
```

---

## 2. Comunicação com a API e Proxy

- Em desenvolvimento (`npm run dev`), [`src/api/client.ts`](./src/api/client.ts) envia requisições para caminho relativo (`/api/v1/...`).
- O [`vite.config.ts`](./vite.config.ts) faz proxy de `/api` e `/media` para `VITE_BACKEND_URL` (definido no `.env`).
- Em produção (Vercel / Nginx), `vercel.json` e `nginx.conf` controlam o roteamento e rewrites.

---

## 3. Fluxos Principais

- **Agenda & Streams (`OverviewPage`)**: Consome `/api/v1/matches/strip` para exibir partidas `ongoing`, `upcoming` e `completed`. Quando não há transmissões ao vivo em `/api/v1/streams/live`, o `TwitchPlayer` consulta `/api/v1/streams/fallback` para exibir o VOD mais recente.
- **Central Competitiva VCT (`/players`, `/teams`, `/matches`, `/tournaments`)**: Navegação via dropdown `VCT ▾` na `Navbar` e barra rápida `VctSubNav`. Inclui Raio-X de Picks & Vetos por time (`/teams/:id`), scoreboard alinhado + predição pré-jogo (`/matches/:id`) e detalhe de torneio (`/tournaments/:id`) com alternância entre **Playoffs (Bracket)** (`TournamentBracketTree`) e **Fase de Grupos & Classificação** (`TournamentGroupStandings`, consolidando GSL em `Group A..D` e Swiss em `Swiss Stage`).
- **Arena (`/arena/*`)**: Integrada aos endpoints `/api/v1/arena/*` via `useArena.ts`, com estado persistido localmente por desafio diário.

---

## 4. Histórico de Atualizações Técnicas

- **2026-12-06 — Buscas da Arena (`spikeArena`)**: `components/ui/SearchCombobox.tsx` é a busca compartilhada (input + lista `listbox`, setas/Enter/Esc) usada pelo `CandidateSearch` (jogos *Guess*) e pelo `PlayerSearchModal` (ValoGrid). `components/ui/EntityThumb.tsx` resolve foto de jogador (silhueta como fallback) ou logo de time (iniciais como fallback). `GuessCandidate.imageUrl` é opcional.

- **v2.02 (2026-12-03)**: Coluna central do `spikeArena` convertida para `HomeFeaturedGame.tsx` (rotação diária dos 6 mini games), `TwitchPlayer.tsx` (`compactPip`) movido para a base da coluna esquerda com expansão PiP no hover, e contadores globais removidos do `Footer.tsx` no `spikeArena`.
- **v2.01 (2026-12-03)**: Home do `spikeArena` reorganizada em 3 colunas (`OverviewPage.tsx`): `CombinedHomeLeaderboard` à esquerda (`useCombinedLeaderboard.ts`), `TwitchPlayer` no centro e `PickemHomeLeaderboard` + `FantasyHomeLeaderboard` divididos 50%/50% à direita (`HomeLeaderboards.tsx`).
- **v2.00 (2026-12-03)**: Separação em workspaces independentes (`spikeArena/` principal na porta 3000 e `spikeData/` paralelo na porta 3001). `spikeArena` expõe apenas `/` e os 6 mini games (`/fantasy`, `/pickem`, `/valogrid`, `/guess-player`, `/guess-org`, `/guess-career`) diretamente na `Navbar`.
- **v1.04 (2026-11-29)**: Página `/chat` (sem link no menu; histórico só na memória da página), `id_type=internal` nas chamadas com ID interno, testes e CI.
- **v1.03 (2026-11-26)**: Alinhamento de colunas no scoreboard de partidas (`MatchDetailPage`), consolidação GSL/Swiss nas tabelas de grupos (`Group A..D` / `Swiss Stage`) priorizando GSL antes de `bracket_type` e separação exclusiva entre aba `Playoffs (Bracket)` e aba `Fase de Grupos & Classificação` (`TournamentDetailPage`).
- **v1.02 (2026-11-26)**: Remoção da `HeroBar`, migração dos contadores globais para o `Footer`, menu dropdown `VCT ▾` na `Navbar` + `VctSubNav`, melhoria dinâmica da `PlayersPage` (Cards/Tabela) e criação das páginas `/teams`, `/teams/:id` (Raio-X de Vetos), `/matches`, `/matches/:id` (Stats + Predict de Veto/Placar) e `/tournaments`, `/tournaments/:id`.
- **v1.01 (2026-11-24)**: Documentação inicial (`README.md` e `DOCS.md`), atualização do logo/favicon oficial (`/logo.png` e `/favicon.png`), configuração de proxy local para `http://localhost:8000`, refatoração das rotas/páginas da Arena e integração do fallback de VODs no `TwitchPlayer`.
