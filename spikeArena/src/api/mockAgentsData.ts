import {
  CDN_AGENT_PORTRAITS,
  CDN_AGENT_ICONS,
  CDN_MAP_SPLASHES,
  getAgentPortraitUrl,
  getAgentIconUrl,
  getMapImageUrl,
} from "@/lib/assets";
import { ROLE_COLORS } from "@/lib/constants";

export type AgentRole = "Duelist" | "Initiator" | "Controller" | "Sentinel";

export interface AgentDetails {
  apiId: number;
  id: string;
  name: string;
  role: AgentRole;
  rolePt: string;
  description: string;
  portraitUrl: string;
  iconUrl: string;
  assetPath: string;
  accentColor: string;
  accentGradient: string;
  abilities: string[];
}

export interface AgentStatMetrics {
  apiId: number;
  agentId: string;
  name: string;
  role: AgentRole;
  rolePt: string;
  portraitUrl: string;
  iconUrl: string;
  assetPath: string;
  accentColor: string;
  pickRate: number; // percentage
  winRate: number; // percentage
  totalMatches: number;
  kdRatio: number;
  acs: number;
  killsPerRound: number;
  firstKillsPerRound: number;
  kastPercent: number;
  clutchPercent: number;
  atkWinRate: number;
  defWinRate: number;
  topPlayer: string;
  mostPlayedMap: string;
}

export interface TeamComposition {
  id: string;
  name: string;
  agent_ids?: number[];
  agents: AgentDetails[];
  pickRate: number;
  winRate: number;
  matchesPlayed: number;
  roundsWon: number;
  roundDiff: number;
  atkWinRate: number;
  defWinRate: number;
  bestMap: string;
  topTeams: string[];
  region: string;
  regionLabel: string;
  tournamentId: string;
  tournamentName: string;
  archetype: string;
  synergyNotes: string;
}

export interface MapDetails {
  apiId: number;
  id: string;
  name: string;
  code: string;
  assetPath: string;
  imageUrl: string;
}

