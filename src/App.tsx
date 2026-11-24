import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "@/context/LanguageContext";
import { DataSourceProvider } from "@/context/DataSourceContext";
import Navbar from "@/components/layout/Navbar";
import HeroBar from "@/components/layout/HeroBar";
import Footer from "@/components/layout/Footer";
import PageContainer from "@/components/layout/PageContainer";
import ScheduleStrip from "@/components/shared/ScheduleStrip";
import ErrorBoundary from "@/components/shared/ErrorBoundary";
import OverviewPage from "@/pages/OverviewPage";

const AgentsPage = lazy(() => import("@/pages/AgentsPage"));
const CompsPage = lazy(() => import("@/pages/CompsPage"));
const MapsPage = lazy(() => import("@/pages/MapsPage"));
const PatchesPage = lazy(() => import("@/pages/PatchesPage"));
const ArenaPage = lazy(() => import("@/pages/ArenaPage"));
const ValoGridPage = lazy(() => import("@/pages/arena/ValoGridPage"));
const GuessPlayerPage = lazy(() => import("@/pages/arena/GuessPlayerPage"));
const GuessOrgPage = lazy(() => import("@/pages/arena/GuessOrgPage"));
const PickemPage = lazy(() => import("@/pages/arena/PickemPage"));
const FantasyPage = lazy(() => import("@/pages/arena/FantasyPage"));
const PlayerDetailPage = lazy(() => import("@/pages/PlayerDetailPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20 text-sm text-muted-fg font-display tracking-wider uppercase">
      Carregando...
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <DataSourceProvider>
        <div className="grid-bg min-h-screen bg-background">
          <Navbar />
          <ErrorBoundary>
            <HeroBar />
          </ErrorBoundary>
          <ErrorBoundary>
            <ScheduleStrip />
          </ErrorBoundary>

          <PageContainer>
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<OverviewPage />} />
                  <Route path="/agents" element={<AgentsPage />} />
                  <Route path="/comps" element={<CompsPage />} />
                  <Route path="/maps" element={<MapsPage />} />
                  <Route path="/patches" element={<PatchesPage />} />
                  <Route path="/arena" element={<ArenaPage />} />
                  <Route path="/arena/valogrid" element={<ValoGridPage />} />
                  <Route path="/arena/guess-player" element={<GuessPlayerPage />} />
                  <Route path="/arena/guess-org" element={<GuessOrgPage />} />
                  <Route path="/arena/pickem" element={<PickemPage />} />
                  <Route path="/arena/fantasy" element={<FantasyPage />} />
                  <Route path="/arena/*" element={<Navigate to="/arena" replace />} />
                  <Route path="/players" element={<Navigate to="/" replace />} />
                  <Route path="/players/:id" element={<PlayerDetailPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </PageContainer>

          <Footer />
        </div>
      </DataSourceProvider>
    </LanguageProvider>
  );
}
