import React from "react";
import { ArrowLeft, Crosshair, Flag } from "lucide-react";
import { Link } from "react-router-dom";

interface HeroBannerProps {
  solvedCount: number;
  ammoRemaining: number;
  maxAmmo: number;
  gameOver: boolean;
  onFinishGame: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  solvedCount,
  ammoRemaining,
  maxAmmo,
  gameOver,
  onFinishGame,
}) => {
  return (
    <header className="hero-crimson-glow border border-[#2a1215] bg-[#0b0d11] clip-card">
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3.5">
          <Link
            to="/arena"
            className="flex h-9 w-9 items-center justify-center border border-border bg-white/[0.03] text-muted-fg hover:text-white hover:border-primary/60 transition-colors no-underline"
            title="Voltar para Arena"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex h-10 w-10 items-center justify-center border border-[#ff4655]/60 bg-[#1a0d11]">
            <Crosshair className="h-5 w-5 text-[#ff4655]" />
          </div>
          <div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase leading-none tracking-tight text-white">
                VALO<span className="text-[#ff4655]">GRID</span>
              </h1>
              <span className="border border-[#591b22] bg-[#1b0d11] px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff4655]">
                BY SPIKEDATA
              </span>
            </div>
            <p className="mt-1 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8b949e]">
              COMPETITIVE INTEL • BINGO TÁTICO 3×3
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="font-display text-2xl font-extrabold leading-none text-white sm:text-3xl">
              {solvedCount}
              <span className="text-[#6b7280]">/9</span>
            </div>
            <div className="mt-0.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#6b7280]">
              ACERTOS
            </div>
          </div>

          <div className="text-right">
            <div
              className={`font-display text-2xl font-extrabold leading-none sm:text-3xl ${
                ammoRemaining <= 3 ? "text-[#ff4655]" : "text-white"
              }`}
            >
              {ammoRemaining}
              <span className="text-[#6b7280]">/{maxAmmo}</span>
            </div>
            <div className="mt-0.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#6b7280]">
              TENTATIVAS
            </div>
          </div>

          {!gameOver && (
            <button
              type="button"
              onClick={onFinishGame}
              className="flex items-center gap-1.5 border border-[#4a1e24] bg-[#1b0d11] px-3 py-2 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#ff4655] transition-colors hover:bg-[#ff4655] hover:text-white cursor-pointer"
              title="Encerrar partida atual para reiniciar ou ver as respostas"
            >
              <Flag className="h-3 w-3" />
              <span>ENCERRAR</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