const RAW_VALORANT_AGENTS: AgentDetails[] = [
  // Duelistas
  {
    apiId: 1,
    id: "jett",
    name: "Jett",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Representando a Coreia do Sul, o estilo arisco e evasivo de Jett permite que ela tome riscos que ninguém mais consegue.",
    assetPath: "media/agents/jett.png",
    portraitUrl: CDN_AGENT_PORTRAITS.jett,
    iconUrl: CDN_AGENT_ICONS.jett,
    accentColor: "#70c7ff",
    accentGradient: "from-cyan-500/20 via-sky-500/10 to-transparent",
    abilities: ["Corrente de Ar", "Brisa Impulsionadora", "Erupção das Brumas", "Tormenta de Aço"],
  },
  {
    apiId: 2,
    id: "raze",
    name: "Raze",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Vinda do Brasil, Raze chega com sua personalidade marcante e grandes armas para explodir qualquer coisa.",
    assetPath: "media/agents/raze.png",
    portraitUrl: CDN_AGENT_PORTRAITS.raze,
    iconUrl: CDN_AGENT_ICONS.raze,
    accentColor: "#ff7300",
    accentGradient: "from-orange-500/20 via-amber-500/10 to-transparent",
    abilities: ["Carga de Explosivos", "Cartuchos de Tinta", "Boto de Carga", "Estraga-Prazeres"],
  },
  {
    apiId: 3,
    id: "reyna",
    name: "Reyna",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Dominando o combate individual no coração do México, Reyna avança a cada abate conquistado.",
    assetPath: "media/agents/reyna.png",
    portraitUrl: CDN_AGENT_PORTRAITS.reyna,
    iconUrl: CDN_AGENT_ICONS.reyna,
    accentColor: "#ff4655",
    accentGradient: "from-rose-500/20 via-red-500/10 to-transparent",
    abilities: ["Olhar Voraz", "Devorar", "Dispensar", "Imperatriz"],
  },
  {
    apiId: 4,
    id: "phoenix",
    name: "Phoenix",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Chegando do Reino Unido, o poder estelar de Phoenix se reflete em seu estilo de luta incendiário.",
    assetPath: "media/agents/phoenix.png",
    portraitUrl: CDN_AGENT_PORTRAITS.phoenix,
    iconUrl: CDN_AGENT_ICONS.phoenix,
    accentColor: "#f97316",
    accentGradient: "from-orange-600/20 via-red-500/10 to-transparent",
    abilities: ["Labareda", "Bola Curva", "Mãos Quentes", "Renascimento"],
  },
  {
    apiId: 5,
    id: "yoru",
    name: "Yoru",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Nativo do Japão, Yoru abre fendas no tecido da realidade para se infiltrar nas linhas inimigas sem ser visto.",
    assetPath: "media/agents/yoru.png",
    portraitUrl: CDN_AGENT_PORTRAITS.yoru,
    iconUrl: CDN_AGENT_ICONS.yoru,
    accentColor: "#3b82f6",
    accentGradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
    abilities: ["Ponto Cego", "Passagem Dimensional", "Pistoleiro Fake", "Espionagem Dimensional"],
  },
  {
    apiId: 6,
    id: "neon",
    name: "Neon",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Originária das Filipinas, Neon avança a velocidades estonteantes, descarregando rajadas de bioeletricidade.",
    assetPath: "media/agents/neon.png",
    portraitUrl: CDN_AGENT_PORTRAITS.neon,
    iconUrl: CDN_AGENT_ICONS.neon,
    accentColor: "#06b6d4",
    accentGradient: "from-cyan-400/20 via-blue-500/10 to-transparent",
    abilities: ["Ricochete", "Equipamento Elétrico", "Via Expressa", "Overdrive"],
  },
  {
    apiId: 7,
    id: "iso",
    name: "Iso",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Originário da China, Iso é um mercenário de aluguel que reestrutura energia ambiente em blindagem impenetrável.",
    assetPath: "media/agents/iso.png",
    portraitUrl: CDN_AGENT_PORTRAITS.iso,
    iconUrl: CDN_AGENT_ICONS.iso,
    accentColor: "#ff4655",
    accentGradient: "from-red-500/20 via-rose-500/10 to-transparent",
    abilities: ["Corte Duplo", "Fluxo Protetor", "Lança-Contorno", "Duelo das Sombras"],
  },
  {
    apiId: 8,
    id: "waylay",
    name: "Waylay",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Agente veloz especializado em interceptar rotações inimigas com emboscadas letais.",
    assetPath: "media/agents/waylay.png",
    portraitUrl: CDN_AGENT_PORTRAITS.waylay,
    iconUrl: CDN_AGENT_ICONS.waylay,
    accentColor: "#ef4444",
    accentGradient: "from-red-500/20 via-orange-600/10 to-transparent",
    abilities: ["Emboscada", "Salto Crítico", "Fumaça Relâmpago", "Ataque Fantasma"],
  },

  // Iniciadores
  {
    apiId: 9,
    id: "sova",
    name: "Sova",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "Nascido no inverno rigoroso da Rússia, Sova rastreia, encontra e elimina inimigos com precisão impecável.",
    assetPath: "media/agents/sova.png",
    portraitUrl: CDN_AGENT_PORTRAITS.sova,
    iconUrl: CDN_AGENT_ICONS.sova,
    accentColor: "#38bdf8",
    accentGradient: "from-sky-400/20 via-blue-600/10 to-transparent",
    abilities: ["Flecha de Choque", "Flecha Rastreadora", "Drone Coruja", "Fúria do Caçador"],
  },
  {
    apiId: 10,
    id: "breach",
    name: "Breach",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "O homem bionico sueco Breach lança impactos sísmiquos poderosos para abrir caminho à força no território inimigo.",
    assetPath: "media/agents/breach.png",
    portraitUrl: CDN_AGENT_PORTRAITS.breach,
    iconUrl: CDN_AGENT_ICONS.breach,
    accentColor: "#eab308",
    accentGradient: "from-amber-500/20 via-yellow-600/10 to-transparent",
    abilities: ["Estopim", "Pós-Choque", "FALHA TECTÔNICA", "Onda Símisca"],
  },
  {
    apiId: 11,
    id: "skye",
    name: "Skye",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "Mandando direto da Austrália, Skye e seu bando de feras criadas da natureza abrem caminho em território hostil.",
    assetPath: "media/agents/skye.png",
    portraitUrl: CDN_AGENT_PORTRAITS.skye,
    iconUrl: CDN_AGENT_ICONS.skye,
    accentColor: "#22c55e",
    accentGradient: "from-emerald-500/20 via-green-600/10 to-transparent",
    abilities: ["Regeneração", "Predador Tasmânico", "Luz Guia", "Rastreadores"],
  },
  {
    apiId: 12,
    id: "kay_o",
    name: "KAY/O",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "KAY/O é uma máquina de guerra construída com o único propósito de neutralizar radiantes.",
    assetPath: "media/agents/kay_o.png",
    portraitUrl: CDN_AGENT_PORTRAITS.kay_o,
    iconUrl: CDN_AGENT_ICONS.kay_o,
    accentColor: "#6366f1",
    accentGradient: "from-indigo-500/20 via-violet-600/10 to-transparent",
    abilities: ["FRAG/ment", "FLASH/drive", "ZERO/point", "NULL/cmd"],
  },
  {
    apiId: 13,
    id: "fade",
    name: "Fade",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "A caçadora de recompensas turca Fade lança o poder dos pesadelos puros para alimentar seus alvos de pavor.",
    assetPath: "media/agents/fade.png",
    portraitUrl: CDN_AGENT_PORTRAITS.fade,
    iconUrl: CDN_AGENT_ICONS.fade,
    accentColor: "#64748b",
    accentGradient: "from-slate-400/20 via-slate-600/10 to-transparent",
    abilities: ["Revelar", "Decrepitar", "Tormento", "Velo da Noite"],
  },
  {
    apiId: 14,
    id: "gekko",
    name: "Gekko",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "Direto de Los Angeles, Gekko lidera um grupo bem unido de criaturas ariscas para desorientar e caçar os rivais.",
    assetPath: "media/agents/gekko.png",
    portraitUrl: CDN_AGENT_PORTRAITS.gekko,
    iconUrl: CDN_AGENT_ICONS.gekko,
    accentColor: "#a3e635",
    accentGradient: "from-lime-400/20 via-emerald-500/10 to-transparent",
    abilities: ["Dizzy", "Wingman", "Mosh Pit", "Thrash"],
  },
  {
    apiId: 15,
    id: "tejo",
    name: "Tejo",
    role: "Initiator",
    rolePt: "Iniciador",
    description: "Especialista tático que controla sensores de alta freqüência para localizar defesas inimigas de longe.",
    assetPath: "media/agents/tejo.png",
    portraitUrl: CDN_AGENT_PORTRAITS.tejo,
    iconUrl: CDN_AGENT_ICONS.tejo,
    accentColor: "#0ea5e9",
    accentGradient: "from-sky-500/20 via-cyan-600/10 to-transparent",
    abilities: ["Sonda Sonora", "Impulso Tático", "Dardo Localizador", "Varredura Total"],
  },

  // Controladores
  {
    apiId: 16,
    id: "omen",
    name: "Omen",
    role: "Controller",
    rolePt: "Controlador",
    description: "Uma lembrança quase esquecida, Omen caça nas sombras. Ele cega os inimigos e se teleporta pelo campo de batalha.",
    assetPath: "media/agents/omen.png",
    portraitUrl: CDN_AGENT_PORTRAITS.omen,
    iconUrl: CDN_AGENT_ICONS.omen,
    accentColor: "#38bdf8",
    accentGradient: "from-sky-600/20 via-blue-800/10 to-transparent",
    abilities: ["Passos das Sombras", "Paranoia", "Manto Sombrio", "Salto das Sombras"],
  },
  {
    apiId: 17,
    id: "brimstone",
    name: "Brimstone",
    role: "Controller",
    rolePt: "Controlador",
    description: "Vindo dos EUA, o arsenal orbital de Brimstone garante que seu esquadrão sempre tenha a vantagem tática.",
    assetPath: "media/agents/brimstone.png",
    portraitUrl: CDN_AGENT_PORTRAITS.brimstone,
    iconUrl: CDN_AGENT_ICONS.brimstone,
    accentColor: "#f59e0b",
    accentGradient: "from-amber-600/20 via-orange-600/10 to-transparent",
    abilities: ["Sinalizador Estimulante", "Incendiário", "Fumaça Orbital", "Ataque Orbital"],
  },
  {
    apiId: 18,
    id: "viper",
    name: "Viper",
    role: "Controller",
    rolePt: "Controlador",
    description: "A química americana Viper emprega um arsenal de dispositivos tóxicos para controlar o campo de batalha.",
    assetPath: "media/agents/viper.png",
    portraitUrl: CDN_AGENT_PORTRAITS.viper,
    iconUrl: CDN_AGENT_ICONS.viper,
    accentColor: "#10b981",
    accentGradient: "from-emerald-500/20 via-teal-600/10 to-transparent",
    abilities: ["Veneno de Cobra", "Nuvem Venenosa", "Cortina de Fumaça", "Poço Peçonhento"],
  },
  {
    apiId: 19,
    id: "astra",
    name: "Astra",
    role: "Controller",
    rolePt: "Controlador",
    description: "A agente ganesa Astra utiliza as energias do cosmos para remodelar o campo de batalha ao seu bel-prazer.",
    assetPath: "media/agents/astra.png",
    portraitUrl: CDN_AGENT_PORTRAITS.astra,
    iconUrl: CDN_AGENT_ICONS.astra,
    accentColor: "#38bdf8",
    accentGradient: "from-sky-500/20 via-cyan-600/10 to-transparent",
    abilities: ["Poço Gravitacional", "Pulso Nova", "Nebulosa", "Divisão Cósmica"],
  },
  {
    apiId: 20,
    id: "harbor",
    name: "Harbor",
    role: "Controller",
    rolePt: "Controlador",
    description: "Originário da costa indiana, Harbor comanda a tecnologia ancestral capaz de controlar corpos d'água com imponência.",
    assetPath: "media/agents/harbor.png",
    portraitUrl: CDN_AGENT_PORTRAITS.harbor,
    iconUrl: CDN_AGENT_ICONS.harbor,
    accentColor: "#0284c7",
    accentGradient: "from-sky-500/20 via-cyan-600/10 to-transparent",
    abilities: ["Maré Alta", "Cascata", "Domo", "Inundação"],
  },
  {
    apiId: 21,
    id: "clove",
    name: "Clove",
    role: "Controller",
    rolePt: "Controlador",
    description: "A imortal escocesa Clove causa travessuras aos inimigos tanto no calor da batalha quanto além da morte.",
    assetPath: "media/agents/clove.png",
    portraitUrl: CDN_AGENT_PORTRAITS.clove,
    iconUrl: CDN_AGENT_ICONS.clove,
    accentColor: "#ec4899",
    accentGradient: "from-pink-500/20 via-rose-500/10 to-transparent",
    abilities: ["Artimanha", "Interferência", "Absorção de Vida", "Ainda Não Morri"],
  },

  // Sentinelas
  {
    apiId: 22,
    id: "sage",
    name: "Sage",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "A bastião da China, Sage garante a segurança de sua equipe onde quer que vá, curando e ressuscitando aliados.",
    assetPath: "media/agents/sage.png",
    portraitUrl: CDN_AGENT_PORTRAITS.sage,
    iconUrl: CDN_AGENT_ICONS.sage,
    accentColor: "#14b8a6",
    accentGradient: "from-teal-400/20 via-emerald-500/10 to-transparent",
    abilities: ["Orbe de Barreira", "Orbe de Lentidão", "Orbe de Cura", "Ressurreição"],
  },
  {
    apiId: 23,
    id: "cypher",
    name: "Cypher",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "O especialista em rede de inteligência de Marrocos, Cypher é uma rede de vigilância de um homem só.",
    assetPath: "media/agents/cypher.png",
    portraitUrl: CDN_AGENT_PORTRAITS.cypher,
    iconUrl: CDN_AGENT_ICONS.cypher,
    accentColor: "#94a3b8",
    accentGradient: "from-slate-300/20 via-zinc-500/10 to-transparent",
    abilities: ["Fio de Tropeço", "Jaula Cibernética", "Câmera de Vigilância", "Assalto Neural"],
  },
  {
    apiId: 24,
    id: "killjoy",
    name: "Killjoy",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "A genial alemã Killjoy garante o controle da área de combate com seu poderoso arsenal de invenções.",
    assetPath: "media/agents/killjoy.png",
    portraitUrl: CDN_AGENT_PORTRAITS.killjoy,
    iconUrl: CDN_AGENT_ICONS.killjoy,
    accentColor: "#facc15",
    accentGradient: "from-yellow-400/20 via-amber-500/10 to-transparent",
    abilities: ["Nanorrobô", "Robô de Alarme", "Torre", "Confinamento"],
  },
  {
    apiId: 25,
    id: "chamber",
    name: "Chamber",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "Bem vestido e bem armado, o criador de armas francês Chamber repele agressores com precisão milimétrica.",
    assetPath: "media/agents/chamber.png",
    portraitUrl: CDN_AGENT_PORTRAITS.chamber,
    iconUrl: CDN_AGENT_ICONS.chamber,
    accentColor: "#d97706",
    accentGradient: "from-amber-500/20 via-orange-600/10 to-transparent",
    abilities: ["Marca Registrada", "Caçador de Cabeças", "Ponto de Encontro", "Tour de Force"],
  },
  {
    apiId: 26,
    id: "deadlock",
    name: "Deadlock",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "A operadora norueguesa Deadlock usa fios de nanofio para imobilizar o avanço inimigo com ferocidade.",
    assetPath: "media/agents/deadlock.png",
    portraitUrl: CDN_AGENT_PORTRAITS.deadlock,
    iconUrl: CDN_AGENT_ICONS.deadlock,
    accentColor: "#38bdf8",
    accentGradient: "from-sky-400/20 via-teal-500/10 to-transparent",
    abilities: ["GravNet", "Sensor de Som", "Barreira de Nanofio", "Aniquilação"],
  },
  {
    apiId: 27,
    id: "vyse",
    name: "Vyse",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "Mestra do metal líquido, Vyse isola rotas, desarma atacantes e domina defesas táticas cruciais.",
    assetPath: "media/agents/vyse.png",
    portraitUrl: CDN_AGENT_PORTRAITS.vyse,
    iconUrl: CDN_AGENT_ICONS.vyse,
    accentColor: "#00d4aa",
    accentGradient: "from-teal-400/20 via-emerald-500/10 to-transparent",
    abilities: ["Rosa de Aço", "Cisalhamento", "Espinho de Metal", "Jardim de Ferro"],
  },
  {
    apiId: 28,
    id: "veto",
    name: "Veto",
    role: "Sentinel",
    rolePt: "Sentinela",
    description: "Especialista em bloqueio de utilitários que anula ultimates e habilidades de zona dos adversários.",
    assetPath: "media/agents/veto.png",
    portraitUrl: CDN_AGENT_PORTRAITS.veto,
    iconUrl: CDN_AGENT_ICONS.veto,
    accentColor: "#fb7185",
    accentGradient: "from-rose-500/20 via-red-600/10 to-transparent",
    abilities: ["Campo Nulo", "Trava de Zona", "Escudo Repulsor", "Anulação Absoluta"],
  },

  // Miks (Controlador)
  {
    apiId: 45,
    id: "miks",
    name: "Miks",
    role: "Controller",
    rolePt: "Controlador",
    description: "Agente tático mestre em fumaças e manipulação de visão no campo de batalha.",
    assetPath: "media/agents/miks.png",
    portraitUrl: CDN_AGENT_PORTRAITS.miks,
    iconUrl: CDN_AGENT_ICONS.miks,
    accentColor: "#38bdf8",
    accentGradient: "from-sky-500/20 via-cyan-600/10 to-transparent",
    abilities: ["Fumaça Tática", "Carga Híbrida", "Barreira de Visão", "Sobrecarga de Função"],
  },

  // Hush (Duelista)
  {
    apiId: 46,
    id: "hush",
    name: "Hush",
    role: "Duelist",
    rolePt: "Duelista",
    description: "Duelista ágil especialista em entradas silenciosas e eliminações rápidas no bombsite.",
    assetPath: "media/agents/hush.png",
    portraitUrl: CDN_AGENT_PORTRAITS.hush,
    iconUrl: CDN_AGENT_ICONS.hush,
    accentColor: "#ff4655",
    accentGradient: "from-red-500/20 via-rose-600/10 to-transparent",
    abilities: ["Passo Silencioso", "Corte Sombrio", "Ruptura", "Eclipse Final"],
  },
];

