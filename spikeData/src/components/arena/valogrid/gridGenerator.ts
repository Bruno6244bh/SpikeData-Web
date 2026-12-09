import type {
  FreeDifficulty,
  GameMode,
  GeneratedBoard,
  LegendCategory,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import { buildLegendCategories, indexPlayersByOrg } from "./categories";

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr: string): () => number {
  let state = hashString(seedStr);
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getTodaySeed(): string {
  // Reinicia sempre às 00:00 BRT (UTC-3) para todos os usuários
  const brtNow = new Date(Date.now() - 3 * 60 * 60 * 1000);
  const y = brtNow.getUTCFullYear();
  const m = String(brtNow.getUTCMonth() + 1).padStart(2, "0");
  const d = String(brtNow.getUTCDate()).padStart(2, "0");
  return `DAILY-${y}-${m}-${d}`;
}

export function getRandomSeed(): string {
  return `VCT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function areCategoriesCompatible(
  catA: LegendCategory,
  catB: LegendCategory
): boolean {
  if (catA.id === catB.id) return false;
  if (catA.family === catB.family && !catA.allowSameFamilyIntersection) return false;
  if (catA.family === "ROLE" && catB.family === "ROLE") return false;
  if (catA.mutuallyExclusiveFamilies?.includes(catB.family)) return false;
  if (catB.mutuallyExclusiveFamilies?.includes(catA.family)) return false;
  return true;
}

/** Map que calcula o valor na primeira consulta e o reaproveita depois. */
class LazyMap<K, V> {
  private readonly values = new Map<K, V>();
  private readonly compute: (key: K) => V;
  constructor(compute: (key: K) => V) {
    this.compute = compute;
  }
  get(key: K): V {
    if (this.values.has(key)) return this.values.get(key) as V;
    const value = this.compute(key);
    this.values.set(key, value);
    return value;
  }
}

function buildValidMatrix(
  rows: [LegendCategory, LegendCategory, LegendCategory],
  cols: [LegendCategory, LegendCategory, LegendCategory],
  catPlayers: LazyMap<string, ValoGridPlayer[]>,
  catIds: LazyMap<string, Set<string>>
): { matrix: ValoGridPlayer[][][]; total: number; valid: boolean } {
  const matrix: ValoGridPlayer[][][] = [[], [], []];
  let total = 0;

  for (let r = 0; r < 3; r++) {
    const rList = catPlayers.get(rows[r].id) ?? [];
    for (let c = 0; c < 3; c++) {
      if (!areCategoriesCompatible(rows[r], cols[c])) {
        return { matrix, total: 0, valid: false };
      }
      const cSet = catIds.get(cols[c].id);
      const matches = cSet ? rList.filter((p) => cSet.has(p.id)) : [];
      if (matches.length === 0) {
        return { matrix, total: 0, valid: false };
      }
      matrix[r][c] = matches;
      total += matches.length;
    }
  }

  // Garante existência de 9 jogadores distintos (matching guloso)
  const cellsOrder = [0, 1, 2]
    .flatMap((r) => [0, 1, 2].map((c) => ({ r, c, count: matrix[r][c].length })))
    .sort((a, b) => a.count - b.count);

  const used = new Set<string>();
  for (const cell of cellsOrder) {
    const pick = matrix[cell.r][cell.c].find((p) => !used.has(p.id));
    if (!pick) return { matrix, total: 0, valid: false };
    used.add(pick.id);
  }

  return { matrix, total, valid: true };
}

export function generateTacticalGrid(params: {
  mode: GameMode;
  seed?: string;
  players: ValoGridPlayer[];
  orgs: ValoGridOrganization[];
  language?: "en" | "pt";
}): GeneratedBoard {
  const { mode, players, orgs, language = "pt" } = params;
  const seed = params.seed ?? (mode === "DAILY" ? getTodaySeed() : getRandomSeed());
  const rng = createRng(seed);
  const allCategories = buildLegendCategories(players, orgs, language);

  // Jogadores e sets por categoria, calculados sob demanda e uma única vez: um tabuleiro válido
  // costuma sair nas primeiras tentativas e só toca poucas das centenas de categorias.
  const categoryById = new Map(allCategories.map((c) => [c.id, c]));
  const playersByOrg = indexPlayersByOrg(players);
  const catPlayers = new LazyMap<string, ValoGridPlayer[]>((id) => {
    const cat = categoryById.get(id);
    if (!cat) return [];
    // Categoria de org = "jogou pela org": usa o índice em vez de testar todos os jogadores.
    if (cat.family === "ORG" && cat.orgId) return playersByOrg.get(cat.orgId) ?? [];
    return players.filter((p) => cat.match(p));
  });
  const catIds = new LazyMap<string, Set<string>>(
    (id) => new Set((catPlayers.get(id) ?? []).map((p) => p.id))
  );

  const maxAttempts = 400;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const pool = shuffleWithRng(allCategories, rng);
    if (pool.length < 6) break;

    const rows = [pool[0], pool[1], pool[2]] as [LegendCategory, LegendCategory, LegendCategory];
    const cols = [pool[3], pool[4], pool[5]] as [LegendCategory, LegendCategory, LegendCategory];

    const check = buildValidMatrix(rows, cols, catPlayers, catIds);
    if (check.valid) {
      return {
        seed,
        mode,
        rows,
        cols,
        validPlayersByCell: check.matrix,
        totalPossibleCombinations: check.total,
      };
    }
  }

  // Fallback seguro e limitado: usa apenas as top 14 categorias mais populadas (nunca trava a UI)
  const topCats = [...allCategories]
    .sort((a, b) => (catPlayers.get(b.id)?.length ?? 0) - (catPlayers.get(a.id)?.length ?? 0))
    .slice(0, 14);
  const n = topCats.length;
  let checks = 0;
  const maxFallbackChecks = 2000;
  for (let i = 0; i < n && checks < maxFallbackChecks; i++) {
    for (let j = i + 1; j < n && checks < maxFallbackChecks; j++) {
      for (let k = j + 1; k < n && checks < maxFallbackChecks; k++) {
        const rows = [topCats[i], topCats[j], topCats[k]] as [
          LegendCategory,
          LegendCategory,
          LegendCategory,
        ];
        const rest = topCats.filter((_, idx) => idx !== i && idx !== j && idx !== k);
        for (let a = 0; a < rest.length && checks < maxFallbackChecks; a++) {
          for (let b = a + 1; b < rest.length && checks < maxFallbackChecks; b++) {
            for (let c = b + 1; c < rest.length && checks < maxFallbackChecks; c++) {
              checks++;
              const cols = [rest[a], rest[b], rest[c]] as [
                LegendCategory,
                LegendCategory,
                LegendCategory,
              ];
              const check = buildValidMatrix(rows, cols, catPlayers, catIds);
              if (check.valid) {
                return {
                  seed,
                  mode,
                  rows,
                  cols,
                  validPlayersByCell: check.matrix,
                  totalPossibleCombinations: check.total,
                };
              }
            }
          }
        }
      }
    }
  }

  const fallbackCats = allCategories.slice(0, 6);
  const rows = [fallbackCats[0], fallbackCats[1], fallbackCats[2]] as [
    LegendCategory,
    LegendCategory,
    LegendCategory,
  ];
  const cols = [fallbackCats[3], fallbackCats[4], fallbackCats[5]] as [
    LegendCategory,
    LegendCategory,
    LegendCategory,
  ];
  const matrix = [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => players.filter((p) => rows[r]?.match(p) && cols[c]?.match(p)))
  );

  return {
    seed,
    mode,
    rows,
    cols,
    validPlayersByCell: matrix,
    totalPossibleCombinations: matrix.flat().reduce((acc, list) => acc + list.length, 0),
  };
}

const FREE_DIFFICULTY_BOUNDS: Record<FreeDifficulty, { min: number; max: number }> = {
  EASY: { min: 7, max: Infinity },    // somente 50 pts
  MEDIUM: { min: 3, max: Infinity },  // 50 / 75 pts
  HARD: { min: 1, max: 6 },           // 75 / 100 pts
  EXTREME: { min: 1, max: 2 },        // somente 100 pts
};

function selectStrictVctPlayers(players: ValoGridPlayer[]): ValoGridPlayer[] {
  const vct = players.filter((p) => Boolean(p.isVctTier1));
  return vct.length >= 9 ? vct : players;
}

/**
 * Monta um tabuleiro do Modo Livre a partir dos 6 IDs sorteados pelo catálogo do backend.
 * Retorna null se alguma categoria não existir no pool local (acionando o fallback local).
 */
export function hydrateFreeBoardFromIds(params: {
  rowIds: string[];
  colIds: string[];
  seed: string;
  difficulty: FreeDifficulty;
  players: ValoGridPlayer[];
  orgs: ValoGridOrganization[];
  language?: "en" | "pt";
}): GeneratedBoard | null {
  const { rowIds, colIds, seed, difficulty, orgs, language = "pt" } = params;
  if (rowIds.length !== 3 || colIds.length !== 3) return null;

  const strictPlayers = selectStrictVctPlayers(params.players);
  const allCategories = buildLegendCategories(strictPlayers, orgs, language, true);
  const byId = new Map(allCategories.map((c) => [c.id, c]));

  const rows = rowIds.map((id) => byId.get(id));
  const cols = colIds.map((id) => byId.get(id));
  if (rows.some((c) => !c) || cols.some((c) => !c)) return null;

  const typedRows = rows as [LegendCategory, LegendCategory, LegendCategory];
  const typedCols = cols as [LegendCategory, LegendCategory, LegendCategory];

  const playersByOrg = indexPlayersByOrg(strictPlayers);
  const catPlayers = new LazyMap<string, ValoGridPlayer[]>((id) => {
    const cat = byId.get(id);
    if (!cat) return [];
    if (cat.family === "ORG" && cat.orgId) return playersByOrg.get(cat.orgId) ?? [];
    return strictPlayers.filter((p) => cat.match(p));
  });
  const catIds = new LazyMap<string, Set<string>>(
    (id) => new Set((catPlayers.get(id) ?? []).map((p) => p.id))
  );

  const check = buildValidMatrix(typedRows, typedCols, catPlayers, catIds);
  if (!check.valid) return null;

  return {
    seed,
    mode: "FREE",
    difficulty,
    rows: typedRows,
    cols: typedCols,
    validPlayersByCell: check.matrix,
    totalPossibleCombinations: check.total,
  };
}

/**
 * Fallback local guiado por grafo para o Modo Livre: pré-filtra apenas arestas compatíveis
 * dentro da faixa da dificuldade escolhida e sorteia um K_{3,3} válido em poucos milissegundos.
 */
export function generateFreeGrid(params: {
  difficulty: FreeDifficulty;
  seed?: string;
  players: ValoGridPlayer[];
  orgs: ValoGridOrganization[];
  language?: "en" | "pt";
}): GeneratedBoard {
  const { difficulty, orgs, language = "pt" } = params;
  const seed = params.seed ?? `FREE-${difficulty}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const rng = createRng(seed);
  const strictPlayers = selectStrictVctPlayers(params.players);
  const allCategories = buildLegendCategories(strictPlayers, orgs, language, true);

  const categoryById = new Map(allCategories.map((c) => [c.id, c]));
  const playersByOrg = indexPlayersByOrg(strictPlayers);
  const catPlayers = new LazyMap<string, ValoGridPlayer[]>((id) => {
    const cat = categoryById.get(id);
    if (!cat) return [];
    if (cat.family === "ORG" && cat.orgId) return playersByOrg.get(cat.orgId) ?? [];
    return strictPlayers.filter((p) => cat.match(p));
  });
  const catIds = new LazyMap<string, Set<string>>(
    (id) => new Set((catPlayers.get(id) ?? []).map((p) => p.id))
  );

  const { min, max } = FREE_DIFFICULTY_BOUNDS[difficulty];
  const n = allCategories.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  const adjSet: Set<number>[] = Array.from({ length: n }, () => new Set<number>());

  for (let i = 0; i < n; i++) {
    const a = allCategories[i];
    const aList = catPlayers.get(a.id) ?? [];
    for (let j = i + 1; j < n; j++) {
      const b = allCategories[j];
      if (!areCategoriesCompatible(a, b)) continue;
      const bSet = catIds.get(b.id);
      if (!bSet) continue;
      let count = 0;
      for (let k = 0; k < aList.length; k++) {
        if (bSet.has(aList[k].id)) count++;
      }
      if (count >= min && count <= max) {
        adj[i].push(j);
        adj[j].push(i);
        adjSet[i].add(j);
        adjSet[j].add(i);
      }
    }
  }

  const active = [];
  for (let i = 0; i < n; i++) {
    if (adj[i].length >= 3) active.push(i);
  }

  const maxAttempts = 800;
  for (let attempt = 0; attempt < maxAttempts && active.length >= 6; attempt++) {
    const u = active[Math.floor(rng() * active.length)];
    const uNeighbors = adj[u];
    const x = uNeighbors[Math.floor(rng() * uNeighbors.length)];
    const xNeighbors = adj[x];
    if (xNeighbors.length < 3) continue;

    const v = xNeighbors[Math.floor(rng() * xNeighbors.length)];
    if (v === u) continue;
    const commonUV = uNeighbors.filter((nb) => adjSet[v].has(nb));
    if (commonUV.length < 3) continue;

    const w = xNeighbors[Math.floor(rng() * xNeighbors.length)];
    if (w === u || w === v) continue;
    const commonUVW = commonUV.filter((nb) => adjSet[w].has(nb));
    if (commonUVW.length < 3) continue;

    const pickedCols = shuffleWithRng(commonUVW, rng).slice(0, 3);
    const rows = [allCategories[u], allCategories[v], allCategories[w]] as [
      LegendCategory,
      LegendCategory,
      LegendCategory,
    ];
    const cols = [
      allCategories[pickedCols[0]],
      allCategories[pickedCols[1]],
      allCategories[pickedCols[2]],
    ] as [LegendCategory, LegendCategory, LegendCategory];

    const check = buildValidMatrix(rows, cols, catPlayers, catIds);
    if (check.valid) {
      return {
        seed,
        mode: "FREE",
        difficulty,
        rows,
        cols,
        validPlayersByCell: check.matrix,
        totalPossibleCombinations: check.total,
      };
    }
  }

  // Último fallback seguro caso o pool offline seja muito pequeno (ex.: demo de 12 jogadores)
  return {
    ...generateTacticalGrid({
      mode: "FREE",
      seed,
      players: strictPlayers,
      orgs,
      language,
    }),
    mode: "FREE",
    difficulty,
  };
}
