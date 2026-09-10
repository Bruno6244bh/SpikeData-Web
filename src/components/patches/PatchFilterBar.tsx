import React from "react";
import type { PatchFiltersState } from "@/api/hooks/usePatches";
import type { ChangeType } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { Search, RotateCcw, TrendingUp, TrendingDown, RefreshCw, SlidersHorizontal, User } from "lucide-react";

interface PatchFilterBarProps {
  filters: PatchFiltersState;
  availableAgents: string[];
  totalNotes?: number;
  onSearchChange: (search: string) => void;
  onAgentChange: (agent: string) => void;
  onChangeTypeChange: (changeType: "all" | ChangeType) => void;
  onReset: () => void;
}

export default function PatchFilterBar({
  filters,
  availableAgents,
  onSearchChange,
  onAgentChange,
  onChangeTypeChange,
  onReset,
}: PatchFilterBarProps) {
  const { t } = useLanguage();

  const isFiltered =
    filters.search.trim() !== "" ||
    filters.agent !== "all" ||
    filters.changeType !== "all";

  const changeTypeOptions: Array<{
    id: "all" | ChangeType;
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
    activeClass: string;
  }> = [
    {
      id: "all",
      label: t.patches.allTypes,
      activeClass: "bg-primary text-white border-primary",
    },
    {
      id: "Buff",
      label: t.patches.typeBuff,
      icon: TrendingUp,
      activeClass: "bg-emerald-600 text-white border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]",
    },
    {
      id: "Nerf",
      label: t.patches.typeNerf,
      icon: TrendingDown,
      activeClass: "bg-rose-600 text-white border-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]",
    },
    {
      id: "Rework",
      label: t.patches.typeRework,
      icon: RefreshCw,
      activeClass: "bg-purple-600 text-white border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]",
    },
    {
      id: "Adjustment",
      label: t.patches.typeAdjustment,
      icon: SlidersHorizontal,
      activeClass: "bg-amber-600 text-white border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]",
    },
  ];

  return (
    <div className="clip-card bg-card border border-border p-4 mb-6 shadow-md">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Left: Search input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-fg pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.patches.searchPlaceholder}
            className="w-full bg-card-alt border border-border/80 pl-10 pr-4 py-2 text-xs text-white placeholder-muted-fg focus:outline-none focus:border-primary transition-colors clip-badge"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-fg hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Middle: Agent Dropdown */}
        <div className="relative min-w-[180px]">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-fg pointer-events-none" />
          <select
            value={filters.agent}
            onChange={(e) => onAgentChange(e.target.value)}
            className="w-full bg-card-alt border border-border/80 pl-9 pr-8 py-2 text-xs text-white appearance-none cursor-pointer focus:outline-none focus:border-primary transition-colors clip-badge"
          >
            <option value="all">{t.patches.allAgents}</option>
            {availableAgents.map((ag) => (
              <option key={ag} value={ag}>
                {ag}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-fg text-[10px]">
            ▼
          </div>
        </div>

        {/* Right: Change Type filter pills & Reset */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {changeTypeOptions.map((opt) => {
            const isActive = filters.changeType === opt.id;
            const IconComponent = opt.icon;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTypeChange(opt.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold clip-badge border transition-all ${
                  isActive
                    ? opt.activeClass
                    : "bg-card-alt border-border text-fg-dim hover:border-primary/50 hover:text-white"
                }`}
              >
                {IconComponent && <IconComponent className="w-3 h-3" />}
                <span>{opt.label}</span>
              </button>
            );
          })}

          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              title={t.patches.clearFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold clip-badge bg-card-alt border border-border text-rose-400 hover:bg-rose-950/40 hover:border-rose-700 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">{t.patches.clearFilters}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
