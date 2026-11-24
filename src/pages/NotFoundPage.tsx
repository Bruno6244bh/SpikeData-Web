import { Link } from "react-router-dom";

interface NotFoundPageProps {
  title?: string;
  description?: string;
}

export default function NotFoundPage({
  title = "Página não encontrada",
  description = "O conteúdo solicitado não existe ou ainda está em desenvolvimento.",
}: NotFoundPageProps) {
  return (
    <div className="rounded-lg border border-border-red bg-card p-10 text-center my-8">
      <p className="font-display text-xs uppercase tracking-[0.2em] text-primary mb-2">404</p>
      <h1 className="font-display text-2xl font-bold text-white mb-3">{title}</h1>
      <p className="text-sm text-muted-fg max-w-md mx-auto mb-6">{description}</p>
      <Link
        to="/"
        className="inline-block px-5 py-2.5 rounded bg-primary text-white text-xs font-display uppercase tracking-wider no-underline hover:opacity-90 transition-opacity"
      >
        Voltar ao Início
      </Link>
    </div>
  );
}
