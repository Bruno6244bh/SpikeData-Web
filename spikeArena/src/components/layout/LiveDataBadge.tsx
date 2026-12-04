import { useState, useRef, useEffect } from "react";
import LiveDot from "@/components/ui/LiveDot";
import { useDataSource } from "@/context/DataSourceContext";
import { useLanguage } from "@/context/LanguageContext";
import { useApiStatus } from "@/api/hooks/useApiStatus";
import { AlertTriangle, CheckCircle2, Database, ShieldAlert, Server, WifiOff } from "lucide-react";

export default function LiveDataBadge() {
  const { data: isLive, isLoading: isStatusLoading } = useApiStatus();
  const { language, t } = useLanguage();
  const { sources, hasMockData, liveCount, mockCount, offlineCount, pendingCount } = useDataSource();
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [isOpen]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 250);
  };

  const allSources = Object.values(sources);
  const mockSources = allSources.filter((s) => s.status === "mock");
  const liveSources = allSources.filter((s) => s.status === "live");
  const offlineSources = allSources.filter((s) => s.status === "offline");

  const isSyncing = isStatusLoading && liveCount === 0 && mockCount === 0 && offlineCount === 0;
  const effectiveOffline = !isSyncing && (!isLive || (offlineCount > 0 && liveCount === 0));

  const statusLabel = isSyncing
    ? t.nav.statusSyncShort
    : effectiveOffline
    ? t.nav.statusOfflineShort
    : hasMockData
    ? t.nav.statusPartialShort
    : t.nav.statusLiveShort;

  const badgeToneClasses = isSyncing
    ? "bg-white/5 border-white/20 text-fg-dim hover:border-white/40"
    : effectiveOffline
    ? "bg-primary-dim border-border-red text-white hover:border-primary"
    : hasMockData
    ? "bg-amber-950/40 border-amber-400 text-amber-200 hover:border-amber-300"
    : "bg-primary-dim border-primary text-white hover:border-red-400";

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger Badge Button with visible status text */}
      <button
        type="button"
        className={`h-9 px-2.5 flex items-center gap-1.5 flex-shrink-0 cursor-pointer transition-colors duration-200 border font-mono text-xs font-bold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${badgeToneClasses}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={`${t.dataSources.title}: ${statusLabel}`}
        title={`${t.dataSources.title}: ${statusLabel}`}
      >
        {isSyncing ? (
          <span className="w-2 h-2 rounded-full bg-amber-300" />
        ) : effectiveOffline ? (
          <WifiOff className="w-3.5 h-3.5 text-primary" />
        ) : (
          <LiveDot size={7} />
        )}
        <span className="hidden xl:inline">{statusLabel}</span>
      </button>

      {/* Popover Dropdown Card */}
      {isOpen && (
        <div
          className="clip-card absolute right-0 top-full mt-2 w-[440px] max-w-[92vw] z-50 bg-card border border-border-red shadow-[0_16px_48px_rgba(0,0,0,0.85)] p-4 flex flex-col gap-3.5 fade-in"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" />
              <h4 className="font-display text-[13px] font-extrabold tracking-[0.1em] text-white uppercase">
                {t.dataSources.title}
              </h4>
            </div>

            {/* Counts Badge */}
            <div className="flex items-center gap-1.5 font-mono text-xs flex-wrap">
              <span className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 px-2 py-0.5 font-bold">
                {liveCount} {t.dataSources.realDbCount}
              </span>
              <span className={`px-2 py-0.5 font-bold border ${
                mockCount > 0
                  ? "bg-amber-950/80 border-amber-500/60 text-amber-300"
                  : "bg-white/5 border-white/10 text-muted-fg"
              }`}>
                {mockCount} {t.dataSources.mockCount}
              </span>
              {pendingCount > 0 && (
                <span className="bg-white/5 border border-white/10 text-muted-fg px-2 py-0.5 font-bold">
                  {pendingCount} idle
                </span>
              )}
            </div>
          </div>

          {offlineSources.length > 0 && (
            <div className="bg-primary-dim border border-border-red p-2.5 flex items-start gap-2 text-xs font-mono text-fg">
              <WifiOff className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span>
                {offlineSources.length} {language === "pt" ? "fontes offline no momento." : "sources currently offline."}
              </span>
            </div>
          )}

          {/* Critical Warning if any mock data is present */}
          {hasMockData && (
            <div className="bg-amber-950/40 border border-amber-500/70 p-2.5 flex items-start gap-2.5 text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-display text-xs font-bold text-amber-300 uppercase tracking-wide">
                  {language === "pt" ? "Aviso de Dados Simulados" : "Simulated Data Notice"}
                </span>
                <p className="font-mono text-xs leading-tight text-amber-200">
                  {t.dataSources.mockWarning}
                </p>
              </div>
            </div>
          )}

          {/* Section 1: DADOS MOCK / FICTÍCIOS (Shown first if any exist) */}
          {mockSources.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-amber-400 tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.dataSources.mockSectionTitle} ({mockSources.length})</span>
              </div>

              <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                {mockSources.map((item) => (
                  <div
                    key={item.id}
                    className="bg-amber-950/20 border border-amber-500/40 p-2 flex flex-col gap-1 hover:border-amber-500/70 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span className="font-display text-xs font-bold text-white tracking-wide">
                          {item.name[language] || item.name.en}
                        </span>
                      </div>
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/50 font-mono text-xs px-1.5 py-0.5 font-extrabold uppercase">
                        {t.dataSources.mockBadge}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono text-muted-fg">
                      <span>{item.module[language] || item.module.en}</span>
                      {item.endpoint && (
                        <span className="text-amber-300 font-mono">{item.endpoint}</span>
                      )}
                    </div>

                    {item.details && (
                      <p className="text-xs font-mono text-amber-200 leading-snug">
                        {item.details[language] || item.details.en}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 2: DADOS REAIS DA DATABASE (Supabase DB) */}
          {liveSources.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-emerald-400 tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.dataSources.realSectionTitle} ({liveSources.length})</span>
              </div>

              <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                {liveSources.map((item) => (
                  <div
                    key={item.id}
                    className="bg-emerald-950/20 border border-emerald-500/30 p-2 flex flex-col gap-1 hover:border-emerald-500/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="font-display text-xs font-bold text-white tracking-wide">
                          {item.name[language] || item.name.en}
                        </span>
                      </div>
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-xs px-1.5 py-0.5 font-bold uppercase">
                        SUPABASE DB
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono text-muted-fg">
                      <span>{item.module[language] || item.module.en}</span>
                      {item.endpoint && (
                        <code className="text-emerald-300 bg-black/40 px-1 py-0.5 border border-emerald-500/20">
                          {item.endpoint}
                        </code>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Status Bar */}
          <div className="border-t border-border/80 pt-2 flex items-center justify-between font-mono text-xs text-muted-fg">
            <div className="flex items-center gap-1.5">
              <Server className="w-3 h-3 text-primary" />
              <span>{t.dataSources.databaseType}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-400" : "bg-red-500"}`} />
              <span className={isLive ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                {isLive ? t.dataSources.connected : t.dataSources.offline}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
