import { Component, type ErrorInfo, type ReactNode } from "react";
import { LanguageContext } from "@/context/LanguageContext";
import { translations } from "@/i18n/translations";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  static contextType = LanguageContext;
  declare context: React.ContextType<typeof LanguageContext>;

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
      const dict = this.context?.t ?? translations.en;
      return (
        <Card variant="accent" padding="lg" className="text-center my-6">
          <h2 className="font-display text-lg font-bold text-white mb-2">
            {dict.common.sectionErrorTitle}
          </h2>
          <p className="text-sm text-muted-fg mb-4">
            {this.state.errorMessage ?? dict.common.sectionErrorDesc}
          </p>
          <Button
            variant="primary"
            onClick={() => this.setState({ hasError: false, errorMessage: null })}
          >
            {dict.common.retry}
          </Button>
        </Card>
      );
    }

    return this.props.children;
  }
}
