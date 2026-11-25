import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border-red py-4 px-4 sm:px-6 w-full flex items-center justify-center text-center">
      <div className="font-mono text-xs text-muted-fg tracking-[0.08em]">
        {t.footer.copy}
      </div>
    </footer>
  );
}
