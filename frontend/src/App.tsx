import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DiscoverPage } from '@/pages/DiscoverPage';
import { BusinessSimulatorPage } from '@/pages/BusinessSimulatorPage';
import { RoadmapPage } from '@/pages/RoadmapPage';
import { BrandStudioPage } from '@/pages/BrandStudioPage';
import { MarketingStudioPage } from '@/pages/MarketingStudioPage';
import { MentorPage } from '@/pages/MentorPage';
import { GrowthPage } from '@/pages/GrowthPage';
import { SchemesPage } from '@/pages/SchemesPage';
import { SettingsPage } from '@/pages/SettingsPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
          </Route>

          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/business-simulator" element={<BusinessSimulatorPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/brand-studio" element={<BrandStudioPage />} />
            <Route path="/marketing-studio" element={<MarketingStudioPage />} />
            <Route path="/mentor" element={<MentorPage />} />
            <Route path="/growth" element={<GrowthPage />} />
            <Route path="/schemes" element={<SchemesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
