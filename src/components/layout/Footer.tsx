import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border-red py-4 w-full flex items-center justify-center text-center">
      <div className="font-mono text-[10px] text-muted-fg tracking-[0.12em]">
        {t.footer.copy}
      </div>
    </footer>
  );
}
