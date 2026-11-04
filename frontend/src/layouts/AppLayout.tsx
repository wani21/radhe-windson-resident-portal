import { ReactNode } from 'react';
import {
  Building2, LayoutDashboard, Users, Settings, LogOut, UserCheck,
  ShieldCheck, Layers, Home, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface AppLayoutProps {
  children: ReactNode;
  activeNav?: string;
  onNavigate?: (navId: string) => void;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  roles: string[];
  demo?: boolean;
  disabled?: boolean;
}

export const AppLayout = ({ children, activeNav = 'dashboard', onNavigate }: AppLayoutProps) => {
  const { user, logout } = useAuthStore();

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SOCIETY_ADMIN':
        return { label: 'Society Admin', color: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'COMMITTEE_MEMBER':
        return { label: 'Committee Member', color: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'SECURITY':
        return { label: 'Gate Security', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      default:
        return { label: 'Resident', color: 'bg-slate-50 text-slate-700 border-slate-200' };
    }
  };

  const navGroups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'RESIDENT', 'SECURITY'] },
      ],
    },
    {
      label: 'Society',
      items: [
        { id: 'society', label: 'Society Profile', icon: Home, roles: ['SOCIETY_ADMIN'] },
        { id: 'buildings', label: 'Buildings', icon: Building2, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'RESIDENT'] },
        { id: 'flats', label: 'Flats', icon: Layers, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'RESIDENT'] },
        { id: 'residents', label: 'Residents', icon: Users, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER'] },
      ],
    },
    {
      label: 'Operations',
      items: [
        { id: 'visitors', label: 'Visitors', icon: ShieldCheck, roles: ['SOCIETY_ADMIN', 'SECURITY', 'COMMITTEE_MEMBER'], demo: true },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'settings', label: 'Settings', icon: Settings, roles: ['SOCIETY_ADMIN'] },
      ],
    },
  ];

  const allowedGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => (user ? item.roles.includes(user.role) : false)),
    }))
    .filter((group) => group.items.length > 0);

  const roleBadge = user ? getRoleBadge(user.role) : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-60 bg-white border-r border-slate-200 flex flex-col justify-between fixed md:sticky top-0 h-screen z-30">
        <div className="flex-1 overflow-y-auto">
          {/* Brand header */}
          <div className="h-14 px-5 border-b border-slate-200 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-slate-900 block leading-tight">Radhe Windson</span>
              <span className="text-[10px] text-slate-400 font-medium block">Society ERP</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3 py-4 space-y-4">
            {allowedGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{group.label}</p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onNavigate?.(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.demo && (
                          <span className="px-1 py-0.5 rounded text-[8px] font-bold bg-amber-50 text-amber-600 border border-amber-200">DEMO</span>
                        )}
                        {isActive && <ChevronRight className="w-3 h-3 text-blue-500" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User profile & logout */}
        <div className="p-3 border-t border-slate-200">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-200/60 mb-2">
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName}</p>
              {roleBadge && (
                <span className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded-full border mt-0.5 ${roleBadge.color}`}>
                  {roleBadge.label}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-0">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {navGroups.find((g) => g.items.some((i) => i.id === activeNav))?.label || 'Overview'}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-bold text-slate-800 capitalize">
              {navGroups.flatMap((g) => g.items).find((i) => i.id === activeNav)?.label || 'Dashboard'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Database Connected
            </span>
          </div>
        </header>
        <main className="p-6 md:p-8 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
