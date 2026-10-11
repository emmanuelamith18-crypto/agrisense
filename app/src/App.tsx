import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import { Signup, Login, Forgot } from './pages/Auth';
import Onboarding from './pages/Onboarding';
import { Terms, Privacy, Support } from './pages/Legal';
import { AppShell } from './components/Layout';
import Overview from './pages/app/Overview';
import { FarmPage, PlannerPage } from './pages/app/Farm';
import SoilPage from './pages/app/Soil';
import AdvisorPage from './pages/app/Advisor';
import CropsPage from './pages/app/Crops';
import FinancePage from './pages/app/Finance';
import MarketPage, { MarketPreview } from './pages/app/Market';
import ReportsPage, { SettingsPage } from './pages/app/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/market-preview" element={<MarketPreview />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/support" element={<Support />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Overview />} />
          <Route path="farm" element={<FarmPage />} />
          <Route path="planner" element={<PlannerPage />} />
          <Route path="soil" element={<SoilPage />} />
          <Route path="advisor" element={<AdvisorPage />} />
          <Route path="crops" element={<CropsPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="market" element={<MarketPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
