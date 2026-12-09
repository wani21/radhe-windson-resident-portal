import { SocietyNotification, NotificationType } from '../types/notification';
import { EffectiveRole } from '../store/demoRoleStore';

const STORAGE_KEY = 'rw_notification_demo_data_v2';

const now = new Date();
const minsAgo = (m: number) => new Date(now.getTime() - m * 60000).toISOString();

const DEMO_NOTIFICATIONS: SocietyNotification[] = [
  {
    id: 'notif-1',
    type: 'VISITOR',
    title: 'Visitor Requesting Entry — Gate 1',
    message: 'Dr. Neha Verma (Routine Medical Visit) is waiting at Main Gate 1 for Wing A, Flat A-402. Photo captured.',
    read: false,
    navTarget: 'my-visitors',
    entityId: 'v-003',
    targetRoles: ['RESIDENT', 'SOCIETY_ADMIN', 'SECURITY'],
    targetFlat: 'A-402',
    timestamp: minsAgo(12),
  },
  {
    id: 'notif-2',
    type: 'DELIVERY',
    title: 'Delivery Arrived at Gate',
    message: 'Amazon Prime parcel delivery for Wing A, Flat A-402 awaiting resident drop-off preference.',
    read: false,
    navTarget: 'my-visitors',
    targetRoles: ['RESIDENT', 'SECURITY'],
    targetFlat: 'A-402',
    timestamp: minsAgo(25),
  },
  {
    id: 'notif-3',
    type: 'COMPLAINT',
    title: 'High Priority Complaint Logged',
    message: 'Lift malfunction reported in Wing C by Arvind Nair. Needs technician dispatch.',
    read: false,
    navTarget: 'complaints',
    targetRoles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'MAINTENANCE_STAFF', 'SOCIETY_MANAGER'],
    timestamp: minsAgo(45),
  },
  {
    id: 'notif-4',
    type: 'AMENITY',
    title: 'Facility Booking Pending Approval',
    message: 'Sports Court booking requested by Nikhil Mehta for 07:00 PM on Friday.',
    read: false,
    navTarget: 'amenities',
    targetRoles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER'],
    timestamp: minsAgo(120),
  },
  {
    id: 'notif-5',
    type: 'POLL',
    title: 'Community Poll Closing Soon',
    message: 'Weekend Clubhouse extension timings poll closes in 48 hours. Cast your vote!',
    read: false,
    navTarget: 'community',
    targetRoles: ['RESIDENT', 'COMMITTEE_MEMBER', 'SOCIETY_ADMIN'],
    timestamp: minsAgo(180),
  },
  {
    id: 'notif-6',
    type: 'MAINTENANCE',
    title: 'Maintenance Bill Reminder',
    message: 'Monthly maintenance invoice RW-2026-004 for Flat A-402 is due on the 10th.',
    read: true,
    navTarget: 'my-bills',
    targetRoles: ['RESIDENT', 'SOCIETY_ADMIN'],
    targetFlat: 'A-402',
    timestamp: minsAgo(360),
  },
  {
    id: 'notif-7',
    type: 'NOTICE',
    title: 'Annual General Meeting (AGM) 2026',
    message: 'AGM notice has been circulated to all society owners and committee members.',
    read: true,
    navTarget: 'notices',
    timestamp: minsAgo(1440),
  },
];

function load(): SocietyNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_NOTIFICATIONS));
  return [...DEMO_NOTIFICATIONS];
}

function save(data: SocietyNotification[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rw:notifications-updated'));
  }
}

export const notificationDemoService = {
  isDemoMode: true,

  async getAll(role?: EffectiveRole, flatNumber?: string): Promise<SocietyNotification[]> {
    const all = load();
    if (!role) return all;
    return all.filter((n) => {
      const roleMatch = !n.targetRoles || n.targetRoles.includes(role);
      const flatMatch = !n.targetFlat || role !== 'RESIDENT' || !flatNumber || n.targetFlat === flatNumber;
      return roleMatch && flatMatch;
    });
  },

  async pushNotification(input: {
    type: NotificationType;
    title: string;
    message: string;
    navTarget?: string;
    entityId?: string;
    targetRoles?: string[];
    targetFlat?: string;
  }): Promise<SocietyNotification> {
    const list = load();
    const item: SocietyNotification = {
      id: `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      type: input.type,
      title: input.title,
      message: input.message,
      read: false,
      navTarget: input.navTarget,
      entityId: input.entityId,
      targetRoles: input.targetRoles,
      targetFlat: input.targetFlat,
      timestamp: new Date().toISOString(),
    };
    list.unshift(item);
    save(list.slice(0, 60));
    return item;
  },

  async markAsRead(id: string): Promise<void> {
    const list = load();
    const idx = list.findIndex((n) => n.id === id);
    if (idx !== -1) {
      list[idx].read = true;
      save(list);
    }
  },

  async markAllAsRead(role?: EffectiveRole, flatNumber?: string): Promise<void> {
    const list = load().map((n) => {
      const roleMatch = !role || !n.targetRoles || n.targetRoles.includes(role);
      const flatMatch = !n.targetFlat || role !== 'RESIDENT' || !flatNumber || n.targetFlat === flatNumber;
      return roleMatch && flatMatch ? { ...n, read: true } : n;
    });
    save(list);
  },

  async getUnreadCount(role?: EffectiveRole, flatNumber?: string): Promise<number> {
    const items = await this.getAll(role, flatNumber);
    return items.filter((n) => !n.read).length;
  },

  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_NOTIFICATIONS));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('rw:notifications-updated'));
    }
  },
};
