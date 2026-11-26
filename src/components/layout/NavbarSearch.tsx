import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Users, MapPin, Layers, FileText, ArrowRight, Sparkles, User } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { VALORANT_AGENTS, MAPS_LIST } from "@/api/mockAgentsData";
import { PRO_TEAMS_LIST } from "@/api/mockMapsData";
import { useApiAgents, useApiMaps } from "@/api/hooks/useApiAgents";
import { useApiTeams } from "@/api/hooks/useApiTeams";

interface SearchResultItem {
  id: string;
  category: "agent" | "map" | "team" | "player" | "page";
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  path: string;
}

export default function NavbarSearch({
  fullWidth = false,
  onNavigate,
}: {
  fullWidth?: boolean;
  onNavigate?: () => void;
}) {
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut to focus search: press '/' or 'Ctrl+K' / 'Cmd+K'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isInput = activeTag === "input" || activeTag === "textarea" || (document.activeElement as HTMLElement)?.isContentEditable;

      if ((e.key === "/" && !isInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setIsOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Live search for players from official API
  const playersQuery = useQuery({
    queryKey: ["navbar-players-search", query],
    queryFn: async () => {
      const q = query.trim();
      if (!q) return [];
      try {
        const { data } = await api.get("/api/v1/players", {
          params: { ign: q, page: 1, page_size: 5 },
        });
        return data.items || [];
      } catch {
        return [];
      }
    },
    enabled: query.trim().length > 0,
    staleTime: 1000 * 60 * 5,
  });

  // Live catalogs (agents, maps, teams) from official API with static fallback
  const agentsQuery = useApiAgents({ page_size: 100 });
  const mapsQuery = useApiMaps({ is_active: true, page_size: 100 });
  const teamsQuery = useApiTeams({ page_size: 100 });

  // Server-side team search
  const teamSearchQuery = useQuery({
    queryKey: ["navbar-teams-search", query],
    queryFn: async () => {
      const q = query.trim();
      if (!q) return [];
      try {
        const { data } = await api.get("/api/v1/teams", {
          params: { name: q, page_size: 5 },
        });
        return data.items || [];
      } catch {
        return [];
      }
    },
    enabled: query.trim().length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const agentsCatalog = useMemo(() => {
    if (agentsQuery.data?.items?.length) {
      return agentsQuery.data.items.map((a) => ({
        id: String(a.id),
        name: a.name,
        role: a.role ? a.role.charAt(0).toUpperCase() + a.role.slice(1) : a.role,
      }));
    }
    return VALORANT_AGENTS.map((a) => ({ id: a.id, name: a.name, role: a.role }));
  }, [agentsQuery.data]);

  const mapsCatalog = useMemo(() => {
    if (mapsQuery.data?.items?.length) {
      return mapsQuery.data.items.map((m) => ({ id: m.code || m.name, name: m.name }));
    }
    return MAPS_LIST.map((m) => ({ id: m.id, name: m.name }));
  }, [mapsQuery.data]);

  const teamsCatalog = useMemo(() => {
    if (teamsQuery.data?.length) {
      return teamsQuery.data.map((team) => ({
        id: team.name,
        name: team.name,
        region: team.country || "VCT",
      }));
    }
    return PRO_TEAMS_LIST.map((team) => ({ id: team.id, name: team.name, region: `VCT ${team.region}` }));
  }, [teamsQuery.data]);

  // Filtered search results
  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    // If query is empty, show curated popular suggestions
    if (!q) {
      const topAgents: SearchResultItem[] = agentsCatalog.slice(0, 2).map((a) => ({
        id: `agent-${a.id}`,
        category: "agent",
        title: a.name,
        subtitle: language === "pt" ? (t.roles as any)[a.role] || a.role : a.role,
        badge: a.role,
        path: `/agents?search=${encodeURIComponent(a.name)}`,
      }));

      const topMaps: SearchResultItem[] = mapsCatalog.slice(0, 2).map((m) => ({
        id: `map-${m.id}`,
        category: "map",
        title: m.name,
        subtitle: "Map",
        badge: "MAP",
        path: `/maps?search=${encodeURIComponent(m.name)}`,
      }));

      const topTeams: SearchResultItem[] = teamsCatalog.slice(0, 2).map((team) => ({
        id: `team-${team.id}`,
        category: "team",
        title: team.name,
        subtitle: team.region || "Pro Team",
        badge: "TEAM",
        path: `/teams/${encodeURIComponent(team.id)}`,
      }));

      return [...topAgents, ...topMaps, ...topTeams];
    }

    const items: SearchResultItem[] = [];

    // Search Players (Live from API)
    if (playersQuery.data && Array.isArray(playersQuery.data)) {
      for (const p of playersQuery.data) {
        items.push({
          id: `player-${p.id}`,
          category: "player",
          title: p.ign,
          subtitle: p.real_name ? `${p.real_name} • ${p.country || "VCT"}` : p.country || "VCT Pro",
          badge: "PRO",
          badgeColor: "#ff4655",
          path: `/players/${p.vlr_id || p.id}`,
        });
      }
    }

    // Search Teams (Live from API)
    if (teamSearchQuery.data && Array.isArray(teamSearchQuery.data)) {
      for (const team of teamSearchQuery.data) {
        items.push({
          id: `team-${team.id}`,
          category: "team",
          title: team.name,
          subtitle: team.region || (team.country ? `VCT • ${team.country}` : "Pro Team"),
          badge: "TEAM",
          path: `/teams/${team.vlr_id || team.id}`,
        });
      }
    }

    // Search Agents
    for (const agent of agentsCatalog) {
      const nameMatch = agent.name.toLowerCase().includes(q);
      const roleMatch = agent.role.toLowerCase().includes(q);
      if (nameMatch || roleMatch) {
        items.push({
          id: `agent-${agent.id}`,
          category: "agent",
          title: agent.name,
          subtitle: language === "pt" ? (t.roles as any)[agent.role] || agent.role : agent.role,
          badge: agent.role,
          path: `/agents?search=${encodeURIComponent(agent.name)}`,
        });
      }
    }

    // Search Maps
    for (const map of mapsCatalog) {
      if (map.name.toLowerCase().includes(q)) {
        items.push({
          id: `map-${map.id}`,
          category: "map",
          title: map.name,
          subtitle: "Map",
          badge: "MAP",
          path: `/maps?search=${encodeURIComponent(map.name)}`,
        });
      }
    }

    // Search Teams / Comps (catalog fallback for offline mode)
    if (!teamSearchQuery.data || teamSearchQuery.data.length === 0) {
      for (const team of teamsCatalog) {
        if (team.name.toLowerCase().includes(q) || team.id.toLowerCase().includes(q)) {
          items.push({
            id: `team-${team.id}`,
            category: "team",
            title: team.name,
            subtitle: team.region || "Pro Team",
            badge: "TEAM",
            path: `/comps?search=${encodeURIComponent(team.name)}`,
          });
        }
      }
    }

    // Search Pages
    const pages = [
      { name: t.nav.agents, path: "/agents" },
      { name: t.nav.comps, path: "/comps" },
      { name: t.nav.maps, path: "/maps" },
      { name: t.nav.players, path: "/players" },
      { name: t.nav.teams, path: "/teams" },
      { name: t.nav.matches, path: "/matches" },
      { name: t.nav.tournaments, path: "/tournaments" },
      { name: t.nav.patches, path: "/patches" },
      { name: t.nav.arena, path: "/arena" },
    ];

    for (const page of pages) {
      if (page.name.toLowerCase().includes(q)) {
        items.push({
          id: `page-${page.path}`,
          category: "page",
          title: page.name,
          subtitle: t.nav.searchPageSubtitle,
          badge: "PAGE",
          path: page.path,
        });
      }
    }

    return items.slice(0, 8);
  }, [query, language, t, playersQuery.data, agentsCatalog, mapsCatalog, teamsCatalog, teamSearchQuery.data]);

  const handleSelect = (item: SearchResultItem) => {
    navigate(item.path);
    setIsOpen(false);
    inputRef.current?.blur();
    onNavigate?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelect(results[selectedIndex]);
      } else if (results.length > 0) {
        handleSelect(results[0]);
      } else if (query.trim()) {
        navigate(`/agents?search=${encodeURIComponent(query.trim())}`);
        setIsOpen(false);
        inputRef.current?.blur();
        onNavigate?.();
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const getCategoryIcon = (category: SearchResultItem["category"]) => {
    switch (category) {
      case "player":
        return <User className="w-3.5 h-3.5 text-primary flex-shrink-0" />;
      case "agent":
        return <Users className="w-3.5 h-3.5 text-primary flex-shrink-0" />;
      case "map":
        return <MapPin className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />;
      case "team":
        return <Layers className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />;
      case "page":
        return <FileText className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        fullWidth ? "max-w-none" : "max-w-[200px] sm:max-w-[230px] md:max-w-[260px]"
      }`}
    >
      {/* Search Input Bar */}
      <div
        className={`flex items-center h-8 bg-card-alt border transition-colors duration-200 focus-within:ring-2 focus-within:ring-primary ${
          isOpen
            ? "border-primary bg-card"
            : "border-white/20 hover:border-white/35"
        }`}
      >
        <Search
          className={`w-3.5 h-3.5 ml-2.5 flex-shrink-0 transition-colors ${
            isOpen ? "text-primary" : "text-muted-fg"
          }`}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={t.nav.searchPlaceholder}
          className="h-full w-full bg-transparent px-2 font-mono text-xs text-white placeholder:text-muted-fg focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="p-1 mr-1 text-muted-fg hover:text-white transition-colors cursor-pointer"
            title={t.nav.searchClear}
            aria-label={t.nav.searchClear}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd
            className="hidden sm:inline-flex items-center px-1.5 py-0.5 mr-1.5 font-mono text-xs text-muted-fg bg-white/5 border border-white/15 rounded-xs select-none pointer-events-none"
            title={t.nav.searchShortcutHint}
          >
            /
          </kbd>
        )}
      </div>

      {/* Dropdown Floating Menu */}
      {isOpen && (
        <div
          className={`clip-card absolute top-full mt-2 z-50 bg-card border border-border-red shadow-[0_16px_48px_rgba(0,0,0,0.85)] p-2 flex flex-col gap-1 max-h-[380px] overflow-y-auto fade-in ${
            fullWidth ? "left-0 right-0 w-full" : "right-0 w-[300px] sm:w-[340px] max-w-[90vw]"
          }`}
        >
          {/* Section Header */}
          <div className="flex items-center justify-between px-2 py-1 border-b border-border/60">
            <span className="font-mono text-xs tracking-[0.08em] text-muted-fg uppercase font-bold flex items-center gap-1">
              {!query.trim() && <Sparkles className="w-3 h-3 text-primary" />}
              {!query.trim() ? t.nav.searchPopular : `${results.length} ${language === "pt" ? "resultados" : "results"}`}
            </span>
            <span className="font-mono text-xs text-muted-fg">↵ Enter</span>
          </div>

          {/* Results List */}
          {results.length > 0 ? (
            <div className="flex flex-col gap-0.5 mt-1">
              {results.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between gap-2 p-2 text-left transition-colors duration-150 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isSelected
                        ? "bg-primary/15 border-primary/50 text-white"
                        : "bg-transparent border-transparent hover:bg-white/5 text-fg-dim hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center justify-center w-6 h-6 rounded-xs bg-white/5 border border-white/10 flex-shrink-0">
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-display text-[13px] font-bold tracking-wide uppercase truncate leading-tight text-white">
                          {item.title}
                        </span>
                        <span className="font-mono text-xs text-muted-fg truncate leading-tight">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {item.badge && (
                        <span
                          className="font-mono text-xs px-1.5 py-0.5 uppercase tracking-wider font-bold border"
                          style={{
                            borderColor: item.badgeColor ? `${item.badgeColor}60` : "rgba(255,255,255,0.15)",
                            backgroundColor: item.badgeColor ? `${item.badgeColor}15` : "rgba(255,255,255,0.05)",
                            color: item.badgeColor || "#b6bdd3",
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                      <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? "text-primary translate-x-0.5" : "text-muted-fg"}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-center text-muted-fg font-mono text-xs">
              {t.nav.searchNoResults} &quot;{query}&quot;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
