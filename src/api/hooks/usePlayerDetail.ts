import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  PlayerDetailResponse,
  PlayerDetailedStatsResponse,
  PlayerTransferItem,
  PlayerDetailedProfile,
  PlayerMatchCardData,
  PlayerMatchMapDetail,
  PlayerTeammate,
  PlayerTrophy,
  PlayerTrophyResponse,
  PaginatedResponse,
} from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import {
  getMockPlayerBundle,
  generateFallbackPlayerBundle,
  MOCK_PLAYERS_RANKING,
  type MockPlayerCompleteBundle,
} from "@/api/mockPlayersData";

interface TeamRosterResponse {
  team_id: number;
  roster_name?: string;
  players: Array<{
    id: number;
    player_id: number;
    player: {
      id: number;
      ign: string;
      real_name: string | null;
      country: string | null;
      photo_url: string | null;
      vlr_id: string | null;
    };
  }>;
}



function normalizeEventTier(tier: string | null | undefined): PlayerTrophy["event_tier"] {
  const value = (tier || "").toLowerCase();
  if (value.includes("champion")) return "champions";
  if (value.includes("master")) return "masters";
  if (value.includes("kickoff")) return "kickoff";
  if (value.includes("regional")) return "regional";
  if (value.includes("challenger")) return "challengers";
  return "regional";
}

