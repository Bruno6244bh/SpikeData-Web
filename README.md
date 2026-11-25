# SpikeData Web

Frontend web do ecossistema **SpikeData** — plataforma de análise estatística competitiva de **VALORANT** (VCT, Masters, Champions), com agenda de partidas, rankings de jogadores, composições, mapas, patch notes e minigames interativos (**Arena**).

> **Regra obrigatória de manutenção:** Toda alteração, correção ou nova implementação neste repositório **deve** ser registrada na seção **Changelog** deste `README.md` e refletida no arquivo de documentação técnica [`DOCS.md`](./DOCS.md).

---

## Visão Geral

- **Hub de Visão Geral (`/`)**: Faixa de agenda (`AO VIVO`, `HOJE`, `AMANHÃ`, `COMPLETAS`), player integrado da Twitch com fallback automático para VODs quando offline, destaques semanais (*Player da Semana*, *Agente Mais Jogado*, *Mapa Mais Jogado*), campeonatos e rankings.
- **Estatísticas Competitivas**: Páginas dedicadas para **Agentes**, **Comps**, **Mapas**, **Patches**, **Jogadores** (`/players/:id`) e **Partidas**.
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
npm run dev      # Inicia o servidor Vite em http://localhost:3000
npm run build    # Type-check (tsc -b) + build de produção em dist/
npm run lint     # Verificação estática com oxlint
```

Para detalhes completos de arquitetura, rotas, hooks e componentes, consulte [`DOCS.md`](./DOCS.md).

---

## To-Do

### Arena
- [ ] **ValoGrid — Categoria `PRIOR_ESPORT` (ex-CS / ex-Overwatch):** Adicionar coluna/tabela auxiliar para metadados externos ao VLR.gg (não coletados pelo scraper atual) e reabilitar a categoria no gerador de tabuleiros.

---

## Changelog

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
