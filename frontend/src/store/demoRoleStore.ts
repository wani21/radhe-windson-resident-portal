import { create } from 'zustand';
import { UserRole } from '../types/auth';

export type EffectiveRole =
  | UserRole
  | 'MAINTENANCE_STAFF'
  | 'SOCIETY_MANAGER';

export interface ActiveResidentContext {
  fullName: string;
  email: string;
  phone: string;
  buildingName: string;
  flatNumber: string;
  floor: number;
  residentCategory: 'OWNER' | 'TENANT' | 'FAMILY_MEMBER';
  parkingSlot: string;
  intercomExt: string;
}

export const DEFAULT_RESIDENT_CONTEXT: ActiveResidentContext = {
  fullName: 'Vikram Mehta',
  email: 'resident@radhewindson.local',
  phone: '+91 98250 77001',
  buildingName: 'Wing A',
  flatNumber: 'A-402',
  floor: 4,
  residentCategory: 'OWNER',
  parkingSlot: 'P-A402 (Covered Basement)',
  intercomExt: '1402',
};

export interface DemoPersonaInfo {
  role: EffectiveRole;
  label: string;
  shortLabel: string;
  displayName: string;
  subtitle: string;
  isDemoOnlyProfile: boolean;
  badgeColor: string;
}

export const ROLE_PERSONAS: Record<EffectiveRole, DemoPersonaInfo> = {
  SOCIETY_ADMIN: {
    role: 'SOCIETY_ADMIN',
    label: 'Society Administrator',
    shortLabel: 'Admin',
    displayName: 'Radhe Windson Administrator',
    subtitle: 'Full society operations & configuration',
    isDemoOnlyProfile: false,
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
  COMMITTEE_MEMBER: {
    role: 'COMMITTEE_MEMBER',
    label: 'Committee Member',
    shortLabel: 'Committee',
    displayName: 'Rajesh Patel (Treasurer)',
    subtitle: 'Governance, meetings & financial oversight',
    isDemoOnlyProfile: false,
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  },
  SECURITY: {
    role: 'SECURITY',
    label: 'Gate Security',
    shortLabel: 'Security',
    displayName: 'Rameshwar Singh (Gate 1)',
    subtitle: 'Gate access, camera capture & patrols',
    isDemoOnlyProfile: false,
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  },
  RESIDENT: {
    role: 'RESIDENT',
    label: 'Resident Portal',
    shortLabel: 'Resident',
    displayName: 'Vikram Mehta (A-402)',
    subtitle: 'My Home, Visitors, Bills & Community',
    isDemoOnlyProfile: false,
    badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  },
  MAINTENANCE_STAFF: {
    role: 'MAINTENANCE_STAFF',
    label: 'Maintenance Staff (Demo)',
    shortLabel: 'Maint. Staff',
    displayName: 'Bharat Kumar (Sr. Technician)',
    subtitle: 'Work orders, checklists & job completion',
    isDemoOnlyProfile: true,
    badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  },
  SOCIETY_MANAGER: {
    role: 'SOCIETY_MANAGER',
    label: 'Society Manager (Demo)',
    shortLabel: 'Manager',
    displayName: 'Sandeep Kulkarni (Estate Mgr)',
    subtitle: 'Daily ops, staff allocation & vendor SLAs',
    isDemoOnlyProfile: true,
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  },
};

const STORAGE_KEY = 'rw_demo_role_override';

function loadSavedRole(): EffectiveRole | null {
  try {
    const val = sessionStorage.getItem(STORAGE_KEY);
    if (val && val in ROLE_PERSONAS) {
      return val as EffectiveRole;
    }
  } catch {
    // ignore
  }
  return null;
}

interface DemoRoleState {
  demoRoleOverride: EffectiveRole | null;
  residentContext: ActiveResidentContext;
  setDemoRoleOverride: (role: EffectiveRole | null) => void;
  updateResidentContext: (partial: Partial<ActiveResidentContext>) => void;
  getEffectiveRole: (realRole?: UserRole) => EffectiveRole;
}

export const useDemoRoleStore = create<DemoRoleState>((set, get) => ({
  demoRoleOverride: loadSavedRole(),
  residentContext: DEFAULT_RESIDENT_CONTEXT,

  setDemoRoleOverride: (role) => {
    try {
      if (role) {
        sessionStorage.setItem(STORAGE_KEY, role);
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
    set({ demoRoleOverride: role });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('rw:role-changed'));
    }
  },

  updateResidentContext: (partial) =>
    set((state) => ({
      residentContext: { ...state.residentContext, ...partial },
    })),

  getEffectiveRole: (realRole) => {
    const override = get().demoRoleOverride;
    if (override) return override;
    return realRole || 'RESIDENT';
  },
}));
