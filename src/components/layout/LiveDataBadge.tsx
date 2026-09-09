import { useState, useRef } from "react";
import LiveDot from "@/components/ui/LiveDot";
import { useDataSource } from "@/context/DataSourceContext";
import { useLanguage } from "@/context/LanguageContext";
import { useApiStatus } from "@/api/hooks/useApiStatus";
import { AlertTriangle, CheckCircle2, Database, ShieldAlert, Sparkles, Server } from "lucide-react";

export default function LiveDataBadge() {
  const { data: isLive } = useApiStatus();
  const { language, t } = useLanguage();
  const { sources, hasMockData, liveCount, mockCount } = useDataSource();
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger Badge Button */}
      {isLive ? (
        <button
          type="button"
          className={`flex items-center gap-2 px-3 py-1.5 flex-shrink-0 cursor-pointer transition-all duration-200 border ${
            hasMockData
              ? "bg-amber-950/40 border-amber-500/60 hover:border-amber-400 text-amber-300"
              : "bg-primary-dim border-border-red hover:border-primary text-primary"
          }`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
        >
          <LiveDot size={6} />
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase font-bold">
            {hasMockData ? t.dataSources.partialLive : t.nav.liveData}
          </span>
          {hasMockData && (
            <span className="flex items-center gap-0.5 bg-amber-500/20 text-amber-400 px-1.5 py-0.2 rounded-none text-[9px] font-mono border border-amber-500/40">
              <AlertTriangle className="w-2.5 h-2.5" />
              {mockCount} mock
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          className="flex items-center gap-1.5 bg-white/5 border border-white/20 px-3 py-1.5 flex-shrink-0 cursor-pointer text-gray-400 hover:text-gray-200 hover:border-white/40"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase font-bold">{t.nav.testMode}</span>
          <span className="text-[9px] bg-red-500/20 text-red-300 px-1 border border-red-500/40">
            OFFLINE
          </span>
        </button>
      )}

      {/* Popover Dropdown Card on Hover */}
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-[440px] max-w-[92vw] z-50 bg-[#0c1218]/98 border border-border-red/80 backdrop-blur-2xl shadow-[0_15px_50px_rgba(0,0,0,0.85)] p-4 flex flex-col gap-3.5 fade-in animate-in slide-in-from-top-1"
          style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/80 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" />
              <h4 className="font-display text-[13px] font-extrabold tracking-[0.1em] text-white uppercase">
                {t.dataSources.title}
              </h4>
            </div>

            {/* Counts Badge */}
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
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
            </div>
          </div>

          {/* Critical Warning if any mock data is present */}
          {hasMockData && (
            <div className="bg-amber-950/40 border border-amber-500/70 p-2.5 flex items-start gap-2.5 text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-display text-[11px] font-bold text-amber-300 uppercase tracking-wide">
                  {language === "pt" ? "Aviso de Dados Simulados" : "Simulated Data Notice"}
                </span>
                <p className="font-mono text-[10.5px] leading-tight text-amber-200/90">
                  {t.dataSources.mockWarning}
                </p>
              </div>
            </div>
          )}

          {/* Section 1: DADOS MOCK / FICTÍCIOS (Shown first if any exist) */}
          {mockSources.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                <AlertTriangle className="w-3 h-3 text-amber-400" />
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
                        <span className="font-display text-[11px] font-bold text-white tracking-wide">
                          {item.name[language] || item.name.en}
                        </span>
                      </div>
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-500/50 font-mono text-[9px] px-1.5 py-0.2 font-extrabold uppercase">
                        {t.dataSources.mockBadge}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px] font-mono text-muted-fg">
                      <span>{item.module[language] || item.module.en}</span>
                      {item.endpoint && (
                        <span className="text-amber-400/80 font-mono">{item.endpoint}</span>
                      )}
                    </div>

                    {item.details && (
                      <p className="text-[9.5px] font-mono text-amber-200/70 leading-snug">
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
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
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
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="font-display text-[11px] font-bold text-white tracking-wide">
                          {item.name[language] || item.name.en}
                        </span>
                      </div>
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-[9px] px-1.5 py-0.2 font-bold uppercase">
                        SUPABASE DB
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px] font-mono text-muted-fg">
                      <span>{item.module[language] || item.module.en}</span>
                      {item.endpoint && (
                        <code className="text-emerald-400/90 bg-black/40 px-1 py-0.5 border border-emerald-500/20">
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
          <div className="border-t border-border/80 pt-2 flex items-center justify-between font-mono text-[10px] text-muted-fg">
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
