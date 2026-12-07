# SpikeData Web (SpikeData / SpikeArena)

Frontend web do ecossistema **SpikeData** — plataforma de análise estatística competitiva de **VALORANT** (VCT, Masters, Champions), com agenda de partidas, rankings de jogadores, composições, mapas, patch notes e minigames interativos (**Arena**).

> **Regra obrigatória de manutenção:** Toda alteração, correção ou nova implementação neste repositório **deve** ser registrada na seção **Changelog** deste `README.md` e refletida no arquivo de documentação técnica [`DOCS.md`](./DOCS.md).

---

## Visão Geral

- **Hub de Visão Geral (`/`)**: Faixa de agenda (`AO VIVO`, `HOJE`, `AMANHÃ`, `COMPLETAS`), player integrado da Twitch com fallback automático para VODs quando offline, destaques semanais (*Player da Semana*, *Agente Mais Jogado*, *Mapa Mais Jogado*), campeonatos e rankings.
- **Central Competitiva VCT (`VCT ▾`)**: Menu dropdown e sub-navegação rápida (`VctSubNav`) ligando **Jogadores** (`/players`), **Times** (`/teams` & `/teams/:id` com Raio-X de Picks & Vetos), **Partidas** (`/matches` & `/matches/:id` com scoreboard e predição pré-jogo) e **Torneios** (`/tournaments` & `/tournaments/:id` com timeline, tabelas de grupos/Swiss e chaveamento).
- **Estatísticas Competitivas**: Páginas dedicadas para **Agentes**, **Comps**, **Mapas** e **Patches**.
- **Arena (`/arena/*`)**: Hub de minigames diários conectados à API (`ValoGrid`, `Guess Player`, `Guess Org`, `Daily Pick'em`, `Fantasy`).
- **Suporte Bilíngue (EN / PT)** e alternância de fonte de dados (`DataSourceContext`).

---

## Stack Tecnológica

- **Framework**: React 19 + TypeScript 6
- **Build & Dev Server**: Vite 8 (com proxy `/api` e `/media` em `vite.config.ts`)
- **Estilização**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Roteamento**: `react-router-dom` v7
- **Fetching & Cache**: `@tanstack/react-query` v5 + `axios`
- **Gráficos & Ícones**: `recharts` v3, `lucide-react`
- **Linting**: `oxlint`

---

## Instalação e Execução

### 1. Variáveis de Ambiente (`.env`)
Copie `.env.example` para `.env`:
```env
VITE_BACKEND_URL=http://localhost:8000
VITE_API_KEY=seu_api_key
```
> O `vite.config.ts` encaminha `/api/*` e `/media/*` para `VITE_BACKEND_URL`, evitando problemas de CORS em desenvolvimento.

### 2. Comandos
```cmd
npm install
npm run dev       # Inicia o SpikeArena (versão principal) em http://localhost:3000
npm run dev:data  # Inicia o SpikeData (versão paralela) em http://localhost:3001
npm run build     # Type-check + build de produção do SpikeArena (spikeArena/dist)
npm run build:all # Build de produção de ambos os sites
npm run lint:all  # Verificação estática com oxlint nos dois sites
npm run test:all  # Testes unitários nos dois sites
```

Para detalhes completos de arquitetura, rotas, hooks e componentes, consulte [`DOCS.md`](./DOCS.md).

---

## Changelog

### v2.03 — 2026-12-06
- **SpikeArena — Fotos e logos nas buscas**: os dropdowns de `Guess Player`, `Guess Org`, `Guess Career` e `ValoGrid` mostram a foto do jogador ou o logo da organização (os palpites já feitos também). Novos componentes `EntityThumb` e `SearchCombobox` (busca única com navegação por teclado) e `CandidateSearch` (filtro dos jogos de adivinhação). As imagens dos jogos *Guess* dependem do campo `imageUrl` da API; sem ele aparecem silhueta/iniciais.

### v2.02 — 2026-12-03
- **SpikeArena — Destaque Central + Stream PiP + Footer limpo**:
  - Coluna central da Home (`HomeFeaturedGame`) passa a exibir o **Jogo do Dia** em rotação diária automática entre os 6 modos (`ValoGrid`, `Guess Player`, `Guess Org` e `Guess Career` jogáveis direto na Home; `Fantasy` e `Pick'em` com prévia e botão de gerenciamento).
  - `TwitchPlayer` movido para a base da coluna esquerda em 16:9 sem barras (`compactPip`), expandindo em modo Picture-in-Picture com as barras superior e inferior ao passar o mouse (`hover`), abaixo do `CombinedHomeLeaderboard`.
  - Removidos os contadores globais (`Partidas`, `Jogadores`, `Torneios`) do `Footer` do `spikeArena` (mantidos apenas no `spikeData`).

