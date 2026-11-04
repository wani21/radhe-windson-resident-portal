import { useEffect, useState } from 'react';
import { useAuthStore } from './store/authStore';
import { LoginPage } from './features/auth/LoginPage';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { FlatsPage } from './features/society/FlatsPage';
import { SocietySettingsPage } from './features/society/SocietySettingsPage';
import { ResidentsPage } from './features/residents/ResidentsPage';
import { BuildingsPage } from './features/buildings/BuildingsPage';
import { VisitorsPage } from './features/visitors/VisitorsPage';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { user, isAuthenticated, isLoading, fetchCurrentUser } = useAuthStore();
  const [currentNav, setCurrentNav] = useState('dashboard');

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
          Verifying Society ERP Session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <LoginPage />;
  }

  return (
    <AppLayout activeNav={currentNav} onNavigate={setCurrentNav}>
      {currentNav === 'dashboard' && <DashboardPage onNavigate={setCurrentNav} />}
      {currentNav === 'society' && <SocietySettingsPage />}
      {currentNav === 'buildings' && <BuildingsPage />}
      {currentNav === 'flats' && <FlatsPage />}
      {currentNav === 'residents' && <ResidentsPage />}
      {currentNav === 'visitors' && <VisitorsPage />}
      {currentNav === 'settings' && <SocietySettingsPage />}
    </AppLayout>
  );
}
