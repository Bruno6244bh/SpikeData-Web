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
  onFinishGame,
  onCancelConfirm,
}) => {
  const { t } = useLanguage();
  const s = t.arena.subpages;

  return (
    <Card variant="accent" className="hero-crimson-glow">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 px-3 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          {showBackButton && (
            <Link
              to="/"
              className="clip-badge flex h-9 w-9 flex-shrink-0 items-center justify-center border border-border bg-card-alt text-muted-fg hover:text-white hover:border-primary transition-colors no-underline"
              title={s.backToArena}
              aria-label={s.backToArena}
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
          <div className="clip-badge flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center border border-border-red bg-primary-dim">
            <Crosshair className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl sm:text-3xl font-extrabold uppercase leading-none tracking-tight text-white">
                VALO<span className="text-primary">GRID</span>
              </h1>
              <Badge variant="primary" size="sm">
                SPIKEARENA
              </Badge>
            </div>
            <p className="mt-1 font-mono text-[11px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.14em] text-muted-fg truncate">
              {s.vgSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 sm:gap-6 tabular-nums">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="text-left sm:text-right">
              <div className="font-display text-xl sm:text-3xl font-extrabold leading-none text-white">
                {solvedCount}
                <span className="text-muted-fg">/9</span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.14em] text-muted-fg">
                {s.vgHits}
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div
                className={`font-display text-xl sm:text-3xl font-extrabold leading-none ${
                  ammoRemaining <= 3 ? "text-primary" : "text-white"
                }`}
              >
                {ammoRemaining}
                <span className="text-muted-fg">/{maxAmmo}</span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.14em] text-muted-fg">
                {s.vgTries}
              </div>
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