export const VALORANT_AGENTS: AgentDetails[] = RAW_VALORANT_AGENTS.map((agent) => ({
  ...agent,
  portraitUrl: getAgentPortraitUrl(agent.assetPath || agent.id),
  iconUrl: getAgentIconUrl(agent.assetPath || agent.id),
}));

const RAW_MAPS_LIST: MapDetails[] = [
  { apiId: 0, id: "all", name: "Todos os Mapas", code: "all", assetPath: "", imageUrl: "" },
  { apiId: 1, id: "abyss", name: "Abyss", code: "abyss", assetPath: "media/maps/abyss.png", imageUrl: CDN_MAP_SPLASHES.abyss },
  { apiId: 2, id: "ascent", name: "Ascent", code: "ascent", assetPath: "media/maps/ascent.png", imageUrl: CDN_MAP_SPLASHES.ascent },
  { apiId: 3, id: "bind", name: "Bind", code: "bind", assetPath: "media/maps/bind.png", imageUrl: CDN_MAP_SPLASHES.bind },
  { apiId: 4, id: "haven", name: "Haven", code: "haven", assetPath: "media/maps/haven.png", imageUrl: CDN_MAP_SPLASHES.haven },
  { apiId: 5, id: "icebox", name: "Icebox", code: "icebox", assetPath: "media/maps/icebox.png", imageUrl: CDN_MAP_SPLASHES.icebox },
  { apiId: 6, id: "lotus", name: "Lotus", code: "lotus", assetPath: "media/maps/lotus.png", imageUrl: CDN_MAP_SPLASHES.lotus },
  { apiId: 7, id: "sunset", name: "Sunset", code: "sunset", assetPath: "media/maps/sunset.png", imageUrl: CDN_MAP_SPLASHES.sunset },
  { apiId: 8, id: "split", name: "Split", code: "split", assetPath: "media/maps/split.png", imageUrl: CDN_MAP_SPLASHES.split },
  { apiId: 9, id: "breeze", name: "Breeze", code: "breeze", assetPath: "media/maps/breeze.png", imageUrl: CDN_MAP_SPLASHES.breeze },
  { apiId: 10, id: "pearl", name: "Pearl", code: "pearl", assetPath: "media/maps/pearl.png", imageUrl: CDN_MAP_SPLASHES.pearl },
  { apiId: 11, id: "fracture", name: "Fracture", code: "fracture", assetPath: "media/maps/fracture.png", imageUrl: CDN_MAP_SPLASHES.fracture },
  { apiId: 41, id: "corrode", name: "Corrode", code: "corrode", assetPath: "media/maps/corrode.png", imageUrl: CDN_MAP_SPLASHES.ascent },
  { apiId: 43, id: "summit", name: "Summit", code: "summit", assetPath: "media/maps/summit.png", imageUrl: CDN_MAP_SPLASHES.ascent },
];

