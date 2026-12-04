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

const AgentsPage = lazy(() => import("@/pages/AgentsPage"));
const ChatPage = lazy(() => import("@/pages/ChatPage"));
const CompsPage = lazy(() => import("@/pages/CompsPage"));
const MapsPage = lazy(() => import("@/pages/MapsPage"));
const PatchesPage = lazy(() => import("@/pages/PatchesPage"));
const ArenaPage = lazy(() => import("@/pages/ArenaPage"));
const ValoGridPage = lazy(() => import("@/pages/arena/ValoGridPage"));
const GuessPlayerPage = lazy(() => import("@/pages/arena/GuessPlayerPage"));
const GuessOrgPage = lazy(() => import("@/pages/arena/GuessOrgPage"));
const GuessCareerPage = lazy(() => import("@/pages/arena/GuessCareerPage"));
const PickemPage = lazy(() => import("@/pages/arena/PickemPage"));
const FantasyPage = lazy(() => import("@/pages/arena/FantasyPage"));
const PlayersPage = lazy(() => import("@/pages/PlayersPage"));
const PlayerDetailPage = lazy(() => import("@/pages/PlayerDetailPage"));
const TeamsPage = lazy(() => import("@/pages/TeamsPage"));
const TeamDetailPage = lazy(() => import("@/pages/TeamDetailPage"));
const MatchesPage = lazy(() => import("@/pages/MatchesPage"));
const MatchDetailPage = lazy(() => import("@/pages/MatchDetailPage"));
const TournamentsPage = lazy(() => import("@/pages/TournamentsPage"));
const TournamentDetailPage = lazy(() => import("@/pages/TournamentDetailPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function PageLoader() {
  const { t } = useLanguage();
  return <SpikeLoader size="md" label={t.common.loading} className="py-20" />;
}

function AppShell() {
  const { pathname } = useLocation();
  const isFocusMode =
    pathname === "/chat" ||
    pathname.startsWith("/arena/") ||
    /^\/players\/[^/]+/.test(pathname) ||
    /^\/teams\/[^/]+/.test(pathname) ||
    /^\/matches\/[^/]+/.test(pathname) ||
    /^\/tournaments\/[^/]+/.test(pathname);

  return (
    <div className="min-h-screen bg-background text-fg flex flex-col">
      <Navbar />
      {!isFocusMode && (
        <ErrorBoundary>
          <ScheduleStrip />
        </ErrorBoundary>
      )}

      <div className="flex-1">
        <PageContainer>
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/agents" element={<AgentsPage />} />
                {/* Em teste: sem link no menu, só pelo endereço. */}
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/comps" element={<CompsPage />} />
                <Route path="/maps" element={<MapsPage />} />
                <Route path="/patches" element={<PatchesPage />} />
                <Route path="/arena" element={<ArenaPage />} />
                <Route path="/arena/valogrid" element={<ValoGridPage />} />
                <Route path="/arena/guess-player" element={<GuessPlayerPage />} />
                <Route path="/arena/guess-org" element={<GuessOrgPage />} />
                <Route path="/arena/guess-career" element={<GuessCareerPage />} />
                <Route path="/arena/pickem" element={<PickemPage />} />
                <Route path="/arena/fantasy" element={<FantasyPage />} />
                <Route path="/arena/*" element={<Navigate to="/arena" replace />} />
                <Route path="/players" element={<PlayersPage />} />
                <Route path="/players/:id" element={<PlayerDetailPage />} />
                <Route path="/teams" element={<TeamsPage />} />
                <Route path="/teams/:id" element={<TeamDetailPage />} />
                <Route path="/matches" element={<MatchesPage />} />
                <Route path="/matches/:id" element={<MatchDetailPage />} />
                <Route path="/tournaments" element={<TournamentsPage />} />
                <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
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
