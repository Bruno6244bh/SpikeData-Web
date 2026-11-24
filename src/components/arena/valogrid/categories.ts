import type {
  LegendCategory,
  RegionId,
  RoleId,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";

const REGION_META: Record<RegionId, { label: string; color: string }> = {
  AMERICAS: { label: "VCT Americas", color: "#ff4655" },
  EMEA: { label: "VCT EMEA", color: "#00d4aa" },
  PACIFIC: { label: "VCT Pacific", color: "#b39ddb" },
  CN: { label: "VCT China", color: "#f5a623" },
};

const ROLE_META: Record<RoleId, { color: string }> = {
  Duelista: { color: "#ff7300" },
  Controlador: { color: "#a855f7" },
  Iniciador: { color: "#38bdf8" },
  Sentinela: { color: "#facc15" },
  Flex: { color: "#10b981" },
};

export function buildLegendCategories(
  players: ValoGridPlayer[],
  orgs: ValoGridOrganization[]
): LegendCategory[] {
  const categories: LegendCategory[] = [];

  // 1. Organizações (apenas orgs com >= 2 jogadores no pool)
  for (const org of orgs) {
    const count = players.filter((p) => p.orgs.includes(org.id)).length;
    if (count < 2) continue;
    categories.push({
      id: `org_${org.id}`,
      family: "ORG",
      title: org.name,
      subtitle: `Atuou pela ${org.shortName}`,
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
      subtitle: `Competiu na liga ${regId}`,
      tagLabel: "LIGA",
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
    categories.push({
      id: `role_${roleId}`,
      family: "ROLE",
      title: roleId,
      subtitle: `Função principal: ${roleId}`,
      tagLabel: "FUNÇÃO",
      badgeText: roleId.slice(0, 4).toUpperCase(),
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
  for (const [code, info] of countryCounts.entries()) {
    if (info.count < 2) continue;
    categories.push({
      id: `nat_${code}`,
      family: "NATIONALITY",
      title: info.name,
      subtitle: `Nacionalidade: ${info.name}`,
      tagLabel: "NAÇÃO",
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
      subtitle: `Assinatura com ${agent}`,
      tagLabel: "AGENTE",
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
      title: "Capitão / IGL",
      subtitle: "Liderou elenco como IGL",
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
      title: "Campeão Champions",
      subtitle: "Venceu um VALORANT Champions",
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
      title: "Campeão Masters",
      subtitle: "Venceu Masters ou LOCK//IN",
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
      title: "Campeão Regional",
      subtitle: "Venceu Stage / Kickoff / Ascension",
      tagLabel: "TÍTULO",
      badgeText: "REG",
      accentColor: "#10b981",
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
      subtitle: "Atuou por 2 ou mais organizações",
      tagLabel: "CARREIRA",
      badgeText: "2+ ORGS",
      accentColor: "#a855f7",
      allowSameFamilyIntersection: false,
      match: (p) => p.orgs.length >= 2,
    });
  }

  return categories;
}