export const MAPS_LIST: MapDetails[] = RAW_MAPS_LIST.map((m) => ({
  ...m,
  imageUrl: m.assetPath ? getMapImageUrl(m.assetPath) : "",
}));

export interface TournamentItem {
  id: string;
  name: string;
  year: string;
}

export const TOURNAMENTS_LIST: TournamentItem[] = [
  { id: "all", name: "Todos os Campeonatos", year: "all" },

  // 2023
  { id: "lock_in_2023", name: "VCT 2023: LOCK//IN São Paulo", year: "2023" },
  { id: "masters_tokyo_2023", name: "VCT 2023: Masters Tokyo", year: "2023" },
  { id: "champions_2023", name: "VALORANT Champions 2023", year: "2023" },
  { id: "americas_2023", name: "VCT 2023: Americas League", year: "2023" },
  { id: "emea_2023", name: "VCT 2023: EMEA League", year: "2023" },
  { id: "pacific_2023", name: "VCT 2023: Pacific League", year: "2023" },

  // 2024
  { id: "128", name: "VCT 2024: Masters Madrid", year: "2024" },
  { id: "133", name: "VCT 2024: Masters Shanghai", year: "2024" },
  { id: "138", name: "VALORANT Champions 2024", year: "2024" },
  { id: "124", name: "VCT 2024: Americas Kickoff", year: "2024" },
  { id: "129", name: "VCT 2024: Americas Stage 1", year: "2024" },
  { id: "134", name: "VCT 2024: Americas Stage 2", year: "2024" },
  { id: "125", name: "VCT 2024: EMEA Kickoff", year: "2024" },
  { id: "130", name: "VCT 2024: EMEA Stage 1", year: "2024" },
  { id: "135", name: "VCT 2024: EMEA Stage 2", year: "2024" },
  { id: "126", name: "VCT 2024: Pacific Kickoff", year: "2024" },
  { id: "131", name: "VCT 2024: Pacific Stage 1", year: "2024" },
  { id: "136", name: "VCT 2024: Pacific Stage 2", year: "2024" },
  { id: "127", name: "VCT 2024: China Kickoff", year: "2024" },
  { id: "132", name: "VCT 2024: China Stage 1", year: "2024" },
  { id: "137", name: "VCT 2024: China Stage 2", year: "2024" },

  // 2025
  { id: "147", name: "VCT 2025: Masters Bangkok", year: "2025" },
  { id: "152", name: "VCT 2025: Masters Toronto", year: "2025" },
  { id: "157", name: "VALORANT Champions 2025", year: "2025" },
  { id: "143", name: "VCT 2025: Americas Kickoff", year: "2025" },
  { id: "148", name: "VCT 2025: Americas Stage 1", year: "2025" },
  { id: "153", name: "VCT 2025: Americas Stage 2", year: "2025" },
  { id: "144", name: "VCT 2025: EMEA Kickoff", year: "2025" },
  { id: "149", name: "VCT 2025: EMEA Stage 1", year: "2025" },
  { id: "154", name: "VCT 2025: EMEA Stage 2", year: "2025" },
  { id: "145", name: "VCT 2025: Pacific Kickoff", year: "2025" },
  { id: "150", name: "VCT 2025: Pacific Stage 1", year: "2025" },
  { id: "155", name: "VCT 2025: Pacific Stage 2", year: "2025" },
  { id: "146", name: "VCT 2025: China Kickoff", year: "2025" },
  { id: "151", name: "VCT 2025: China Stage 1", year: "2025" },
  { id: "156", name: "VCT 2025: China Stage 2", year: "2025" },

  // 2026
  { id: "162", name: "VCT 2026: Masters Santiago", year: "2026" },
  { id: "167", name: "VCT 2026: Masters London", year: "2026" },
  { id: "158", name: "VCT 2026: Americas Kickoff", year: "2026" },
  { id: "163", name: "VCT 2026: Americas Stage 1", year: "2026" },
  { id: "168", name: "VCT 2026: Americas Stage 2", year: "2026" },
  { id: "159", name: "VCT 2026: EMEA Kickoff", year: "2026" },
  { id: "164", name: "VCT 2026: EMEA Stage 1", year: "2026" },
  { id: "169", name: "VCT 2026: EMEA Stage 2", year: "2026" },
  { id: "160", name: "VCT 2026: Pacific Kickoff", year: "2026" },
  { id: "165", name: "VCT 2026: Pacific Stage 1", year: "2026" },
  { id: "170", name: "VCT 2026: Pacific Stage 2", year: "2026" },
  { id: "161", name: "VCT 2026: China Kickoff", year: "2026" },
  { id: "166", name: "VCT 2026: China Stage 1", year: "2026" },
  { id: "171", name: "VCT 2026: China Stage 2", year: "2026" },
];

export const REGIONS_LIST = [
  { id: "all", name: "Todas as Regiões" },
  { id: "americas", name: "Américas" },
  { id: "emea", name: "EMEA" },
  { id: "pacific", name: "Pacífico" },
  { id: "china", name: "China" },
];

export const TEAM_REGION_MAP: Record<string, "americas" | "emea" | "pacific" | "china"> = {
  // Americas
  "sentinels": "americas",
  "leviatán": "americas",
  "leviatan": "americas",
  "g2 esports": "americas",
  "g2": "americas",
  "krü esports": "americas",
  "kru esports": "americas",
  "kru": "americas",
  "100 thieves": "americas",
  "cloud9": "americas",
  "nrg": "americas",
  "loud": "americas",
  "mibr": "americas",
  "furia": "americas",
  "evil geniuses": "americas",
  "2game esports": "americas",

  // EMEA
  "fnatic": "emea",
  "th": "emea",
  "team heretics": "emea",
  "heretics": "emea",
  "team vitality": "emea",
  "vitality": "emea",
  "karmine corp": "emea",
  "fut esports": "emea",
  "fut": "emea",
  "natus vincere": "emea",
  "navi": "emea",
  "team liquid": "emea",
  "liquid": "emea",
  "bbl esports": "emea",
  "koi": "emea",
  "gentle mates": "emea",
  "giantx": "emea",
  "apeks": "emea",

  // Pacific
  "paper rex": "pacific",
  "prx": "pacific",
  "drx": "pacific",
  "gen.g": "pacific",
  "geng": "pacific",
  "talon esports": "pacific",
  "talon": "pacific",
  "zeta division": "pacific",
  "zeta": "pacific",
  "t1": "pacific",
  "rex regum qeon": "pacific",
  "rrq": "pacific",
  "global esports": "pacific",
  "team secret": "pacific",
  "secret": "pacific",
  "sin prisa gaming": "pacific",
  "boom esports": "pacific",
  "detonation focusme": "pacific",
  "dfm": "pacific",

  // China
  "edward gaming": "china",
  "edg": "china",
  "wolves esports": "china",
  "wolves": "china",
  "funplus phoenix": "china",
  "fpx": "china",
  "bilibili gaming": "china",
  "blg": "china",
  "jd gaming": "china",
  "jdg": "china",
  "titan esports club": "china",
  "trace esports": "china",
  "dragon ranger gaming": "china",
  "nova esports": "china",
  "tyloo": "china",
  "xlg esports": "china",
};

