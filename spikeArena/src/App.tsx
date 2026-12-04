import { Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { DataSourceProvider } from "@/context/DataSourceContext";
import { AuthProvider } from "@/context/AuthContext";
import AuthModal from "@/components/auth/AuthModal";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageContainer from "@/components/layout/PageContainer";
import ScheduleStrip from "@/components/shared/ScheduleStrip";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import SpikeLoader from "@/components/ui/SpikeLoader";
import OverviewPage from "@/pages/OverviewPage";

const ValoGridPage = lazy(() => import("@/pages/arena/ValoGridPage"));
const GuessPlayerPage = lazy(() => import("@/pages/arena/GuessPlayerPage"));
const GuessOrgPage = lazy(() => import("@/pages/arena/GuessOrgPage"));
const GuessCareerPage = lazy(() => import("@/pages/arena/GuessCareerPage"));
const PickemPage = lazy(() => import("@/pages/arena/PickemPage"));
const FantasyPage = lazy(() => import("@/pages/arena/FantasyPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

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

function AppShell() {
  const { pathname } = useLocation();
  const isFocusMode = MINIGAME_PATHS.has(pathname);

  return (
    <div className="min-h-screen bg-background text-fg flex flex-col">
      <Navbar />
      {!isFocusMode && (
        <ErrorBoundary>
          <ScheduleStrip />
        </ErrorBoundary>
      )}

      <div className="flex-1 flex flex-col">
        <PageContainer className="w-full flex-1 flex flex-col">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/fantasy" element={<FantasyPage />} />
                <Route path="/pickem" element={<PickemPage />} />
                <Route path="/valogrid" element={<ValoGridPage />} />
                <Route path="/guess-player" element={<GuessPlayerPage />} />
                <Route path="/guess-org" element={<GuessOrgPage />} />
                <Route path="/guess-career" element={<GuessCareerPage />} />

                {/* Legacy /arena/* redirects */}
                <Route path="/arena" element={<Navigate to="/" replace />} />
                <Route path="/arena/fantasy" element={<Navigate to="/fantasy" replace />} />
                <Route path="/arena/pickem" element={<Navigate to="/pickem" replace />} />
                <Route path="/arena/valogrid" element={<Navigate to="/valogrid" replace />} />
                <Route path="/arena/guess-player" element={<Navigate to="/guess-player" replace />} />
                <Route path="/arena/guess-org" element={<Navigate to="/guess-org" replace />} />
                <Route path="/arena/guess-career" element={<Navigate to="/guess-career" replace />} />
                <Route path="/arena/*" element={<Navigate to="/" replace />} />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </PageContainer>
      </div>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <DataSourceProvider>
        <AuthProvider>
          <AppShell />
          <AuthModal />
        </AuthProvider>
      </DataSourceProvider>
    </LanguageProvider>
  );
}
