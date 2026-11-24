import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || "Unexpected rendering error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="rounded-lg border border-border-red bg-card p-6 text-center my-6">
          <h2 className="font-display text-lg font-bold text-white mb-2">
            Ocorreu um erro ao carregar esta seção
          </h2>
          <p className="text-sm text-muted-fg mb-4">
            {this.state.errorMessage ?? "Tente recarregar a página."}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: null })}
            className="px-4 py-2 rounded bg-primary text-white text-xs font-display uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            Tentar novamente
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