export const TOTAL_CATALOGED_COMPS_COUNT = 16;


export const ROLE_OPTIONS = [
  { id: "all", label: "Todas as Funções", color: "#ff4655" },
  { id: "Duelist", label: "Duelistas", color: ROLE_COLORS.Duelist },
  { id: "Initiator", label: "Iniciadores", color: ROLE_COLORS.Initiator },
  { id: "Controller", label: "Controladores", color: ROLE_COLORS.Controller },
  { id: "Sentinel", label: "Sentinelas", color: ROLE_COLORS.Sentinel },
];

// Helper base stat generator per agent for realistic competitive metrics
const BASE_AGENT_STATS: Record<string, { pickRate: number; winRate: number; kd: number; acs: number; topPlayer: string; mostPlayedMap: string }> = {
  jett: { pickRate: 58.4, winRate: 51.2, kd: 1.18, acs: 242.5, topPlayer: "aspas", mostPlayedMap: "Ascent" },
  raze: { pickRate: 52.1, winRate: 52.8, kd: 1.14, acs: 238.1, topPlayer: "zmjjkk", mostPlayedMap: "Bind" },
  reyna: { pickRate: 14.2, winRate: 47.5, kd: 1.15, acs: 218.4, topPlayer: "Primmie", mostPlayedMap: "Sunset" },
  phoenix: { pickRate: 11.5, winRate: 46.8, kd: 1.03, acs: 204.1, topPlayer: "Victor", mostPlayedMap: "Haven" },
  yoru: { pickRate: 22.8, winRate: 54.1, kd: 1.11, acs: 224.0, topPlayer: "something", mostPlayedMap: "Bind" },
  neon: { pickRate: 36.5, winRate: 53.2, kd: 1.16, acs: 236.9, topPlayer: "Wo1fiez", mostPlayedMap: "Abyss" },
  iso: { pickRate: 18.3, winRate: 48.2, kd: 1.07, acs: 210.5, topPlayer: "heat", mostPlayedMap: "Haven" },
  waylay: { pickRate: 25.4, winRate: 52.0, kd: 1.10, acs: 225.0, topPlayer: "buZz", mostPlayedMap: "Abyss" },
  sova: { pickRate: 49.3, winRate: 50.9, kd: 1.05, acs: 198.4, topPlayer: "Leo", mostPlayedMap: "Ascent" },
  breach: { pickRate: 29.1, winRate: 50.1, kd: 0.97, acs: 178.6, topPlayer: "stax", mostPlayedMap: "Fracture" },
  skye: { pickRate: 27.8, winRate: 49.3, kd: 1.01, acs: 186.0, topPlayer: "dapr", mostPlayedMap: "Bind" },
  kay_o: { pickRate: 31.4, winRate: 48.9, kd: 0.99, acs: 184.2, topPlayer: "stew", mostPlayedMap: "Ascent" },
  fade: { pickRate: 38.6, winRate: 49.8, kd: 1.02, acs: 189.4, topPlayer: "crashies", mostPlayedMap: "Lotus" },
  gekko: { pickRate: 42.0, winRate: 52.5, kd: 1.04, acs: 191.7, topPlayer: "Cauanzin", mostPlayedMap: "Bind" },
  tejo: { pickRate: 21.3, winRate: 51.4, kd: 1.03, acs: 195.0, topPlayer: "Chronicle", mostPlayedMap: "Abyss" },
  omen: { pickRate: 64.2, winRate: 51.8, kd: 1.04, acs: 192.0, topPlayer: "t3xture", mostPlayedMap: "Ascent" },
  brimstone: { pickRate: 16.2, winRate: 52.3, kd: 1.01, acs: 188.9, topPlayer: "Zander", mostPlayedMap: "Bind" },
  viper: { pickRate: 46.8, winRate: 53.4, kd: 1.08, acs: 201.2, topPlayer: "Chronicle", mostPlayedMap: "Breeze" },
  astra: { pickRate: 19.4, winRate: 51.0, kd: 0.98, acs: 180.4, topPlayer: "SugarZero", mostPlayedMap: "Split" },
  harbor: { pickRate: 15.8, winRate: 49.0, kd: 0.96, acs: 174.2, topPlayer: "mindfreak", mostPlayedMap: "Pearl" },
  clove: { pickRate: 28.4, winRate: 53.9, kd: 1.13, acs: 215.3, topPlayer: "jawgemo", mostPlayedMap: "Sunset" },
  sage: { pickRate: 17.5, winRate: 49.6, kd: 0.98, acs: 182.0, topPlayer: "k1Ng", mostPlayedMap: "Icebox" },
  cypher: { pickRate: 44.5, winRate: 52.1, kd: 1.12, acs: 205.8, topPlayer: "SUUYGETSU", mostPlayedMap: "Sunset" },
  killjoy: { pickRate: 41.2, winRate: 50.4, kd: 1.06, acs: 196.3, topPlayer: "Meteor", mostPlayedMap: "Icebox" },
  chamber: { pickRate: 21.0, winRate: 50.8, kd: 1.19, acs: 221.4, topPlayer: "yay", mostPlayedMap: "Lotus" },
  deadlock: { pickRate: 13.5, winRate: 51.5, kd: 1.04, acs: 193.1, topPlayer: "Valyn", mostPlayedMap: "Bind" },
  vyse: { pickRate: 26.7, winRate: 52.9, kd: 1.09, acs: 202.8, topPlayer: "Less", mostPlayedMap: "Abyss" },
  veto: { pickRate: 19.8, winRate: 53.1, kd: 1.07, acs: 199.5, topPlayer: "boaster", mostPlayedMap: "Haven" },
  miks: { pickRate: 23.0, winRate: 54.0, kd: 1.12, acs: 212.0, topPlayer: "f0rsakeN", mostPlayedMap: "Bind" },
  hush: { pickRate: 7.1, winRate: 52.7, kd: 1.05, acs: 216.0, topPlayer: "aspas", mostPlayedMap: "Ascent" },
};

