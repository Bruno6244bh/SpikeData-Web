import { useLanguage } from "@/context/LanguageContext";
import Button from "@/components/ui/Button";

interface SpikeErrorProps {
  size?: "sm" | "md" | "lg";
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SpikeErrorProps["size"]>, string> = {
  sm: "w-[72px] h-[72px]",
  md: "w-40 h-40",
  lg: "w-56 h-56",
};

export default function SpikeError({
  size = "lg",
  title,
  description,
  onRetry,
  className = "",
}: SpikeErrorProps) {
  const { language, t } = useLanguage();

  const resolvedTitle =
    title ||
    (language === "pt"
      ? "Dados indisponíveis no momento"
      : "Data currently unavailable");

  const resolvedDescription =
    description ||
    (language === "pt"
      ? "Não foi possível carregar os dados reais da API/banco de dados. Nenhuma informação simulada será exibida."
      : "Unable to load live data from the API/database. No simulated or mock data will be displayed.");

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`flex flex-col items-center justify-center text-center gap-4 py-16 px-4 ${className}`}
    >
      <img
        src="/spike-error.png"
        alt={resolvedTitle}
        className={`${SIZE_CLASSES[size]} object-contain select-none pointer-events-none opacity-95`}
      />
      <div className="flex flex-col items-center gap-1.5 max-w-md">
        <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.08em] text-primary">
          {resolvedTitle}
        </h2>
        <p className="font-mono text-xs text-muted-fg leading-relaxed">
          {resolvedDescription}
        </p>
      </div>
      {onRetry && (
        <Button variant="primary" size="sm" onClick={onRetry}>
          {t.common.retry}
        </Button>
      )}
    </div>
  );
}
