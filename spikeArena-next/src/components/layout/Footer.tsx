import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border-red bg-[#0c0d11] pb-safe">
      <div className="max-w-[1480px] mx-auto px-3 sm:px-6 py-3.5 sm:py-4 flex items-center justify-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <img
            src="/logo.png"
            alt="SpikeArena"
            width={22}
            height={22}
            className="w-5 h-5 object-contain opacity-90 hidden sm:block"
          />
          <span className="font-mono text-[11px] sm:text-xs text-muted-fg tracking-[0.08em] sm:tracking-[0.1em] uppercase">
            {t.footer.copy}
          </span>
        </div>
      </div>
    </footer>
  );
}
