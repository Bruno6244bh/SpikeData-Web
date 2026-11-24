import { Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "@/context/LanguageContext";
import { DataSourceProvider } from "@/context/DataSourceContext";
import Navbar from "@/components/layout/Navbar";
import HeroBar from "@/components/layout/HeroBar";
import Footer from "@/components/layout/Footer";
import PageContainer from "@/components/layout/PageContainer";
import ScheduleStrip from "@/components/shared/ScheduleStrip";
import OverviewPage from "@/pages/OverviewPage";
import AgentsPage from "@/pages/AgentsPage";
import CompsPage from "@/pages/CompsPage";
import MapsPage from "@/pages/MapsPage";
import PatchesPage from "@/pages/PatchesPage";
import ArenaPage from "@/pages/ArenaPage";
import PlayerDetailPage from "@/pages/PlayerDetailPage";

export default function App() {
  return (
    <LanguageProvider>
      <DataSourceProvider>
        <div className="grid-bg min-h-screen bg-background">
        <Navbar />
        <HeroBar />
        <ScheduleStrip />

        <PageContainer>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/comps" element={<CompsPage />} />
            <Route path="/maps" element={<MapsPage />} />
            <Route path="/patches" element={<PatchesPage />} />
            <Route path="/arena" element={<ArenaPage />} />
            <Route path="/arena/*" element={<Navigate to="/arena" replace />} />
            <Route path="/players" element={<Navigate to="/" replace />} />
            <Route path="/players/:id" element={<PlayerDetailPage />} />
          </Routes>
        </PageContainer>

        <Footer />
        </div>
      </DataSourceProvider>
    </LanguageProvider>
  );
}