export function getCalculatedAgentStats(
  selectedRole: string,
  selectedMap: string,
  selectedTournament: string,
  selectedRegion: string,
  selectedTimeRange: string = "1m"
): AgentStatMetrics[] {
  return VALORANT_AGENTS.filter((agent) => {
    if (selectedRole !== "all" && agent.role !== selectedRole) {
      return false;
    }
    return true;
  }).map((agent) => {
    const base = BASE_AGENT_STATS[agent.id] || { pickRate: 25.0, winRate: 50.0, kd: 1.0, acs: 200, topPlayer: "ProPlayer", mostPlayedMap: "Ascent" };
    
    // Deterministic map modifier seed
    let mod = 1.0;
    if (selectedMap !== "all") {
      const charCodeSum = selectedMap.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const agentIdSum = agent.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      mod = 0.75 + (((charCodeSum * agentIdSum) % 50) / 100);
    }

    let regMod = 1.0;
    if (selectedRegion !== "all") {
      regMod = 0.9 + ((selectedRegion.length * agent.name.length) % 30) / 100;
    }

    let tourMod = 1.0;
    if (selectedTournament !== "all") {
      const tourSum = selectedTournament.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const agentSum = agent.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      tourMod = 0.85 + (((tourSum * agentSum) % 35) / 100);
    }

    let timeMod = 1.0;
    if (selectedTimeRange === "3m") {
      const agentSum = agent.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      timeMod = 0.92 + ((agentSum % 18) / 100);
    } else if (selectedTimeRange === "2025") {
      if (["neon", "tejo", "vyse", "clove", "omen"].includes(agent.id)) {
        timeMod = 1.15;
      } else if (["reyna", "phoenix", "astra"].includes(agent.id)) {
        timeMod = 0.82;
      } else {
        timeMod = 0.95;
      }
    } else if (selectedTimeRange === "2024") {
      if (["viper", "omen", "jett", "cypher", "killjoy", "raze"].includes(agent.id)) {
        timeMod = 1.08;
      } else {
        timeMod = 0.94;
      }
    } else if (selectedTimeRange === "all") {
      timeMod = 1.02;
    }

    const calculatedPickRate = Math.min(96, Math.max(4, Number((base.pickRate * mod * regMod * tourMod * timeMod).toFixed(1))));
    const calculatedWinRate = Math.min(68, Math.max(38, Number((base.winRate + (mod - 1) * 6 + (tourMod - 1) * 4).toFixed(1))));
    const baseMatches = selectedTimeRange === "2024" || selectedTimeRange === "all" ? 650 : selectedTimeRange === "3m" ? 380 : 180;
    const totalMatches = Math.round(baseMatches * (calculatedPickRate / 40));

    return {
      apiId: agent.apiId,
      agentId: agent.id,
      name: agent.name,
      role: agent.role,
      rolePt: agent.rolePt,
      portraitUrl: agent.portraitUrl,
      iconUrl: agent.iconUrl,
      assetPath: agent.assetPath,
      accentColor: agent.accentColor,
      pickRate: calculatedPickRate,
      winRate: calculatedWinRate,
      totalMatches,
      kdRatio: Number((base.kd * (0.95 + mod * 0.1)).toFixed(2)),
      acs: Math.round(base.acs * mod),
      killsPerRound: Number((0.75 * base.kd).toFixed(2)),
      firstKillsPerRound: Number((0.15 * base.kd).toFixed(2)),
      kastPercent: Math.min(85, Math.max(62, Number((72 + (base.winRate - 50) * 1.2).toFixed(1)))),
      clutchPercent: Number((12 + (base.kd - 1) * 10).toFixed(1)),
      atkWinRate: Math.min(62, Math.max(38, Number((calculatedWinRate + (agent.role === "Duelist" ? 3.5 : -2)).toFixed(1)))),
      defWinRate: Math.min(64, Math.max(39, Number((calculatedWinRate + (agent.role === "Sentinel" ? 4.2 : -1)).toFixed(1)))),
      topPlayer: base.topPlayer,
      mostPlayedMap: selectedMap !== "all" ? (MAPS_LIST.find((m) => m.id === selectedMap)?.name || base.mostPlayedMap) : base.mostPlayedMap,
    };
  }).sort((a, b) => b.pickRate - a.pickRate);
}

export interface CompFilterOptions {
  role?: string;
  map?: string;
  tournament?: string;
  region?: string;
  search?: string;
  timeRange?: string;
  sortBy?: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff";
}

