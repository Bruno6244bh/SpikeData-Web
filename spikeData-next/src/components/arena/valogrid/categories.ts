import type {
  LegendCategory,
  RegionId,
  RoleId,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import { ROLE_COLORS } from "@/lib/constants";

const REGION_META: Record<RegionId, { label: string; color: string }> = {
  AMERICAS: { label: "VCT Americas", color: "#ff4655" },
  EMEA: { label: "VCT EMEA", color: "#00d4aa" },
  PACIFIC: { label: "VCT Pacific", color: "#38bdf8" },
  CN: { label: "VCT China", color: "#f5a623" },
};

const ROLE_META: Record<RoleId, { color: string }> = {
  Duelista: { color: ROLE_COLORS.Duelist },
  Controlador: { color: ROLE_COLORS.Controller },
  Iniciador: { color: ROLE_COLORS.Initiator },
  Sentinela: { color: ROLE_COLORS.Sentinel },
  Flex: { color: "#e2e5ef" },
};

const ROLE_LABELS_EN: Record<RoleId, string> = {
  Duelista: "Duelist",
  Controlador: "Controller",
  Iniciador: "Initiator",
  Sentinela: "Sentinel",
  Flex: "Flex",
};

/**
 * Jogadores de cada org, em uma única passada (ordem original preservada).
 * Evita filtrar todos os jogadores uma vez por org.
 */
export function indexPlayersByOrg(players: ValoGridPlayer[]): Map<string, ValoGridPlayer[]> {
  const index = new Map<string, ValoGridPlayer[]>();
  for (const p of players) {
    for (let i = 0; i < p.orgs.length; i++) {
      const orgId = p.orgs[i];
      if (p.orgs.indexOf(orgId) !== i) continue; // org repetida no mesmo jogador conta uma vez
      const list = index.get(orgId);
      if (list) list.push(p);
      else index.set(orgId, [p]);
    }
  }
  return index;
}

// As categorias só dependem de (players, orgs, idioma): o tabuleiro e a troca de idioma da
// página pedem as mesmas, então guardamos o resultado por referência dos dados.
const categoryCache = new WeakMap<
  ValoGridPlayer[],
  { orgs: ValoGridOrganization[]; byKey: Map<string, LegendCategory[]> }
>();

export function buildLegendCategories(
  players: ValoGridPlayer[],
  orgs: ValoGridOrganization[],
  language: "en" | "pt" = "pt",
  strictVctOnly = false
): LegendCategory[] {
  const cacheKey = `${language}:${strictVctOnly ? "vct" : "all"}`;
  const cached = categoryCache.get(players);
  if (cached && cached.orgs === orgs) {
    const hit = cached.byKey.get(cacheKey);
    if (hit) return hit;
  }
  const built = computeLegendCategories(players, orgs, language, strictVctOnly);
  if (cached && cached.orgs === orgs) cached.byKey.set(cacheKey, built);
  else categoryCache.set(players, { orgs, byKey: new Map([[cacheKey, built]]) });
  return built;
}

function computeLegendCategories(
  players: ValoGridPlayer[],
  orgs: ValoGridOrganization[],
  language: "en" | "pt",
  strictVctOnly: boolean
): LegendCategory[] {
  const isEn = language === "en";
  const categories: LegendCategory[] = [];

  // 1. Organizações: no Modo Livre usa estritamente orgs VCT Tier 1 (2021–2027); no Diário mantém elegibilidade padrão.
  const hasStrictVct = strictVctOnly && orgs.some((o) => Boolean(o.isVctTier1));
  const hasEligibility = orgs.some((o) => Boolean(o.eligibility));
  const eligibleOrgs = hasStrictVct
    ? orgs.filter((o) => Boolean(o.isVctTier1))
    : hasEligibility
      ? orgs.filter(
          (o) =>
            o.eligibility === "FRANCHISE" ||
            o.eligibility === "MASTERS_21_22" ||
            o.eligibility === "BOTH"
        )
      : orgs;

  const playersByOrg = indexPlayersByOrg(players);
  const orgCounts = eligibleOrgs
    .map((org) => ({
      org,
      count: playersByOrg.get(org.id)?.length ?? 0,
    }))
    .filter((item) => item.count >= 2)
    .sort((a, b) => b.count - a.count);

  for (const { org } of orgCounts) {
    categories.push({
      id: `org_${org.id}`,
      family: "ORG",
      title: org.name,
      subtitle: isEn ? `Played for ${org.shortName}` : `Atuou pela ${org.shortName}`,
      tagLabel: "ORG",
      badgeText: org.shortName,
      accentColor: org.accentColor || "#ff4655",
      orgId: org.id,
      allowSameFamilyIntersection: true,
      match: (p) => p.orgs.includes(org.id),
    });
  }

  // 2. Regiões
  for (const [regId, meta] of Object.entries(REGION_META) as [RegionId, { label: string; color: string }][]) {
    const count = players.filter((p) => p.regions.includes(regId)).length;
    if (count < 2) continue;
    categories.push({
      id: `region_${regId}`,
      family: "REGION",
      title: meta.label,
      subtitle: isEn ? `Competed in ${regId}` : `Competiu na liga ${regId}`,
      tagLabel: isEn ? "LEAGUE" : "LIGA",
      badgeText: regId,
      accentColor: meta.color,
      allowSameFamilyIntersection: true,
      match: (p) => p.regions.includes(regId),
    });
  }

  // 3. Funções
  for (const [roleId, meta] of Object.entries(ROLE_META) as [RoleId, { color: string }][]) {
    const count = players.filter((p) => p.roles.includes(roleId)).length;
    if (count < 2) continue;
    const displayRole = isEn ? ROLE_LABELS_EN[roleId] : roleId;
    categories.push({
      id: `role_${roleId}`,
      family: "ROLE",
      title: displayRole,
      subtitle: isEn ? `Primary role: ${displayRole}` : `Função principal: ${roleId}`,
      tagLabel: isEn ? "ROLE" : "FUNÇÃO",
      badgeText: displayRole.slice(0, 4).toUpperCase(),
      accentColor: meta.color,
      roleId,
      allowSameFamilyIntersection: false,
      match: (p) => p.roles.includes(roleId),
    });
  }

  // 4. Nacionalidades mais frequentes
  const countryCounts = new Map<string, { name: string; count: number }>();
  for (const p of players) {
    if (!p.countryCode || p.countryCode === "XX") continue;
    const prev = countryCounts.get(p.countryCode);
    countryCounts.set(p.countryCode, {
      name: p.nationality,
      count: (prev?.count ?? 0) + 1,
    });
  }
  const minNatCount = players.length > 100 ? 8 : 2;
  const topCountries = [...countryCounts.entries()]
    .filter(([, info]) => info.count >= minNatCount)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 24);
  for (const [code, info] of topCountries) {
    categories.push({
      id: `nat_${code}`,
      family: "NATIONALITY",
      title: info.name,
      subtitle: isEn ? `Nationality: ${info.name}` : `Nacionalidade: ${info.name}`,
      tagLabel: isEn ? "NATION" : "NAÇÃO",
      badgeText: code,
      accentColor: "#38bdf8",
      countryCode: code,
      allowSameFamilyIntersection: false,
      match: (p) => p.countryCode === code,
    });
  }

  // 5. Agentes assinatura mais populares
  const agentCounts = new Map<string, number>();
  for (const p of players) {
    for (const agent of p.signatureAgents) {
      agentCounts.set(agent, (agentCounts.get(agent) ?? 0) + 1);
    }
  }
  const topAgents = [...agentCounts.entries()]
    .filter(([, cnt]) => cnt >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  for (const [agent] of topAgents) {
    categories.push({
      id: `agent_${agent}`,
      family: "AGENT",
      title: agent,
      subtitle: isEn ? `Signature: ${agent}` : `Assinatura com ${agent}`,
      tagLabel: isEn ? "AGENT" : "AGENTE",
      badgeText: agent.slice(0, 5).toUpperCase(),
      accentColor: "#f59e0b",
      allowSameFamilyIntersection: true,
      match: (p) => p.signatureAgents.includes(agent),
    });
  }

  // 6. Títulos / IGL / Stats
  if (players.filter((p) => p.isIGL).length >= 2) {
    categories.push({
      id: "igl",
      family: "IGL",
      title: isEn ? "Captain / IGL" : "Capitão / IGL",
      subtitle: isEn ? "Led roster as IGL" : "Liderou elenco como IGL",
      tagLabel: "IGL",
      badgeText: "IGL",
      accentColor: "#f5a623",
      allowSameFamilyIntersection: false,
      match: (p) => p.isIGL,
    });
  }

  if (players.filter((p) => p.achievements.includes("CHAMPIONS_WINNER")).length >= 2) {
    categories.push({
      id: "champions_win",
      family: "CHAMPIONS_WIN",
      title: isEn ? "Champions Winner" : "Campeão Champions",
      subtitle: isEn ? "Won VALORANT Champions" : "Venceu um VALORANT Champions",
      tagLabel: "WORLD",
      badgeText: "CHAMP",
      accentColor: "#f59e0b",
      allowSameFamilyIntersection: false,
      match: (p) => p.achievements.includes("CHAMPIONS_WINNER"),
    });
  }

  if (players.filter((p) => p.achievements.includes("MASTERS_WINNER")).length >= 2) {
    categories.push({
      id: "masters_win",
      family: "MASTERS_WIN",
      title: isEn ? "Masters Winner" : "Campeão Masters",
      subtitle: isEn ? "Won Masters or LOCK//IN" : "Venceu Masters ou LOCK//IN",
      tagLabel: "MASTERS",
      badgeText: "MSTR",
      accentColor: "#ff4655",
      allowSameFamilyIntersection: false,
      match: (p) => p.achievements.includes("MASTERS_WINNER"),
    });
  }

  if (players.filter((p) => p.achievements.includes("REGIONAL_WINNER")).length >= 2) {
    categories.push({
      id: "regional_win",
      family: "ASCENSION_REGIONAL_WIN",
      title: isEn ? "Regional Champion" : "Campeão Regional",
      subtitle: isEn ? "Won Stage / Kickoff / Ascension" : "Venceu Stage / Kickoff / Ascension",
      tagLabel: isEn ? "TITLE" : "TÍTULO",
      badgeText: "REG",
      accentColor: "#00d4aa",
      allowSameFamilyIntersection: false,
      match: (p) =>
        p.achievements.includes("REGIONAL_WINNER") || p.achievements.includes("ASCENSION_WINNER"),
    });
  }

  if (players.filter((p) => p.orgs.length >= 2).length >= 2) {
    categories.push({
      id: "journeyman",
      family: "JOURNEYMAN_3ORGS",
      title: "Multi-Orgs (2+)",
      subtitle: isEn ? "Played for 2 or more organizations" : "Atuou por 2 ou mais organizações",
      tagLabel: isEn ? "CAREER" : "CARREIRA",
      badgeText: "2+ ORGS",
      accentColor: "#38bdf8",
      allowSameFamilyIntersection: false,
      match: (p) => p.orgs.length >= 2,
    });
  }

  // 7. Veteranos 2021 vs Era Franquias
  if (players.filter((p) => p.playedIn2021).length >= 3) {
    categories.push({
      id: "veteran_2021",
      family: "VETERAN_2021",
      title: isEn ? "2021 Veteran" : "Veterano 2021",
      subtitle: isEn ? "Competed in VCT 2021" : "Competiu no cenário em 2021",
      tagLabel: isEn ? "ERA" : "ERA",
      badgeText: "2021",
      accentColor: "#f59e0b",
      allowSameFamilyIntersection: false,
      mutuallyExclusiveFamilies: ["ROOKIE_FRANCHISE"],
      match: (p) => p.playedIn2021,
    });
  }

  if (players.filter((p) => p.debutEra === "FRANCHISE").length >= 4) {
    categories.push({
      id: "era_franchise",
      family: "ROOKIE_FRANCHISE",
      title: isEn ? "Franchise Era (2023+)" : "Era Franquias (2023+)",
      subtitle: isEn ? "Debuted in Partnership Era" : "Estreou na Era das Franquias",
      tagLabel: isEn ? "ERA" : "ERA",
      badgeText: "2023+",
      accentColor: "#00d4aa",
      allowSameFamilyIntersection: false,
      mutuallyExclusiveFamilies: ["VETERAN_2021"],
      match: (p) => p.debutEra === "FRANCHISE",
    });
  }

  // 8. Companheiros de equipe (apenas jogadores com títulos de Regional, LOCK//IN, Masters ou Champions)
  const titledHandles = new Set(
    players
      .filter((p) =>
        p.achievements.some(
          (a) =>
            a === "CHAMPIONS_WINNER" ||
            a === "MASTERS_WINNER" ||
            a === "REGIONAL_WINNER"
        )
      )
      .map((p) => p.handle)
  );
  const teammateCounts = new Map<string, number>();
  for (const p of players) {
    for (const mate of p.notableTeammates) {
      if (!titledHandles.has(mate)) continue;
      teammateCounts.set(mate, (teammateCounts.get(mate) ?? 0) + 1);
    }
  }
  const topTeammates = [...teammateCounts.entries()]
    .filter(([, cnt]) => cnt >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16);
  for (const [mate] of topTeammates) {
    categories.push({
      id: `mate_${mate.toLowerCase()}`,
      family: "TEAMMATE",
      title: isEn ? `Teammate: ${mate}` : `Jogou com ${mate}`,
      subtitle: isEn ? `Shared a roster with ${mate}` : `Dividiu elenco com ${mate}`,
      tagLabel: isEn ? "DUO" : "ELENCO",
      badgeText: mate.slice(0, 6).toUpperCase(),
      accentColor: "#b39ddb",
      allowSameFamilyIntersection: false,
      match: (p) => p.notableTeammates.includes(mate),
    });
  }

  // 9. Estatísticas de carreira (ACS / K/D / HS%)
  if (players.filter((p) => p.stats.acs >= 225).length >= 4) {
    categories.push({
      id: "stat_acs_225",
      family: "MVP",
      title: "ACS 225+",
      subtitle: isEn ? "Career average ACS ≥ 225" : "Média de ACS na carreira ≥ 225",
      tagLabel: "STATS",
      badgeText: "225+ ACS",
      accentColor: "#ff4655",
      allowSameFamilyIntersection: true,
      match: (p) => p.stats.acs >= 225,
    });
  }

  if (players.filter((p) => p.stats.kd >= 1.15).length >= 4) {
    categories.push({
      id: "stat_kd_115",
      family: "MVP",
      title: "K/D 1.15+",
      subtitle: isEn ? "Career average K/D ≥ 1.15" : "K/D médio na carreira ≥ 1.15",
      tagLabel: "STATS",
      badgeText: "1.15+ KD",
      accentColor: "#10b981",
      allowSameFamilyIntersection: true,
      match: (p) => p.stats.kd >= 1.15,
    });
  }

  if (players.filter((p) => p.stats.hs >= 26).length >= 4) {
    categories.push({
      id: "stat_hs_26",
      family: "MVP",
      title: "HS 26%+",
      subtitle: isEn ? "Career headshot rate ≥ 26%" : "Taxa de Headshot na carreira ≥ 26%",
      tagLabel: "STATS",
      badgeText: "26%+ HS",
      accentColor: "#38bdf8",
      allowSameFamilyIntersection: true,
      match: (p) => p.stats.hs >= 26,
    });
  }

  return categories;
}
