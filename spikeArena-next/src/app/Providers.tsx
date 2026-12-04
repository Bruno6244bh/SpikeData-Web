"use client";

import { useState, Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { DataSourceProvider } from "@/context/DataSourceContext";
import { AuthProvider } from "@/context/AuthContext";
import AuthModal from "@/components/auth/AuthModal";
import AdSlot from "@/components/ads/AdSlot";
import AdInterstitialModal from "@/components/ads/AdInterstitialModal";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageContainer from "@/components/layout/PageContainer";
import ScheduleStrip from "@/components/shared/ScheduleStrip";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import SpikeLoader from "@/components/ui/SpikeLoader";
import type { Language } from "@/i18n/translations";

const MINIGAME_PATHS = new Set([
  "/fantasy",
  "/pickem",
  "/valogrid",
  "/guess-player",
  "/guess-org",
  "/guess-career",
]);

function PageLoader() {
  const { t } = useLanguage();
  return <SpikeLoader size="md" label={t.common.loading} className="py-20" />;
}

function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const isFocusMode = MINIGAME_PATHS.has(pathname);

  return (
    <div className="min-h-screen bg-background text-fg flex flex-col">
      <Navbar />
      {!isFocusMode && (
        <ErrorBoundary>
          <ScheduleStrip />
        </ErrorBoundary>
      )}

      <div className="flex-1 flex flex-col relative">
        <AdSlot placement="desktop-rail-left" />
        <AdSlot placement="desktop-rail-right" />
        <PageContainer className="w-full flex-1 flex flex-col">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>{children}</Suspense>
          </ErrorBoundary>
        </PageContainer>
        {isFocusMode && <AdSlot placement="mobile-page-bottom" />}
      </div>

      <Footer />
      <AdInterstitialModal />
    </div>
  );
}

export default function Providers({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode;
  initialLanguage?: Language;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider initialLanguage={initialLanguage}>
        <DataSourceProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <AppShell>{children}</AppShell>
              <AuthModal />
            </Suspense>
          </AuthProvider>
        </DataSourceProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
