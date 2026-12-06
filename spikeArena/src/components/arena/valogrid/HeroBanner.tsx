import React from "react";
import { ArrowLeft, Crosshair, Flag, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

interface HeroBannerProps {
  solvedCount: number;
  ammoRemaining: number;
  maxAmmo: number;
  gameOver: boolean;
  confirmFinish?: boolean;
  showBackButton?: boolean;
  compact?: boolean;
  footnote?: string;
  onFinishGame: () => void;
  onCancelConfirm?: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  solvedCount,
  ammoRemaining,
  maxAmmo,
  gameOver,
  confirmFinish = false,
  showBackButton = true,
  compact = false,
  footnote,
  onFinishGame,
  onCancelConfirm,
}) => {
  const { t } = useLanguage();
  const s = t.arena.subpages;

  return (
    <Card
      variant="accent"
      className={compact ? "border-0! bg-transparent!" : "hero-crimson-glow"}
      style={compact ? { clipPath: "none" } : undefined}
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 ${
          compact ? "flex-wrap px-0! py-1 sm:flex-nowrap" : "flex-wrap py-4 sm:px-6"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          {showBackButton && (
            <Link
              to="/"
              className="clip-badge flex h-9 w-9 items-center justify-center border border-border bg-card-alt text-muted-fg hover:text-white hover:border-primary transition-colors no-underline"
              title={s.backToArena}
              aria-label={s.backToArena}
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
          <div
            className={`clip-badge flex shrink-0 items-center justify-center border border-border-red bg-primary-dim ${
              compact ? "h-8 w-8" : "h-10 w-10"
            }`}
          >
            <Crosshair className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className={`font-display font-extrabold uppercase leading-none tracking-tight text-white ${compact ? "text-xl" : "text-2xl sm:text-3xl"}`}>
                VALO<span className="text-primary">GRID</span>
              </h1>
              <Badge variant="primary" size="sm">
                SPIKEARENA
              </Badge>
            </div>
            <p className="mt-1 truncate font-body text-[13px] font-medium text-fg-dim">
              {compact && footnote ? footnote : s.vgSubtitle}
            </p>
          </div>
        </div>

        <div className={`flex shrink-0 items-center tabular-nums ${compact ? "gap-4" : "gap-6"}`}>
          <div className="text-right">
            <div className={`font-display font-extrabold leading-none text-white ${compact ? "text-xl" : "text-2xl sm:text-3xl"}`}>
              {solvedCount}
              <span className="text-muted-fg">/9</span>
            </div>
            <div className="mt-0.5 font-body text-[13px] font-medium uppercase tracking-[0.04em] text-muted-fg">
              {s.vgHits}
            </div>
          </div>

          <div className="text-right">
            <div
              className={`font-display font-extrabold leading-none ${compact ? "text-xl" : "text-2xl sm:text-3xl"} ${
                ammoRemaining <= 3 ? "text-primary" : "text-white"
              }`}
            >
              {ammoRemaining}
              <span className="text-muted-fg">/{maxAmmo}</span>
            </div>
            <div className="mt-0.5 font-body text-[13px] font-medium uppercase tracking-[0.04em] text-muted-fg">
              {s.vgTries}
            </div>
          </div>

          {!gameOver && (
            <div className="flex items-center gap-1.5">
              <Button
                variant="danger"
                size="sm"
                onClick={onFinishGame}
                title={s.vgFinishTitle}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{confirmFinish ? s.vgConfirmFinish : s.vgFinishBtn}</span>
              </Button>
              {confirmFinish && onCancelConfirm && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onCancelConfirm}
                  aria-label={s.vgCancel}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
