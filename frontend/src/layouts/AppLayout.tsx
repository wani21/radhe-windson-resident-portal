import { useState, ReactNode, useEffect, useCallback } from 'react';
import {
  Building2, LayoutDashboard, Users, Settings, LogOut, UserCheck,
  Layers, Home, ChevronRight, ShieldCheck, Bell, Search,
  IndianRupee, CalendarDays, Megaphone, FolderOpen, Users2,
  BarChart3, ChevronLeft, Menu, X, AlertTriangle, Zap,
  Car, Vote, UserCog, RotateCcw,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { EffectiveRole, ROLE_PERSONAS, useDemoRoleStore } from '../store/demoRoleStore';
import { clsx } from 'clsx';
import { GlobalSearchModal } from '../components/layout/GlobalSearchModal';
import { NotificationsModal } from '../components/layout/NotificationsModal';
import { notificationDemoService } from '../services/notificationDemoService';

interface AppLayoutProps {
  children: ReactNode;
  activeNav?: string;
  onNavigate?: (navId: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  roles: EffectiveRole[];
  demo?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SECURITY', 'MAINTENANCE_STAFF', 'SOCIETY_MANAGER'] },
      { id: 'dashboard', label: 'My Home', icon: Home, roles: ['RESIDENT'] },
    ],
  },
  {
    label: 'Resident Portal',
    items: [
      { id: 'my-visitors', label: 'My Visitors', icon: UserCheck, roles: ['RESIDENT'], demo: true },
      { id: 'my-complaints', label: 'My Complaints', icon: AlertTriangle, roles: ['RESIDENT'], demo: true },
      { id: 'my-bills', label: 'My Bills', icon: IndianRupee, roles: ['RESIDENT'], demo: true },
      { id: 'my-bookings', label: 'My Bookings', icon: CalendarDays, roles: ['RESIDENT'], demo: true },
      { id: 'domestic-help', label: 'Domestic Help', icon: Users, roles: ['RESIDENT'], demo: true },
      { id: 'community', label: 'Community & Polls', icon: Vote, roles: ['RESIDENT'], demo: true },
      { id: 'my-society', label: 'My Society & SOPs', icon: Megaphone, roles: ['RESIDENT'], demo: true },
      { id: 'my-profile', label: 'My Profile', icon: UserCog, roles: ['RESIDENT'], demo: true },
    ],
  },
  {
    label: 'Society',
    items: [
      { id: 'society', label: 'Society Profile', icon: Home, roles: ['SOCIETY_ADMIN'] },
      { id: 'buildings', label: 'Buildings & Wings', icon: Building2, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'] },
      { id: 'flats', label: 'Flat Directory', icon: Layers, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'] },
      { id: 'residents', label: 'Residents', icon: Users, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'] },
    ],
  },
  {
    label: 'Gate & Operations',
    items: [
      { id: 'security', label: 'Security Desk & Camera', icon: ShieldCheck, roles: ['SOCIETY_ADMIN', 'SECURITY', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
      { id: 'visitors', label: 'Visitor Logbook', icon: UserCheck, roles: ['SOCIETY_ADMIN', 'SECURITY', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
      { id: 'domestic-help', label: 'Domestic Staff Passes', icon: Users, roles: ['SOCIETY_ADMIN', 'SECURITY', 'SOCIETY_MANAGER'], demo: true },
      { id: 'vehicles', label: 'Vehicle Gate Control', icon: Car, roles: ['SOCIETY_ADMIN', 'SECURITY', 'SOCIETY_MANAGER'], demo: true },
      { id: 'complaints', label: 'Complaints & Work', icon: AlertTriangle, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'MAINTENANCE_STAFF', 'SOCIETY_MANAGER'], demo: true },
      { id: 'amenities', label: 'Amenities & Bookings', icon: CalendarDays, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
    ],
  },
  {
    label: 'Finance & Community',
    items: [
      { id: 'maintenance', label: 'Maintenance Billing', icon: IndianRupee, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
      { id: 'community', label: 'Community & Polls', icon: Vote, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SECURITY', 'SOCIETY_MANAGER'], demo: true },
      { id: 'notices', label: 'Notices', icon: Megaphone, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
      { id: 'documents', label: 'Documents', icon: FolderOpen, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
    ],
  },
  {
    label: 'Admin',
    items: [
      { id: 'staff', label: 'Staff Roster', icon: Users2, roles: ['SOCIETY_ADMIN', 'SOCIETY_MANAGER'], demo: true },
      { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER'], demo: true },
      { id: 'settings', label: 'Settings', icon: Settings, roles: ['SOCIETY_ADMIN'] },
    ],
  },
];

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

export const AppLayout = ({ children, activeNav = 'dashboard', onNavigate }: AppLayoutProps) => {
  const { user, logout } = useAuthStore();
  const { demoRoleOverride, setDemoRoleOverride, residentContext, getEffectiveRole } = useDemoRoleStore();
  const effectiveRole = getEffectiveRole(user?.role);
  const activePersona = ROLE_PERSONAS[effectiveRole];

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(() => {
    notificationDemoService
      .getUnreadCount(effectiveRole, residentContext.flatNumber)
      .then(setUnreadCount)
      .catch(() => {});
  }, [effectiveRole, residentContext.flatNumber]);

  useEffect(() => {
    refreshUnread();
    const h = () => refreshUnread();
    window.addEventListener('rw:notifications-updated', h);
    window.addEventListener('rw:role-changed', h);
    return () => {
      window.removeEventListener('rw:notifications-updated', h);
      window.removeEventListener('rw:role-changed', h);
    };
  }, [refreshUnread, notificationsOpen]);

  const allowedGroups = NAV_GROUPS
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => item.roles.includes(effectiveRole)),
    }))
    .filter((g) => g.items.length > 0);

  const getPageTitle = () => {
    for (const g of allowedGroups) {
      const item = g.items.find((i) => i.id === activeNav);
      if (item) return { group: g.label, title: item.label };
    }
    return { group: 'Overview', title: effectiveRole === 'RESIDENT' ? 'My Home' : 'Dashboard' };
  };

  const pageInfo = getPageTitle();

  const handleNav = (id: string) => {
    onNavigate?.(id);
    setMobileOpen(false);
  };

  const quickAction = (() => {
    if (effectiveRole === 'RESIDENT') return { label: 'Pre-Approve Visitor', target: 'my-visitors' };
    if (effectiveRole === 'SECURITY') return { label: 'Register Visitor + Camera', target: 'security' };
    if (effectiveRole === 'MAINTENANCE_STAFF') return { label: 'My Work Orders', target: 'dashboard' };
    if (effectiveRole === 'COMMITTEE_MEMBER') return { label: 'Committee Decisions', target: 'dashboard' };
    return { label: 'Register Visitor', target: 'security' };
  })();

  const SidebarContent = () => (
    <div className="flex flex-col h-full" style={{ background: '#1a1f36' }}>
      {/* Brand header */}
      <div
        className="flex items-center gap-3 px-4 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'rgba(255,255,255,0.07)' }}
      >
        <div className="w-8 h-8 rounded-lg bg-accent-500 flex items-center justify-center flex-shrink-0 shadow-lg">
          <Building2 className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1 animate-fade-in">
            <span className="font-bold text-white text-sm tracking-tight block leading-tight truncate">
              RADHE WINDSON
            </span>
            <span className="text-[10px] font-medium tracking-widest uppercase block" style={{ color: 'rgba(255,255,255,0.4)' }}>
              {effectiveRole === 'RESIDENT' ? 'Resident Portal' : 'Society ERP'}
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg transition-colors hidden md:flex items-center justify-center flex-shrink-0"
          style={{ color: 'rgba(255,255,255,0.4)' }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
        {allowedGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p
                className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest"
                style={{ color: 'rgba(255,255,255,0.3)' }}
              >
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={`${group.label}-${item.id}`}
                    onClick={() => handleNav(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={clsx(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 group',
                      isActive ? 'text-white' : 'hover:text-white'
                    )}
                    style={{
                      background: isActive ? 'rgba(6, 196, 141, 0.15)' : undefined,
                      color: isActive ? 'white' : 'rgba(255,255,255,0.6)',
                    }}
                    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'; }}
                    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = ''; }}
                  >
                    <Icon
                      className={clsx('w-4 h-4 flex-shrink-0', isActive ? 'text-accent-400' : '')}
                      style={{ color: isActive ? '#06c48d' : undefined }}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left truncate">{item.label}</span>
                        {item.demo && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            DEMO
                          </span>
                        )}
                        {isActive && (
                          <div className="w-1.5 h-1.5 rounded-full bg-accent-400 flex-shrink-0" />
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User profile */}
      <div className="p-3 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        {!collapsed ? (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl mb-2" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="w-8 h-8 rounded-lg bg-accent-600 flex items-center justify-center font-bold text-[11px] text-white flex-shrink-0">
              {getInitials(demoRoleOverride ? activePersona.displayName : (user?.fullName || 'U'))}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {demoRoleOverride ? activePersona.displayName : user?.fullName}
              </p>
              <span className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded mt-0.5 border ${activePersona.badgeColor}`}>
                {activePersona.shortLabel}{demoRoleOverride ? ' (Demo View)' : ''}
              </span>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-accent-600 flex items-center justify-center font-bold text-[11px] text-white mx-auto mb-2">
            {getInitials(demoRoleOverride ? activePersona.displayName : (user?.fullName || 'U'))}
          </div>
        )}
        <button
          onClick={() => {
            setDemoRoleOverride(null);
            logout();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.45)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'; (e.currentTarget as HTMLElement).style.color = '#fca5a5'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.45)'; }}
          title="Sign out"
        >
          <LogOut className="w-3.5 h-3.5" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — desktop */}
      <aside
        className={clsx(
          'hidden lg:flex flex-col flex-shrink-0 h-screen sticky top-0 z-30 transition-all duration-300',
          collapsed ? 'w-[64px]' : 'w-[232px]'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Sidebar — mobile */}
      <aside
        className={clsx(
          'fixed left-0 top-0 h-full z-50 w-[232px] lg:hidden flex flex-col transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center gap-3 sticky top-0 z-20 flex-shrink-0">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs flex-1 min-w-0">
            <span className="text-slate-400 font-medium hidden sm:block">{pageInfo.group}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:block flex-shrink-0" />
            <span className="font-bold text-slate-900 truncate">{pageInfo.title}</span>
          </div>

          {/* Demo Role Switcher */}
          <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200 px-2.5 py-1 rounded-xl">
            <span className="text-[10px] font-bold text-amber-800 uppercase hidden md:inline">
              Demo Role:
            </span>
            <select
              value={effectiveRole}
              onChange={(e) => {
                const chosen = e.target.value as EffectiveRole;
                setDemoRoleOverride(chosen === user?.role ? null : chosen);
                onNavigate?.('dashboard');
              }}
              className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
              title="Switch active UI persona in Demo Mode (does not bypass backend auth)"
            >
              {Object.values(ROLE_PERSONAS).map((p) => (
                <option key={p.role} value={p.role}>
                  {p.label}
                </option>
              ))}
            </select>
            {demoRoleOverride && (
              <button
                onClick={() => {
                  setDemoRoleOverride(null);
                  onNavigate?.('dashboard');
                }}
                className="text-amber-700 hover:text-amber-950 p-0.5"
                title={`Reset back to logged-in role (${user?.role})`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right side tools */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-500 hover:border-slate-300 hover:text-slate-700 bg-white transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search...</span>
              <kbd className="text-[10px] font-mono bg-slate-100 px-1 rounded">⌘K</kbd>
            </button>

            <button
              onClick={() => onNavigate?.(quickAction.target)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-accent-600 hover:bg-accent-700 transition-colors shadow-sm"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{quickAction.label}</span>
            </button>

            <button
              onClick={() => setNotificationsOpen(true)}
              className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Demo Persona Notice Strip */}
        {demoRoleOverride && (
          <div className="bg-amber-500/10 border-b border-amber-200 px-4 md:px-6 py-1.5 flex items-center justify-between text-[11px] text-amber-900">
            <span>
              <strong>DEMO ROLE SWITCHER ACTIVE:</strong> Viewing UI as <strong>{activePersona.label}</strong> ({activePersona.displayName}). Real backend session remains <strong>{user?.role}</strong>.
            </span>
            <button
              onClick={() => {
                setDemoRoleOverride(null);
                onNavigate?.('dashboard');
              }}
              className="font-bold underline hover:text-amber-950"
            >
              Return to {user?.role}
            </button>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5 md:p-7">
          {children}
        </main>

        {/* Global Modals */}
        <GlobalSearchModal
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={(target) => {
            onNavigate?.(target);
            setSearchOpen(false);
          }}
        />

        <NotificationsModal
          isOpen={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
          onNavigate={(target) => {
            onNavigate?.(target);
            setNotificationsOpen(false);
          }}
        />
      </div>
    </div>
  );
};
