import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { DataSourceProvider } from "@/context/DataSourceContext";
import { LanguageProvider } from "@/context/LanguageContext";

export function createWrapper(route = "/") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[route]}>
          <LanguageProvider>
            <DataSourceProvider>{children}</DataSourceProvider>
          </LanguageProvider>
        </MemoryRouter>
      </QueryClientProvider>
    );
  };
}
