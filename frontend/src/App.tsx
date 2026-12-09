import { useEffect, useState } from 'react';
import { useAuthStore } from './store/authStore';
import { useDemoRoleStore } from './store/demoRoleStore';
import { LoginPage } from './features/auth/LoginPage';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './features/dashboard/DashboardPage';
import {
  CommitteeDashboardPage,
  MaintenanceStaffDashboardPage,
  SocietyManagerDashboardPage,
} from './features/dashboard/RoleDashboards';
import { ResidentDashboardPage } from './features/resident-portal/ResidentDashboardPage';
import { ResidentVisitorsPage } from './features/resident-portal/ResidentVisitorsPage';
import {
  ResidentComplaintsPage,
  ResidentMaintenancePage,
  ResidentBookingsPage,
  ResidentSocietyPage,
} from './features/resident-portal/ResidentPortalPages';
import { FlatsPage } from './features/society/FlatsPage';
import { SocietySettingsPage } from './features/society/SocietySettingsPage';
import { ResidentsPage } from './features/residents/ResidentsPage';
import { BuildingsPage } from './features/buildings/BuildingsPage';
import { VisitorsPage } from './features/visitors/VisitorsPage';
import { SecurityDeskPage } from './features/security/SecurityDeskPage';
import { SecurityDashboardPage } from './features/security/SecurityDashboardPage';
import { ComplaintsPage } from './features/complaints/ComplaintsPage';
import { MaintenancePage } from './features/maintenance/MaintenancePage';
import { AmenitiesPage } from './features/amenities/AmenitiesPage';
import { NoticesPage } from './features/notices/NoticesPage';
import { DocumentsPage } from './features/documents/DocumentsPage';
import { StaffPage } from './features/staff/StaffPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { DomesticHelpPage } from './features/domestic/DomesticHelpPage';
import { VehiclesPage } from './features/vehicles/VehiclesPage';
import { CommunityPage } from './features/community/CommunityPage';
import { ToastProvider } from './components/ui/Toast';
import { Building2, Loader2 } from 'lucide-react';

export default function App() {
  const { user, isAuthenticated, isLoading, fetchCurrentUser } = useAuthStore();
  const { getEffectiveRole } = useDemoRoleStore();
  const [currentNav, setCurrentNav] = useState('dashboard');

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-accent-500 flex items-center justify-center shadow-lg">
          <Building2 className="w-7 h-7 text-white" />
        </div>
        <Loader2 className="w-6 h-6 text-accent-400 animate-spin" />
        <p className="text-xs font-semibold text-white/40 tracking-widest uppercase">
          Verifying session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <ToastProvider>
        <LoginPage />
      </ToastProvider>
    );
  }

  const effectiveRole = getEffectiveRole(user.role);

  const renderDashboardByRole = () => {
    switch (effectiveRole) {
      case 'RESIDENT':
        return <ResidentDashboardPage onNavigate={setCurrentNav} />;
      case 'SECURITY':
        return <SecurityDashboardPage onNavigate={setCurrentNav} />;
      case 'COMMITTEE_MEMBER':
        return <CommitteeDashboardPage onNavigate={setCurrentNav} />;
      case 'MAINTENANCE_STAFF':
        return <MaintenanceStaffDashboardPage />;
      case 'SOCIETY_MANAGER':
        return <SocietyManagerDashboardPage onNavigate={setCurrentNav} />;
      default:
        return <DashboardPage onNavigate={setCurrentNav} />;
    }
  };

  const renderPage = () => {
    switch (currentNav) {
      case 'dashboard':     return renderDashboardByRole();
      case 'my-visitors':   return <ResidentVisitorsPage />;
      case 'my-complaints': return <ResidentComplaintsPage />;
      case 'my-bills':      return <ResidentMaintenancePage />;
      case 'my-bookings':   return <ResidentBookingsPage />;
      case 'my-society':    return <ResidentSocietyPage initialTab="NOTICES" />;
      case 'my-profile':    return <ResidentSocietyPage initialTab="PROFILE" />;
      case 'domestic-help': return <DomesticHelpPage />;
      case 'vehicles':      return <VehiclesPage />;
      case 'community':     return <CommunityPage />;
      case 'society':       return <SocietySettingsPage />;
      case 'buildings':     return <BuildingsPage />;
      case 'flats':         return <FlatsPage />;
      case 'residents':     return <ResidentsPage />;
      case 'visitors':      return <VisitorsPage />;
      case 'security':      return <SecurityDeskPage />;
      case 'complaints':    return <ComplaintsPage />;
      case 'maintenance':   return <MaintenancePage />;
      case 'amenities':     return <AmenitiesPage />;
      case 'notices':       return <NoticesPage />;
      case 'documents':     return <DocumentsPage />;
      case 'staff':         return <StaffPage />;
      case 'reports':       return <ReportsPage />;
      case 'settings':      return <SocietySettingsPage />;
      default:              return renderDashboardByRole();
    }
  };

  return (
    <ToastProvider>
      <AppLayout activeNav={currentNav} onNavigate={setCurrentNav}>
        {renderPage()}
      </AppLayout>
    </ToastProvider>
  );
}