export function getTopTeamCompositions(
  roleOrOptions?: string | CompFilterOptions,
  selectedMapParam?: string,
  selectedTournamentParam?: string,
  selectedRegionParam?: string,
  searchParam?: string,
  sortByParam?: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff",
  timeRangeParam?: string
): TeamComposition[] {
  let role = "all";
  let map = "all";
  let tournament = "all";
  let region = "all";
  let search = "";
  let timeRange = "1m";
  let sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff" = "pickRate";

  if (typeof roleOrOptions === "object" && roleOrOptions !== null) {
    role = roleOrOptions.role || "all";
    map = roleOrOptions.map || "all";
    tournament = roleOrOptions.tournament || "all";
    region = roleOrOptions.region || "all";
    search = roleOrOptions.search || "";
    timeRange = roleOrOptions.timeRange || "1m";
    sortBy = roleOrOptions.sortBy || "pickRate";
  } else {
    if (roleOrOptions) role = roleOrOptions;
    if (selectedMapParam) map = selectedMapParam;
    if (selectedTournamentParam) tournament = selectedTournamentParam;
    if (selectedRegionParam) region = selectedRegionParam;
    if (searchParam) search = searchParam;
    if (sortByParam) sortBy = sortByParam;
    if (timeRangeParam) timeRange = timeRangeParam;
  }

  const getAgent = (id: string) => VALORANT_AGENTS.find((a) => a.id === id) || VALORANT_AGENTS[0];

  const compsData: Array<{
    id: string;
    name: string;
    agentIds: string[];
    basePick: number;
    baseWin: number;
    bestMap: string;
    topTeams: string[];
    region: string;
    regionLabel: string;
    tournamentId: string;
    tournamentName: string;
    archetype: string;
    synergyNotes: string;
  }> = [
    {
      id: "comp-1",
      name: "Ascent Standard Dual Initiator",
      agentIds: ["jett", "sova", "kay_o", "omen", "killjoy"],
      basePick: 48.5,
      baseWin: 54.2,
      bestMap: "Ascent",
      topTeams: ["Sentinels", "Fnatic", "Paper Rex"],
      region: "americas",
      regionLabel: "Américas",
      tournamentId: "champions2024",
      tournamentName: "VCT Champions 2024",
      archetype: "2 Initiator + 1 Controller + 1 Sentinel",
      synergyNotes: "Reconhecimento duplo com Sova e KAY/O garante retakes perfeitos no A-site e B-main.",
    },
    {
      id: "comp-2",
      name: "Lotus Double Controller Aggro",
      agentIds: ["raze", "fade", "omen", "viper", "killjoy"],
      basePick: 42.1,
      baseWin: 53.6,
      bestMap: "Lotus",
      topTeams: ["EDward Gaming", "Leviatán", "TH"],
      region: "emea",
      regionLabel: "EMEA",
      tournamentId: "masters_shanghai",
      tournamentName: "VCT Masters Shanghai",
      archetype: "2 Controller + 1 Duelist + 1 Initiator",
      synergyNotes: "Duplo Manto Sombrio e Cortina Venenosa isolam os 3 bomb sites com agressão constante no C-mound.",
    },
    {
      id: "comp-3",
      name: "Sunset Gekko Fast Execute",
      agentIds: ["neon", "gekko", "breach", "omen", "cypher"],
      basePick: 36.8,
      baseWin: 56.1,
      bestMap: "Sunset",
      topTeams: ["Paper Rex", "Sentinels", "G2 Esports"],
      region: "pacific",
      regionLabel: "Pacífico",
      tournamentId: "champions2024",
      tournamentName: "VCT Champions 2024",
      archetype: "Aggro Blitz + Stun Flood",
      synergyNotes: "Entrada ultra rápida com Neon empurrada por Wingman e estopim do Breach no B-site.",
    },
    {
      id: "comp-4",
      name: "Bind Triple Controller / Raze Ops",
      agentIds: ["raze", "skye", "viper", "brimstone", "cypher"],
      basePick: 33.4,
      baseWin: 51.9,
      bestMap: "Bind",
      topTeams: ["Fnatic", "KRÜ Esports", "DRX"],
      region: "americas",
      regionLabel: "Américas",
      tournamentId: "americas_stage2",
      tournamentName: "VCT Americas Stage 2",
      archetype: "Double/Triple Smoke Domain",
      synergyNotes: "Uso de teleportes combinado com molotovs de Brimstone e toxinas da Viper sufocam avanços.",
    },
    {
      id: "comp-5",
      name: "Haven Classical Solo Duelist",
      agentIds: ["jett", "sova", "breach", "omen", "cypher"],
      basePick: 29.8,
      baseWin: 52.4,
      bestMap: "Haven",
      topTeams: ["DRX", "Leviatán", "Sentinels"],
      region: "americas",
      regionLabel: "Américas",
      tournamentId: "masters_madrid",
      tournamentName: "VCT Masters Madrid",
      archetype: "Solo Duelist Classic",
      synergyNotes: "Controle de 3 sites com Flecha do Sova e Falha Tectônica para reprimir avanços no Garagem.",
    },
    {
      id: "comp-6",
      name: "Icebox Double Sentinel Lockout",
      agentIds: ["jett", "sova", "viper", "killjoy", "deadlock"],
      basePick: 24.3,
      baseWin: 50.8,
      bestMap: "Icebox",
      topTeams: ["Gen.G", "Fnatic", "100 Thieves"],
      region: "emea",
      regionLabel: "EMEA",
      tournamentId: "emea_stage2",
      tournamentName: "VCT EMEA Stage 2",
      archetype: "Double Sentinel Lockout",
      synergyNotes: "Barreira de Nanofio da Deadlock somada ao Confinamento de Killjoy criam um B-site inexpugnável.",
    },
    {
      id: "comp-7",
      name: "Breeze Long Range Chamber Meta",
      agentIds: ["jett", "sova", "kay_o", "viper", "chamber"],
      basePick: 21.6,
      baseWin: 53.1,
      bestMap: "Breeze",
      topTeams: ["Paper Rex", "EDG", "Team Vitality"],
      region: "china",
      regionLabel: "China",
      tournamentId: "china_stage2",
      tournamentName: "VCT China Stage 2",
      archetype: "Sniper Advantage + Long Sight",
      synergyNotes: "Dominância de A-main e Mid com Tour de Force do Chamber e duelos de longa distância da Jett.",
    },
    {
      id: "comp-8",
      name: "Abyss Yoru Dimensional Drift",
      agentIds: ["yoru", "fade", "gekko", "astra", "cypher"],
      basePick: 19.2,
      baseWin: 55.4,
      bestMap: "Abyss",
      topTeams: ["Paper Rex", "Sentinels", "G2 Esports"],
      region: "pacific",
      regionLabel: "Pacífico",
      tournamentId: "pacific_stage2",
      tournamentName: "VCT Pacific Stage 2",
      archetype: "Trickster Flank & Graviton",
      synergyNotes: "Teleportes arriscados sobre as pontes de Abyss combinados com Poço Gravitacional de Astra.",
    },
    {
      id: "comp-9",
      name: "Split Double Initiator Breach & Fade",
      agentIds: ["raze", "breach", "fade", "omen", "vyse"],
      basePick: 27.5,
      baseWin: 54.8,
      bestMap: "Split",
      topTeams: ["EDward Gaming", "Wolves Esports", "DRX"],
      region: "china",
      regionLabel: "China",
      tournamentId: "champions2024",
      tournamentName: "VCT Champions 2024",
      archetype: "Heavy Choke Flash & Lock",
      synergyNotes: "Rosa de Aço da Vyse com Pós-choque de Breach eliminam completamente quem tenta entrar no B-heaven.",
    },
    {
      id: "comp-10",
      name: "Ascent Viper Solo Controller Swap",
      agentIds: ["jett", "sova", "kay_o", "viper", "cypher"],
      basePick: 22.4,
      baseWin: 51.5,
      bestMap: "Ascent",
      topTeams: ["Leviatán", "Sentinels", "KRÜ Esports"],
      region: "americas",
      regionLabel: "Américas",
      tournamentId: "kickoff2025",
      tournamentName: "VCT 2025 Kickoff",
      archetype: "Lurk & Toxic Wall Meta",
      synergyNotes: "Troca do Omen pela Viper permite lurks letais no meio e cortina permanente no A-short.",
    },
    {
      id: "comp-11",
      name: "Lotus Solo Duelist Clove Aggro",
      agentIds: ["raze", "gekko", "clove", "fade", "killjoy"],
      basePick: 25.8,
      baseWin: 55.1,
      bestMap: "Lotus",
      topTeams: ["Team Heretics", "Karmine Corp", "FUT Esports"],
      region: "emea",
      regionLabel: "EMEA",
      tournamentId: "masters_shanghai",
      tournamentName: "VCT Masters Shanghai",
      archetype: "Post-Death Smoke Aggression",
      synergyNotes: "Clove garante fumaças mesmo após abate inicial, permitindo retakes agressivos com Thrash do Gekko.",
    },
    {
      id: "comp-12",
      name: "Sunset Iso Duelist Dual Initiator",
      agentIds: ["iso", "sova", "breach", "omen", "cypher"],
      basePick: 20.3,
      baseWin: 53.9,
      bestMap: "Sunset",
      topTeams: ["EDward Gaming", "FunPlus Phoenix", "Bilibili Gaming"],
      region: "china",
      regionLabel: "China",
      tournamentId: "masters_shanghai",
      tournamentName: "VCT Masters Shanghai",
      archetype: "Shield Duelist First-Kill",
      synergyNotes: "Duelo das Sombras do Iso força eliminação limpa do Sentinela inimigo antes da execução no B-site.",
    },
    {
      id: "comp-13",
      name: "Bind Breach Utility Flood",
      agentIds: ["raze", "breach", "fade", "viper", "brimstone"],
      basePick: 28.1,
      baseWin: 52.7,
      bestMap: "Bind",
      topTeams: ["Gen.G", "Paper Rex", "Talon Esports"],
      region: "pacific",
      regionLabel: "Pacífico",
      tournamentId: "pacific_stage2",
      tournamentName: "VCT Pacific Stage 2",
      archetype: "No-Sentinel Utility Dump",
      synergyNotes: "Sem sentinela tradicional, a defesa aposta em avalanche de ultimates no Hookah e A-lamps.",
    },
    {
      id: "comp-14",
      name: "Haven Waylay Aggro Retake",
      agentIds: ["waylay", "sova", "breach", "omen", "killjoy"],
      basePick: 18.9,
      baseWin: 53.4,
      bestMap: "Haven",
      topTeams: ["Sentinels", "Cloud9", "NRG"],
      region: "americas",
      regionLabel: "Américas",
      tournamentId: "kickoff2025",
      tournamentName: "VCT 2025 Kickoff",
      archetype: "New Duelist Flank Rush",
      synergyNotes: "Emboscadas rápidas do Waylay cortando rotações inimigas entre A-long e C-long.",
    },
    {
      id: "comp-15",
      name: "Icebox Harbor Double Smoke Wall",
      agentIds: ["jett", "sova", "harbor", "viper", "killjoy"],
      basePick: 17.4,
      baseWin: 51.2,
      bestMap: "Icebox",
      topTeams: ["Paper Rex", "DRX", "ZETA DIVISION"],
      region: "pacific",
      regionLabel: "Pacífico",
      tournamentId: "masters_madrid",
      tournamentName: "VCT Masters Madrid",
      archetype: "Hydro-Toxic Double Wall",
      synergyNotes: "Maré Alta do Harbor cobrindo B-yellow enquanto Viper domina A-site com Poço Peçonhento.",
    },
    {
      id: "comp-16",
      name: "Abyss Jett Solo Controller Fast Exec",
      agentIds: ["jett", "sova", "kay_o", "astra", "cypher"],
      basePick: 23.1,
      baseWin: 52.8,
      bestMap: "Abyss",
      topTeams: ["Fnatic", "Team Vitality", "G2 Esports"],
      region: "emea",
      regionLabel: "EMEA",
      tournamentId: "champions2024",
      tournamentName: "VCT Champions 2024",
      archetype: "Cosmic Division Mid Control",
      synergyNotes: "Divisão Cósmica da Astra dividindo o mapa Abyss em dois para plantar spike sem contestação.",
    }
  ];

  return compsData
    .filter((comp) => {
      // Filter by Map
      if (map !== "all") {
        if (comp.bestMap.toLowerCase() !== map.toLowerCase()) {
          return false;
        }
      }

      // Filter by Role
      if (role !== "all") {
        const containsRole = comp.agentIds.some((id) => getAgent(id).role === role);
        if (!containsRole) return false;
      }

      // Filter by Search (comp name, agent names, teams, or map)
      if (search && search.trim() !== "") {
        const q = search.toLowerCase().trim();
        const agentsInComp = comp.agentIds.map(getAgent);
        const matchesName = comp.name.toLowerCase().includes(q);
        const matchesMap = comp.bestMap.toLowerCase().includes(q);
        const matchesTeam = comp.topTeams.some((t) => t.toLowerCase().includes(q));
        const matchesAgent = agentsInComp.some(
          (a) => a.name.toLowerCase().includes(q) || a.rolePt.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesMap && !matchesTeam && !matchesAgent) {
          return false;
        }
      }

      // Filter by Tournament
      if (tournament !== "all") {
        if (tournament === "champions_2026" || (tournament.includes("2026") && !tournament.includes("kickoff"))) {
          return false;
        }
        if (comp.tournamentId && comp.tournamentId !== tournament) {
          const matchesTour = comp.tournamentId.toLowerCase() === tournament.toLowerCase() ||
            comp.tournamentName.toLowerCase().includes(tournament.toLowerCase());
          if (!matchesTour) return false;
        }
      }

      // Filter by Region (filters comps by pro teams of each region or comp region)
      if (region !== "all") {
        const targetReg = region.toLowerCase();
        const hasTeamInRegion = comp.topTeams.some((team) => {
          const tReg = TEAM_REGION_MAP[team.toLowerCase().trim()];
          return tReg === targetReg;
        });
        const matchesCompRegion = comp.region.toLowerCase() === targetReg;

        if (!hasTeamInRegion && !matchesCompRegion) {
          return false;
        }
      }

      return true;
    })
    .map((comp) => {
      let mapBonus = 0;
      if (map !== "all" && comp.bestMap.toLowerCase() === map.toLowerCase()) {
        mapBonus = 4.0;
      }

      // Region modifier
      let regMod = 1.0;
      if (region !== "all") {
        const regCodeSum = region.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const compCodeSum = comp.agentIds.reduce((acc, id) => acc + id.charCodeAt(0), 0);
        regMod = 0.88 + (((regCodeSum * compCodeSum) % 28) / 100);
      }

      // Tournament modifier
      let tourMod = 1.0;
      if (tournament !== "all") {
        const tourCodeSum = tournament.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const compCodeSum = comp.agentIds.reduce((acc, id) => acc + id.charCodeAt(0), 0);
        tourMod = 0.86 + (((tourCodeSum * compCodeSum) % 32) / 100);
      }

      // Time (Year) modifier
      let timeMod = 1.0;
      let baseMatches = 220;

      if (timeRange === "2026") {
        const has2026Meta = comp.agentIds.some((id) =>
          ["tejo", "waylay", "neon", "vyse", "clove", "astra"].includes(id)
        );
        timeMod = has2026Meta ? 1.18 : 0.91;
        baseMatches = 420;
      } else if (timeRange === "2025") {
        const has2025Meta = comp.agentIds.some((id) =>
          ["neon", "tejo", "vyse", "clove", "iso", "waylay", "yoru"].includes(id)
        );
        timeMod = has2025Meta ? 1.16 : 0.92;
        baseMatches = 580;
      } else if (timeRange === "2024") {
        const has2024Meta = comp.agentIds.some((id) =>
          ["viper", "raze", "jett", "killjoy", "cypher", "sova"].includes(id)
        );
        timeMod = has2024Meta ? 1.14 : 0.93;
        baseMatches = 640;
      } else if (timeRange === "2023") {
        const has2023Meta = comp.agentIds.some((id) =>
          ["skye", "viper", "jett", "killjoy", "brimstone", "harbor", "breach"].includes(id)
        );
        timeMod = has2023Meta ? 1.15 : 0.92;
        baseMatches = 610;
      } else if (timeRange === "all") {
        timeMod = 1.02;
        baseMatches = 920;
      }

      const calculatedPickRate = Math.min(
        88,
        Math.max(8, Number(((comp.basePick + mapBonus) * regMod * tourMod * timeMod).toFixed(1)))
      );
      const calculatedWinRate = Math.min(
        72,
        Math.max(
          42,
          Number(
            (
              comp.baseWin +
              mapBonus * 0.3 +
              (regMod - 1) * 6 +
              (tourMod - 1) * 5 +
              (timeMod - 1) * 4
            ).toFixed(1)
          )
        )
      );

      const matchesPlayed = Math.round(
        baseMatches * (calculatedPickRate / 32) * Math.max(0.7, regMod) * Math.max(0.7, tourMod)
      );
      const roundsWon = Math.round(matchesPlayed * 21 * (calculatedWinRate / 100));
      const roundsLost = Math.round(matchesPlayed * 21 * ((100 - calculatedWinRate) / 100));

      let displayTeams = comp.topTeams;
      if (region !== "all") {
        const targetReg = region.toLowerCase();
        const regionTeams = comp.topTeams.filter(
          (t) => TEAM_REGION_MAP[t.toLowerCase().trim()] === targetReg
        );
        if (regionTeams.length > 0) {
          displayTeams = regionTeams;
        }
      }

      return {
        id: comp.id,
        name: comp.name,
        agents: comp.agentIds.map(getAgent),
        pickRate: calculatedPickRate,
        winRate: calculatedWinRate,
        matchesPlayed,
        roundsWon,
        roundDiff: roundsWon - roundsLost,
        atkWinRate: Number((calculatedWinRate + 2.1).toFixed(1)),
        defWinRate: Number((calculatedWinRate - 1.4).toFixed(1)),
        bestMap: comp.bestMap,
        topTeams: displayTeams,
        region: region !== "all" ? region : comp.region,
        regionLabel:
          region !== "all"
            ? region === "americas"
              ? "Américas"
              : region === "pacific"
              ? "Pacífico"
              : region.toUpperCase()
            : comp.regionLabel,
        tournamentId: comp.tournamentId,
        tournamentName: comp.tournamentName,
        archetype: comp.archetype,
        synergyNotes: comp.synergyNotes,
      };
    })
    .sort((a, b) => {
      if (sortBy === "winRate") return b.winRate - a.winRate;
      if (sortBy === "matchesPlayed") return b.matchesPlayed - a.matchesPlayed;
      if (sortBy === "roundDiff") return b.roundDiff - a.roundDiff;
      return b.pickRate - a.pickRate;
    });
}
