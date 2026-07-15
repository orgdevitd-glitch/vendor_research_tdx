import { Navigate, Route, Routes, BrowserRouter } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { GuestOnlyRoute, ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { DevSettingsPage } from '@/pages/DevSettingsPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { NewResearchPage } from '@/pages/NewResearchPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ResearchResultPage } from '@/pages/ResearchResultPage';
import { ResearchStatusPage } from '@/pages/ResearchStatusPage';
import { LegacyResearchRedirect } from '@/navigation/LegacyResearchRedirect';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="/research/new" element={<NewResearchPage />} />
            <Route path="/research/:publicToken/status" element={<ResearchStatusPage />} />
            <Route path="/research/:publicToken/result" element={<ResearchResultPage />} />
            {/* Legacy redirects */}
            <Route path="/research/:publicToken" element={<LegacyResearchRedirect kind="status" />} />
            <Route
              path="/research/result/:publicToken"
              element={<LegacyResearchRedirect kind="result" />}
            />
            <Route path="/dev" element={<DevSettingsPage />} />
          </Route>
        </Route>

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
