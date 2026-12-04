import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border-red bg-[#0c0d11]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <img
            src="/logo.png"
            alt="SpikeArena"
            width={22}
            height={22}
            className="w-5 h-5 object-contain opacity-90 hidden sm:block"
          />
          <span className="font-mono text-xs text-muted-fg tracking-[0.1em] uppercase">
            {t.footer.copy}
          </span>
        </div>
      </div>
    </footer>
  );
}
