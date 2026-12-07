# Changelog — SpikeData-Web

Todas as alterações relevantes deste repositório serão documentadas neste arquivo.

## [2026-12-07] — Ficha do jogador no Adivinhe o Jogador

### Adicionado
- Ao fim do jogo, um card único mostra o jogador revelado, um resumo e a carreira ano a ano (times e títulos). Requer a API com `revealedAnswer.teams`/`titles`.

## [2026-12-04] — Migração Next.js (SSR + BFF) e Blindagem de Infraestrutura

### Adicionado
- Novos workspaces Next.js 15 (App Router + Tailwind CSS v4 + TypeScript) em paralelo aos apps Vite:
  - `spikeArena-next` (7 rotas + redirects `/arena/*` → `/*`).
  - `spikeData-next` (21 rotas, incluindo páginas de detalhes dinâmicas e streaming no `/chat`).
- Camada BFF server-only (`src/lib/server-api.ts`, `src/lib/bff-proxy.ts`, `src/app/api/[...path]/route.ts`, `src/app/media/[...path]/route.ts`):
  - Injeta `X-API-Key` exclusivamente no servidor (`BACKEND_API_KEY` + `BACKEND_INTERNAL_URL`).
  - Remove headers de infraestrutura (`server`, `x-powered-by`, `via`, `x-railway-*`, `x-supabase-*`).
  - Suporta streaming SSE sem buffering para `/api/v1/chat` e cache de borda para `/media/*`.
- Adaptador de roteamento `src/lib/router-compat.tsx` preservando 100% dos componentes, estilos e layout originais.
- Persistência de idioma via cookie no `LanguageContext` para evitar erros de hidratação no SSR.

### Alterado
- Removidas todas as menções a "Supabase", "PostgreSQL" e caminhos de endpoints internos na UI (`LiveDataBadge.tsx`, `translations.ts` e hooks de `DataSourceContext`) em `spikeArena`, `spikeData`, `spikeArena-next` e `spikeData-next`.
- Desabilitados sourcemaps de produção (`build.sourcemap: false` no Vite e `productionBrowserSourceMaps: false` no Next.js).
- `spikeArena-next/package.json` e `spikeData-next/package.json`: limpeza automática de `.next` antes de `dev` e `build` (evitando erro `EINVAL: readlink` no OneDrive/Windows) e habilitado `--turbopack` no `npm run dev`.

### Corrigido
- `spikeArena-next/next.config.ts` e `spikeData-next/next.config.ts`: CSP ajustada para habilitar `'unsafe-eval'` e omitir `upgrade-insecure-requests` / `HSTS` apenas em ambiente `dev` local (`http://localhost`), mantendo política estrita em produção (`NODE_ENV === "production"`).