### v2.01 — 2026-12-03
- **SpikeArena — Home com Leaderboards (`OverviewPage` + `HomeLeaderboards` + `useCombinedLeaderboard`)**: Removidos os cards semanais (`PlayerOfTheWeek`, `TopAgentWeek`, `TopMapWeek`) e reorganizada a Home em 3 colunas alinhadas à altura do `TwitchPlayer`: à esquerda o **Ranking Geral** (soma de Pick'em Global + Fantasy Temporada), no centro o player da Twitch, e à direita dois containers divididos igualmente (50%/50%) para **Pick'em** e **Fantasy**.

### v2.00 — 2026-12-03
- **Separação em dois projetos independentes (`spikeArena/` e `spikeData/`)**: Criada a estrutura de workspaces na raiz com pastas isoladas para cada versão. O **SpikeArena** passa a ser o site principal (`npm run dev` na porta `3000`, `vercel.json` e `Dockerfile` padrão), mantendo o **SpikeData** preservado em paralelo (`npm run dev:data` na porta `3001`). Adicionado `docker-compose.yml` para subir ambos os containers simultaneamente.
- **SpikeArena — Navbar e Rotas**: Removidas as abas de Agentes, Comps, Mapas, VCT, Patches, Arena e a busca global; cada um dos 6 mini games (`Fantasy`, `Pick'em`, `ValoGrid`, `Guess Player`, `Guess Org`, `Guess Career`) ocupa um botão dedicado na barra superior. Mantidos o design, logo, `SpikeLoader`, `SpikeError`, autenticação e Home (`OverviewPage`).

### v1.04 — 2026-11-29
- **Chat de estatísticas (`/chat`)**: página em teste, sem link no menu. Usa `useChat` (Vercel AI SDK 7) com `POST /api/v1/chat`.
- **IDs internos**: elenco, vetos, composições e stats de partida chamados com ID interno enviam `id_type=internal`, para não trazer dados de outro time ou partida.
- **Qualidade**: testes com Vitest + MSW (`npm test`) e CI com lint, testes e build.

### v1.03 — 2026-11-26
- **Layout Global (Navbar VCT & Rodapé)**: Removido o botão `Overview` da barra superior (logo `SPIKEDATA` navega para `/`), removida a `HeroBar` do topo e migrados os contadores de base (`Partidas`, `Jogadores`, `Torneios`) para o [`Footer.tsx`](./src/components/layout/Footer.tsx) junto do copyright `SPIKEDATA © 2026 · TODOS OS DIREITOS RESERVADOS`. Adicionado menu dropdown **`VCT ▾`** em [`Navbar.tsx`](./src/components/layout/Navbar.tsx) e barra [`VctSubNav.tsx`](./src/components/layout/VctSubNav.tsx) ligando **Jogadores**, **Times**, **Partidas** e **Torneios**.
- **Hub de Jogadores (`/players`)**: Reformulada [`PlayersPage.tsx`](./src/pages/PlayersPage.tsx) com barra tática de descoberta (filtros por função, região, temporada/semana, ordenação por Rating 3.0/ACS/K-D/ADR e alternância entre Cards Visuais com time/agentes e Tabela), além de link da equipe atual em [`PlayerHeroHeader.tsx`](./src/components/players/PlayerHeroHeader.tsx).
- **Central de Times (`/teams` & `/teams/:id`)**: Adicionadas [`TeamsPage.tsx`](./src/pages/TeamsPage.tsx), [`TeamDetailPage.tsx`](./src/pages/TeamDetailPage.tsx) e [`useTeams.ts`](./src/api/hooks/useTeams.ts) com catálogo por liga (campanha W/L, win rate, troféus e prévia do elenco), perfil completo, **Raio-X de Picks & Vetos** (permaban, 1st pick favorito, Win Rate no Próprio Pick / Pick do Adversário / Decider e rounds ATK/DEF), composições mais usadas e partidas.
- **Central de Partidas & Predição (`/matches` & `/matches/:id`)**: Adicionadas [`MatchesPage.tsx`](./src/pages/MatchesPage.tsx), [`MatchDetailPage.tsx`](./src/pages/MatchDetailPage.tsx) e [`useMatches.ts`](./src/api/hooks/useMatches.ts) com scoreboard alinhado entre os dois times (`table-fixed` + `<colgroup>`), aba Geral e por Mapa, sequência de vetos para jogos concluídos e painel de **Predição de Picks & Bans + Placar/Vencedor** (4 pilares + elencos previstos + H2H) para confrontos futuros.
- **Central de Torneios (`/tournaments` & `/tournaments/:id`)**: Adicionadas [`TournamentsPage.tsx`](./src/pages/TournamentsPage.tsx), [`TournamentDetailPage.tsx`](./src/pages/TournamentDetailPage.tsx), [`TournamentBracketTree.tsx`](./src/components/tournaments/TournamentBracketTree.tsx), [`TournamentGroupStandings.tsx`](./src/components/tournaments/TournamentGroupStandings.tsx) e [`useTournaments.ts`](./src/api/hooks/useTournaments.ts) com **Timeline cronológica por ano**, separação limpa em 2 abas (**Playoffs (Bracket)** mostrando apenas o chaveamento `Upper`/`Losers`/`Grand Final` e **Fase de Grupos & Classificação** consolidando sub-etapas GSL `Opening`/`Winner's`/`Elimination`/`Decider` nas tabelas `Group A..D` e formatos suíços em `Swiss Stage`).

### v1.02 — 2026-11-25
- **ValoGrid & Autenticação API**: Configurado envio do header `X-API-Key` via `VITE_API_KEY` em [`client.ts`](./src/api/client.ts), timeout estendido e flag `isFallback` em [`useArena.ts`](./src/api/hooks/useArena.ts), banner de modo offline com botão de reconexão em [`ValoGridPage.tsx`](./src/pages/arena/ValoGridPage.tsx), ordenação por relevância na busca de jogadores em [`PlayerSearchModal.tsx`](./src/components/arena/valogrid/PlayerSearchModal.tsx), novas categorias baseadas na DB em [`categories.ts`](./src/components/arena/valogrid/categories.ts) e remoção de `priorEsport` / `PRIOR_ESPORT`.
- **ValoGrid — Otimização e Curadoria de Categorias**:
  - Pré-computação de interseções e fallback limitado em [`gridGenerator.ts`](./src/components/arena/valogrid/gridGenerator.ts) para evitar travamento com pools grandes.
  - Filtro de **Organizações** restrito às franquias VCT (2023–2026) e participantes de Masters/Champions (2021–2022) via `eligibility` em [`categories.ts`](./src/components/arena/valogrid/categories.ts) (e inferência automática de ligas/regiões na `SpikeData-API`).
  - Filtro de **"Jogou com X"** restrito a jogadores campeões (Regional, LOCK//IN, Masters ou Champions).

### v1.01 — 2026-11-24
- **Logo & Favicon**: Atualizados [`index.html`](./index.html) e [`Navbar.tsx`](./src/components/layout/Navbar.tsx) para exibir o logo oficial do SpikeData (`/logo.png` e `/favicon.png`) em vez do ícone SVG roxo padrão do Vite (`/favicon.svg`).
- **Ambiente Local (`.env`)**: Configurado `VITE_BACKEND_URL=http://localhost:8000` (mantendo a URL de produção comentada para retorno rápido).
- **Arena (Minigames)**: Refatoração completa da Arena em páginas e rotas dedicadas (`ValoGridPage`, `GuessPlayerPage`, `GuessOrgPage`, `PickemPage`, `FantasyPage`), novos hooks em [`useArena.ts`](./src/api/hooks/useArena.ts) e tipos em [`src/types/arena.ts`](./src/types/arena.ts), removendo componentes legados (`ArenaBottomBand`, `ArenaCountdown`, `ArenaDock`, `ArenaLiveFeed`, `ArenaTopRail`).
- **Twitch Player & Fallback**: Atualizados [`useTwitchLiveChannels.ts`](./src/api/hooks/useTwitchLiveChannels.ts) e [`TwitchPlayer.tsx`](./src/components/shared/TwitchPlayer.tsx) para exibir VODs recentes via `/api/v1/streams/fallback` quando os canais oficiais estiverem offline.
- **Documentação**: Criação deste `README.md` e do [`DOCS.md`](./DOCS.md) com regra obrigatória de atualização do Changelog.
