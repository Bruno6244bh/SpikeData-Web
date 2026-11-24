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

## Changelog

### v1.01 — 2026-11-24
- **Logo & Favicon**: Atualizados [`index.html`](./index.html) e [`Navbar.tsx`](./src/components/layout/Navbar.tsx) para exibir o logo oficial do SpikeData (`/logo.png` e `/favicon.png`) em vez do ícone SVG roxo padrão do Vite (`/favicon.svg`).
- **Ambiente Local (`.env`)**: Configurado `VITE_BACKEND_URL=http://localhost:8000` (mantendo a URL de produção comentada para retorno rápido).
- **Arena (Minigames)**: Refatoração completa da Arena em páginas e rotas dedicadas (`ValoGridPage`, `GuessPlayerPage`, `GuessOrgPage`, `PickemPage`, `FantasyPage`), novos hooks em [`useArena.ts`](./src/api/hooks/useArena.ts) e tipos em [`src/types/arena.ts`](./src/types/arena.ts), removendo componentes legados (`ArenaBottomBand`, `ArenaCountdown`, `ArenaDock`, `ArenaLiveFeed`, `ArenaTopRail`).
- **Twitch Player & Fallback**: Atualizados [`useTwitchLiveChannels.ts`](./src/api/hooks/useTwitchLiveChannels.ts) e [`TwitchPlayer.tsx`](./src/components/shared/TwitchPlayer.tsx) para exibir VODs recentes via `/api/v1/streams/fallback` quando os canais oficiais estiverem offline.
- **Documentação**: Criação deste `README.md` e do [`DOCS.md`](./DOCS.md) com regra obrigatória de atualização do Changelog.
