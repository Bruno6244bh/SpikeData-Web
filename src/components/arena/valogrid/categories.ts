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

export function buildLegendCategories(
  players: ValoGridPlayer[],
  orgs: ValoGridOrganization[],
  language: "en" | "pt" = "pt"
): LegendCategory[] {
  const isEn = language === "en";
  const categories: LegendCategory[] = [];

  // 1. Organizações (apenas orgs com >= 2 jogadores no pool)
  for (const org of orgs) {
    const count = players.filter((p) => p.orgs.includes(org.id)).length;
    if (count < 2) continue;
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
  for (const [code, info] of countryCounts.entries()) {
    if (info.count < 2) continue;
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

  return categories;
}