export function usePlayerDetail(idOrVlr: string | undefined) {
  const { setSourceStatus } = useDataSource();

  // 1. Resolve o cadastro do atleta diretamente no banco da API (/players/{id})
  const playerProfileQuery = useQuery<PlayerDetailResponse | null>({
    queryKey: ["player-profile-live", idOrVlr],
    queryFn: async () => {
      if (!idOrVlr) return null;

      // Tentativa 1: Endpoint direto com o parâmetro da URL (id interno ou vlr_id)
      try {
        const { data } = await api.get(`/api/v1/players/${idOrVlr}`);
        if (data && data.id) return data;
      } catch {
        // Tenta busca caso a rota direta falhe
      }

      // Tentativa 2: Busca por nickname exato na API
      try {
        const { data: searchData } = await api.get("/api/v1/players", {
          params: { ign: idOrVlr, page: 1, page_size: 1 },
        });
        if (searchData?.items?.length > 0) {
          const found = searchData.items[0];
          // Se tiver vlr_id, busca com ele
          if (found.vlr_id) {
            try {
              const { data: detailData } = await api.get(`/api/v1/players/${found.vlr_id}`);
              if (detailData?.id) return detailData;
            } catch {
              return found;
            }
          }
          return found;
        }
      } catch (err) {
        console.warn("[SpikeData] Falha na busca por IGN:", err);
      }

      return null;
    },
    enabled: Boolean(idOrVlr),
    staleTime: 1000 * 60 * 10,
  });

  const resolvedPlayer = playerProfileQuery.data;

  // Fallback para dados simulados locais (MOCK_PLAYERS_BUNDLES + MOCK_PLAYERS_RANKING)
  // quando o backend estiver offline ou sem retorno para o ID solicitado.
  const mockBundle = useMemo<MockPlayerCompleteBundle | null>(() => {
    if (resolvedPlayer || playerProfileQuery.isLoading || !idOrVlr) return null;

    const direct = getMockPlayerBundle(idOrVlr);
    if (direct) return direct;

    const cleanKey = idOrVlr.trim().toLowerCase();
    const rankingMatch = MOCK_PLAYERS_RANKING.find(
      (p) =>
        String(p.id) === cleanKey ||
        String(p.vlr_id).toLowerCase() === cleanKey ||
        p.ign.toLowerCase() === cleanKey
    );

    if (!rankingMatch) return null;

    return generateFallbackPlayerBundle(rankingMatch.vlr_id || rankingMatch.id, {
      id: rankingMatch.id,
      vlr_id: rankingMatch.vlr_id,
      ign: rankingMatch.ign,
      real_name: rankingMatch.real_name,
      country: rankingMatch.country,
      photo_url: rankingMatch.photo_url,
      role: rankingMatch.role,
      current_team: rankingMatch.team
        ? {
            id: 100 + rankingMatch.id,
            name: rankingMatch.team.name,
            tag: rankingMatch.team.tag,
            logo_url: rankingMatch.team.logo_url,
            region: rankingMatch.team.region,
          }
        : null,
    });
  }, [resolvedPlayer, playerProfileQuery.isLoading, idOrVlr]);

  const playerId = resolvedPlayer?.id ? String(resolvedPlayer.id) : undefined;
  const vlrId = resolvedPlayer?.vlr_id;

  // 2. Query de Estatísticas Agregadas e Agent Breakdown (/stats/players/{id})
  const statsQuery = useQuery<PlayerDetailedStatsResponse | null>({
    queryKey: ["player-stats-live", vlrId, playerId],
    queryFn: async () => {
      // Tenta pelo vlr_id primeiro
      if (vlrId) {
        try {
          const { data } = await api.get(`/api/v1/stats/players/${vlrId}`);
          if (data && (data.maps_played !== undefined || data.player_id)) return data;
        } catch {
          // segue para próxima tentativa
        }
      }

      // Tenta pelo id numérico
      // Só sem vlr_id: a rota dá prioridade ao vlr_id, e o id interno poderia trazer outro jogador.
      if (playerId && !vlrId) {
        try {
          const { data } = await api.get(`/api/v1/stats/players/${playerId}`);
          if (data && (data.maps_played !== undefined || data.player_id)) return data;
        } catch {
          // segue
        }
      }

      return null;
    },
    enabled: Boolean(vlrId || playerId),
    staleTime: 1000 * 60 * 5,
  });



  // 4. Query de Transferências Reais (/transfers?player_id={id})
  const transfersQuery = useQuery<PaginatedResponse<PlayerTransferItem> | null>({
    queryKey: ["player-transfers-live", playerId],
    queryFn: async () => {
      if (!playerId) return null;
      try {
        const { data } = await api.get("/api/v1/transfers", {
          params: { player_id: Number(playerId), page: 1, page_size: 50 },
        });
        return data;
      } catch (err) {
        console.warn("[SpikeData] Falha ao carregar transferências da API:", err);
        return null;
      }
    },
    enabled: Boolean(playerId),
    staleTime: 1000 * 60 * 10,
  });

  // 4b. Query de Troféus Reais (/players/{id}/trophies)
  const trophiesQuery = useQuery<PlayerTrophyResponse[]>({
    queryKey: ["player-trophies-live", vlrId, playerId],
    queryFn: async () => {
      const identifiers = [vlrId, playerId].filter(Boolean) as string[];
      for (const identifier of identifiers) {
        try {
          const { data } = await api.get(`/api/v1/players/${identifier}/trophies`);
          if (Array.isArray(data)) return data as PlayerTrophyResponse[];
        } catch {
          // tenta o próximo identificador
        }
      }
      return [];
    },
    enabled: Boolean(vlrId || playerId),
    staleTime: 1000 * 60 * 10,
  });

  // Identifica a transferência mais recente para extrair o time atual (priorizando clube real)
  const latestTransfer = useMemo(() => {
    if (!transfersQuery.data?.items?.length) return null;
    const realClub = transfersQuery.data.items.find(
      (t) =>
        t.to_team &&
        t.to_team.name.toLowerCase() !== "f/a" &&
        t.to_team.name.toLowerCase() !== "brazil" &&
        t.to_team.id !== 99
    );
    return realClub || transfersQuery.data.items[0];
  }, [transfersQuery.data]);

  // Coleta todos os IDs de clubes onde o atleta jogou
  const playerClubIds = useMemo(() => {
    const ids = new Set<number>();
    if (latestTransfer?.to_team_id) ids.add(latestTransfer.to_team_id);
    transfersQuery.data?.items?.forEach((t) => {
      if (t.to_team_id && t.to_team_id !== 99 && t.to_team?.name?.toLowerCase() !== "brazil") {
        ids.add(t.to_team_id);
      }
      if (t.from_team_id && t.from_team_id !== 99 && t.from_team?.name?.toLowerCase() !== "brazil") {
        ids.add(t.from_team_id);
      }
    });
    return Array.from(ids);
  }, [latestTransfer, transfersQuery.data]);

  const playerCountry = resolvedPlayer?.country?.toUpperCase() || "";
  const playerRegion = useMemo(() => {
    if (["BRAZIL", "UNITED STATES", "CANADA", "ARGENTINA", "CHILE"].includes(playerCountry)) {
      return "americas";
    }
    if (
      ["SPAIN", "FRANCE", "UNITED KINGDOM", "TURKEY", "RUSSIA", "FINLAND", "SWEDEN", "POLAND", "GERMANY"].includes(
        playerCountry
      )
    ) {
      return "emea";
    }
    if (["SOUTH KOREA", "JAPAN", "SINGAPORE", "THAILAND", "INDONESIA", "PHILIPPINES"].includes(playerCountry)) {
      return "pacific";
    }
    if (["CHINA"].includes(playerCountry)) {
      return "china";
    }
    return "americas";
  }, [playerCountry]);

  // 5. Query de Partidas Oficiais Reais do Circuito (/matches)
  const matchesQuery = useQuery({
    queryKey: ["vct-matches-live", playerRegion],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/matches", {
          params: { region: playerRegion, page: 1, page_size: 100 },
        });
        return (data?.items as any[]) || [];
      } catch {
        return [];
      }
    },
    staleTime: 1000 * 60 * 10,
  });

  // 6. Query da Agenda Oficial de Próximas Partidas (/matches/schedule)
  const scheduleQuery = useQuery({
    queryKey: ["vct-schedule-live", playerRegion],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/matches/schedule", {
          params: { region: playerRegion, days: 30 },
        });
        return Array.isArray(data) ? (data as any[]) : [];
      } catch {
        return [];
      }
    },
    staleTime: 1000 * 60 * 10,
  });

  // 7. Query do Elenco do Time Atual (/teams/{id}/roster) para obter teammates reais
  const currentTeamId = latestTransfer?.to_team_id || (latestTransfer?.to_team as any)?.id;
  const rosterQuery = useQuery<TeamRosterResponse | null>({
    queryKey: ["player-team-roster-live", currentTeamId],
    queryFn: async () => {
      if (!currentTeamId) return null;
      try {
        const { data } = await api.get(`/api/v1/teams/${currentTeamId}/roster`, {
          params: { id_type: "internal" },
        });
        return data;
      } catch (err) {
        console.warn("[SpikeData] Falha ao carregar elenco do time:", err);
        return null;
      }
    },
    enabled: Boolean(currentTeamId),
    staleTime: 1000 * 60 * 10,
  });

  // 8. Montagem dos dados finais (Live API com fallback transparente para Mock Bundle)
  const profile = useMemo<PlayerDetailedProfile | null>(() => {
    if (!resolvedPlayer) {
      return mockBundle?.profile ?? null;
    }

    // Determina a role principal com base no agente mais jogado no breakdown real
    let primaryRole = "Pro Player";
    if (statsQuery.data?.agent_breakdown && statsQuery.data.agent_breakdown.length > 0) {
      const topRole = statsQuery.data.agent_breakdown[0].agent?.role;
      if (topRole) {
        primaryRole = topRole.charAt(0).toUpperCase() + topRole.slice(1);
      }
    }

    // Teammates vindos exclusivamente da rota de roster
    let teammates: PlayerTeammate[] = [];
    if (rosterQuery.data?.players?.length) {
      teammates = rosterQuery.data.players
        .filter((rp) => String(rp.player_id) !== String(resolvedPlayer.id))
        .map((rp) => ({
          id: rp.player_id,
          ign: rp.player.ign,
          real_name: rp.player.real_name || undefined,
          country: rp.player.country,
          photo_url: rp.player.photo_url,
          role: "Pro Player",
        }));
    }

    return {
      id: resolvedPlayer.id,
      ign: resolvedPlayer.ign,
      real_name: resolvedPlayer.real_name,
      country: resolvedPlayer.country,
      birthday: resolvedPlayer.birthday,
      photo_url: resolvedPlayer.photo_url,
      vlr_url: resolvedPlayer.vlr_url,
      vlr_id: resolvedPlayer.vlr_id,
      is_active: resolvedPlayer.is_active,
      role: primaryRole,
      current_team: latestTransfer?.to_team
        ? {
            id: latestTransfer.to_team.id,
            name: latestTransfer.to_team.name,
            tag: latestTransfer.to_team.tag || latestTransfer.to_team.name.slice(0, 3).toUpperCase(),
            logo_url: latestTransfer.to_team.logo_url || null,
            region: latestTransfer.to_team.country || "VCT",
            joined_at: latestTransfer.transfer_date || undefined,
          }
        : null,
      teammates,
    };
  }, [resolvedPlayer, mockBundle, statsQuery.data, latestTransfer, rosterQuery.data]);

  // Lista dos IDs das partidas completadas do(s) time(s) do jogador (ordenadas da mais recente para a mais antiga)
  const candidateMatchIds = useMemo<number[]>(() => {
    const all = (matchesQuery.data || []) as any[];
    const teamMatches = all.filter(
      (m) =>
        m.status === "completed" &&
        playerClubIds.some((cid) => m.team_a_id === cid || m.team_b_id === cid)
    );
    teamMatches.sort(
      (a, b) =>
        new Date(b.completed_at || b.scheduled_at).getTime() -
        new Date(a.completed_at || a.scheduled_at).getTime()
    );
    return teamMatches.slice(0, 15).map((m) => m.id as number);
  }, [matchesQuery.data, playerClubIds]);

  // Query dos dados reais detalhados de mapas e stats de cada partida (/matches/{id}/stats)
  const matchStatsQuery = useQuery({
    queryKey: ["player-candidate-match-stats", candidateMatchIds],
    queryFn: async () => {
      if (!candidateMatchIds.length) return [];
      const results = await Promise.all(
        candidateMatchIds.map(async (matchId) => {
          try {
            const { data } = await api.get(`/api/v1/matches/${matchId}/stats`, {
              params: { id_type: "internal" },
            });
            return { matchId, stats: Array.isArray(data) ? data : [] };
          } catch {
            return { matchId, stats: [] };
          }
        })
      );
      return results;
    },
    enabled: candidateMatchIds.length > 0,
    staleTime: 1000 * 60 * 15,
  });

  // Lista de partidas oficiais reais com mapas e estatísticas exatas de cada confronto
  const matches = useMemo<PlayerMatchCardData[]>(() => {
    // 1. Partidas Agendadas REAIS vindas exclusivamente da rota oficial (/matches/schedule)
    const upcomingList: PlayerMatchCardData[] = [];
    if (scheduleQuery.data && scheduleQuery.data.length > 0) {
      const upcomingForTeam = scheduleQuery.data.filter((m: any) =>
        playerClubIds.some((cid) => m.team_a_id === cid || m.team_b_id === cid)
      );
      upcomingForTeam.forEach((m: any) => {
        const isTeamA = currentTeamId
          ? m.team_a_id === currentTeamId
          : playerClubIds.includes(m.team_a_id);
        const myTeam = isTeamA ? m.team_a : m.team_b;
        const oppTeam = isTeamA ? m.team_b : m.team_a;
        upcomingList.push({
          match_id: `schedule-${m.id}`,
          tournament_name:
            m.tournament_name ||
            m.tournament?.name ||
            `VCT 2026: ${playerRegion.toUpperCase()} Stage 2`,
          stage_name: m.stage_name || m.stage?.name,
          date: m.scheduled_at || new Date().toISOString(),
          status: "upcoming",
          team: {
            id: myTeam?.id || 0,
            name: myTeam?.name || "Player's Team",
            tag: myTeam?.tag || myTeam?.name?.slice(0, 3)?.toUpperCase(),
            logo_url: myTeam?.logo_url || null,
          },
          opponent: {
            id: oppTeam?.id || 0,
            name: oppTeam?.name || "VCT Opponent",
            tag: oppTeam?.tag || oppTeam?.name?.slice(0, 3)?.toUpperCase(),
            logo_url: oppTeam?.logo_url || null,
          },
          maps: [],
        });
      });
    }

    // 2. Partidas Concluídas: Correlaciona as partidas do banco com os mapas reais via /matches/{id}/stats
    const all = (matchesQuery.data || []) as any[];
    const matchStatsMap = new Map<number, any[]>();
    (matchStatsQuery.data || []).forEach((item) => {
      matchStatsMap.set(item.matchId, item.stats);
    });

    const completedList: PlayerMatchCardData[] = [];
    const transfers = transfersQuery.data?.items || [];

    for (const matchId of candidateMatchIds) {
      const realMatch = all.find((m) => m.id === matchId);
      if (!realMatch) continue;

      const matchDateStr = realMatch.completed_at || realMatch.scheduled_at || "";
      const matchTime = matchDateStr ? new Date(matchDateStr).getTime() : 0;

      // Determina o clube em que o atleta atuava na data exata da partida
      let activeTeamId = currentTeamId;
      const validTransfers = transfers.filter(
        (t) =>
          t.to_team_id &&
          t.to_team_id !== 99 &&
          t.to_team?.name?.toLowerCase() !== "brazil" &&
          Boolean(t.transfer_date)
      );
      validTransfers.sort(
        (a, b) =>
          new Date(b.transfer_date || 0).getTime() - new Date(a.transfer_date || 0).getTime()
      );
      for (const t of validTransfers) {
        if (t.transfer_date && new Date(t.transfer_date).getTime() <= matchTime) {
          activeTeamId = t.to_team_id;
          break;
        }
      }

      // Identifica com precisão se o atleta estava no Time A ou no Time B
      let isPlayerTeamA = realMatch.team_a_id === activeTeamId;
      if (!isPlayerTeamA && realMatch.team_b_id !== activeTeamId) {
        isPlayerTeamA =
          playerClubIds.includes(realMatch.team_a_id) &&
          !playerClubIds.includes(realMatch.team_b_id);
      }

      const myTeam = isPlayerTeamA ? realMatch.team_a : realMatch.team_b;
      const oppTeam = isPlayerTeamA ? realMatch.team_b : realMatch.team_a;

      const scoreTeam = isPlayerTeamA ? realMatch.score_team_a : realMatch.score_team_b;
      const scoreOpp = isPlayerTeamA ? realMatch.score_team_b : realMatch.score_team_a;

      const matchMapsWithStats = matchStatsMap.get(matchId) || [];
      const playedMaps: PlayerMatchMapDetail[] = [];

      let totalRating = 0;
      let totalAcs = 0;
      let totalKills = 0;
      let totalDeaths = 0;
      let totalAdr = 0;
      let totalHs = 0;
      let validStatCount = 0;

      for (const mapObj of matchMapsWithStats) {
        const pStat = mapObj.player_stats?.find(
          (p: any) =>
            String(p.player_id) === String(resolvedPlayer?.id) ||
            String(p.player?.vlr_id) === String(resolvedPlayer?.vlr_id)
        );
        if (!pStat) continue;

        const rawMapName = mapObj.map?.name || "";
        const agentName = pStat.agent?.name || "";

        // Ignora mapas de placeholder / não disputados (TBD, W.O., agente "Unknown" ou 0 rounds jogados)
        const isPlaceholderMap =
          !rawMapName ||
          rawMapName.toUpperCase() === "TBD" ||
          agentName.toLowerCase() === "unknown" ||
          (!pStat.rounds_played &&
            mapObj.score_team_a === 0 &&
            mapObj.score_team_b === 0 &&
            pStat.kills === 0 &&
            pStat.deaths === 0);

        if (isPlaceholderMap) continue;

        const mapScoreTeam = isPlayerTeamA ? mapObj.score_team_a : mapObj.score_team_b;
        const mapScoreOpp = isPlayerTeamA ? mapObj.score_team_b : mapObj.score_team_a;

        const ratingNum = Number(pStat.rating || 0);
        const acsNum = Number(pStat.acs || 0);
        const killsNum = Number(pStat.kills || 0);
        const deathsNum = Number(pStat.deaths || 0);
        const assistsNum = Number(pStat.assists || 0);
        const adrNum = Number(pStat.adr || 0);
        const hsNum = Number(pStat.hs_percent || 0);
        const fkNum = Number(pStat.first_kills || 0);
        const fkDiffNum =
          pStat.fk_diff !== null && pStat.fk_diff !== undefined
            ? pStat.fk_diff
            : fkNum - Number(pStat.first_deaths || 0);

        const kdNum = Number(
          pStat.kd_ratio ||
            (deathsNum > 0 ? (killsNum / deathsNum).toFixed(2) : killsNum)
        );

        if (ratingNum > 0) {
          totalRating += ratingNum;
          totalAcs += acsNum;
          totalAdr += adrNum;
          totalHs += hsNum;
          validStatCount++;
        }
        totalKills += killsNum;
        totalDeaths += deathsNum;

        playedMaps.push({
          map_name: rawMapName,
          score_team: mapScoreTeam,
          score_opponent: mapScoreOpp,
          agent: {
            name: agentName,
            icon_url: pStat.agent?.icon_url || getAgentCdnFallbackIcon(agentName),
          },
          kills: killsNum,
          deaths: deathsNum,
          assists: assistsNum,
          rating: ratingNum,
          acs: acsNum,
          kd_ratio: kdNum,
          adr: adrNum,
          hs_percent: hsNum,
          first_kills: fkNum,
          fk_diff: fkDiffNum,
          clutches: pStat.clutches_won || 0,
        });
      }

      // Se a partida não teve mapas genuinamente disputados pelo atleta (ex: W.O., forfeit ou sem registro de mapas), pula
      if (playedMaps.length === 0) {
        continue;
      }

      const avgRating =
        validStatCount > 0 ? Number((totalRating / validStatCount).toFixed(2)) : undefined;
      const avgAcs = validStatCount > 0 ? Math.round(totalAcs / validStatCount) : undefined;
      const avgKd =
        totalDeaths > 0
          ? Number((totalKills / totalDeaths).toFixed(2))
          : totalKills > 0
          ? totalKills
          : undefined;
      const avgAdr = validStatCount > 0 ? Math.round(totalAdr / validStatCount) : undefined;
      const avgHs = validStatCount > 0 ? Math.round(totalHs / validStatCount) : undefined;

      const isWin =
        scoreTeam !== undefined && scoreOpp !== undefined ? scoreTeam > scoreOpp : undefined;

      completedList.push({
        match_id: realMatch.id,
        tournament_name:
          realMatch.tournament_name || `VCT 2026: ${playerRegion.toUpperCase()} Stage 2`,
        stage_name: realMatch.stage_name,
        date: matchDateStr || new Date().toISOString(),
        status: "completed",
        team: {
          id: myTeam?.id || 0,
          name: myTeam?.name || "Player's Team",
          tag: myTeam?.tag || myTeam?.name?.slice(0, 3)?.toUpperCase(),
          logo_url: myTeam?.logo_url || null,
        },
        opponent: {
          id: oppTeam?.id || 0,
          name: oppTeam?.name || "VCT Opponent",
          tag: oppTeam?.tag || oppTeam?.name?.slice(0, 3)?.toUpperCase(),
          logo_url: oppTeam?.logo_url || null,
        },
        result: isWin ? "win" : "loss",
        score_team: scoreTeam,
        score_opponent: scoreOpp,
        avg_rating: avgRating,
        avg_acs: avgAcs,
        avg_kd: avgKd,
        avg_adr: avgAdr,
        avg_hs: avgHs,
        maps: playedMaps,
      });
    }

    return [...upcomingList, ...completedList];
  }, [
    scheduleQuery.data,
    matchesQuery.data,
    candidateMatchIds,
    matchStatsQuery.data,
    playerClubIds,
    currentTeamId,
    resolvedPlayer,
    transfersQuery.data,
    playerRegion,
  ]);

  const transfers = useMemo<PlayerTransferItem[]>(() => {
    return transfersQuery.data?.items || [];
  }, [transfersQuery.data]);

  const trophies = useMemo<PlayerTrophy[]>(() => {
    const items = trophiesQuery.data || [];
    return items.map((tr) => ({
      id: String(tr.id),
      tournament_name: tr.tournament_name || "—",
      event_tier: normalizeEventTier(tr.event_tier),
      placement: tr.placement === 2 ? 2 : tr.placement === 3 ? 3 : 1,
      year: tr.year ?? 0,
      team_name: tr.team_name || "—",
      team_tag: tr.team_tag || undefined,
      team_logo: tr.team_logo || null,
    }));
  }, [trophiesQuery.data]);

  const agentPool = useMemo(() => {
    return statsQuery.data?.agent_breakdown || [];
  }, [statsQuery.data]);

  // Atualiza status no DataSourceContext
  useEffect(() => {
    if (resolvedPlayer || statsQuery.data) {
      setSourceStatus("playerProfile", "live", {
        name: { en: "Player Profile & Stats", pt: "Perfil & Estatísticas do Jogador" },
        module: { en: "Player Detail Page", pt: "Página de Detalhes do Jogador" },
        details: {
          en: "Loaded 100% directly from database endpoints (/players, /stats, /transfers, /roster)",
          pt: "Carregado 100% diretamente dos endpoints do banco (/players, /stats, /transfers, /roster)",
        },
      });
    } else if (mockBundle) {
      setSourceStatus("playerProfile", "mock", {
        name: { en: "Player Profile & Stats", pt: "Perfil & Estatísticas do Jogador" },
        module: { en: "Player Detail Page", pt: "Página de Detalhes do Jogador" },
        details: {
          en: "API offline — using curated local player dossier (MOCK_PLAYERS_BUNDLES)",
          pt: "API offline — exibindo dossiê local simulado (MOCK_PLAYERS_BUNDLES)",
        },
      });
    }
  }, [resolvedPlayer, statsQuery.data, mockBundle, setSourceStatus]);

  const isUsingMock = Boolean(!resolvedPlayer && mockBundle);
  const isLoading = playerProfileQuery.isLoading && !resolvedPlayer;

  return {
    player: profile,
    stats: isUsingMock ? mockBundle!.stats : statsQuery.data ?? null,
    transfers: isUsingMock ? mockBundle!.transfers : transfers,
    trophies: isUsingMock ? mockBundle!.trophies : trophies,
    matches: isUsingMock ? mockBundle!.matches : matches,
    isMatchesLoading: isUsingMock
      ? false
      : matchesQuery.isLoading || (candidateMatchIds.length > 0 && matchStatsQuery.isLoading),
    teammates: profile?.teammates ?? [],
    agentPool: isUsingMock ? mockBundle!.stats.agent_breakdown || [] : agentPool,
    isLoading,
    isError: playerProfileQuery.isError && !profile,
  };
}
