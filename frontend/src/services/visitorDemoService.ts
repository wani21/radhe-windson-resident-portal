import { Visitor, VisitStatus, VisitorStats } from '../types/visitor';

/**
 * Demo data provider for Visitor Management.
 *
 * This module uses localStorage for persistence so the demo remains
 * functional without a backend. It is structured as a service adapter
 * so it can be replaced with a real API service without changing
 * the UI components that consume it.
 *
 * DEMO MODE — data is fictional and not saved to any backend.
 */

const STORAGE_KEY = 'rw_visitor_demo_data';

const DEMO_VISITORS: Visitor[] = [
  {
    id: 'v-001',
    fullName: 'Amit Kumar',
    contactNumber: '+91 98765 43210',
    purposeOfVisit: 'Delivery — Amazon Package',
    buildingName: 'Wing A',
    flatNumber: 'A-101',
    visitingResident: 'Rajesh Patel',
    checkInTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    checkOutTime: null,
    status: 'CHECKED_IN',
  },
  {
    id: 'v-002',
    fullName: 'Priya Sharma',
    contactNumber: '+91 99887 76655',
    purposeOfVisit: 'Guest — Family Visit',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    visitingResident: 'Sunita Sharma',
    checkInTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    checkOutTime: null,
    status: 'CHECKED_IN',
  },
  {
    id: 'v-003',
    fullName: 'Ramesh Courier',
    contactNumber: '+91 90000 11111',
    purposeOfVisit: 'Delivery — Food Delivery (Swiggy)',
    buildingName: 'Wing A',
    flatNumber: 'A-102',
    visitingResident: 'Mahesh Desai',
    checkInTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    checkOutTime: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
    status: 'CHECKED_OUT',
  },
  {
    id: 'v-004',
    fullName: 'Dr. Neha Verma',
    contactNumber: '+91 91234 56780',
    purposeOfVisit: 'Service — Medical Visit',
    buildingName: 'Wing A',
    flatNumber: 'A-101',
    visitingResident: 'Rajesh Patel',
    checkInTime: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    checkOutTime: null,
    status: 'PENDING_APPROVAL',
  },
  {
    id: 'v-005',
    fullName: 'Vijay Sales Rep',
    contactNumber: '+91 95555 12340',
    purposeOfVisit: 'Service — Internet Installation',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    visitingResident: 'Sunita Sharma',
    checkInTime: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    checkOutTime: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: 'CHECKED_OUT',
  },
  {
    id: 'v-006',
    fullName: 'Kiran Mausi',
    contactNumber: '+91 98220 33441',
    purposeOfVisit: 'Guest — Relative Visit',
    buildingName: 'Wing A',
    flatNumber: 'A-101',
    visitingResident: 'Rajesh Patel',
    checkInTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
    checkOutTime: null,
    status: 'CHECKED_IN',
  },
];

function loadFromStorage(): Visitor[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse errors
  }
  // Seed with demo data on first load
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_VISITORS));
  return [...DEMO_VISITORS];
}

function saveToStorage(visitors: Visitor[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(visitors));
}

function generateId(): string {
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const visitorDemoService = {
  isDemoMode: true,

  async getVisitors(filters?: {
    status?: VisitStatus;
    search?: string;
  }): Promise<Visitor[]> {
    let visitors = loadFromStorage();

    if (filters?.status) {
      visitors = visitors.filter((v) => v.status === filters.status);
    }

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      visitors = visitors.filter(
        (v) =>
          v.fullName.toLowerCase().includes(q) ||
          v.contactNumber.includes(q) ||
          v.visitingResident.toLowerCase().includes(q) ||
          v.flatNumber.toLowerCase().includes(q)
      );
    }

    // Sort: checked-in first, then pending, then checked-out; newest first
    const statusOrder: Record<VisitStatus, number> = {
      CHECKED_IN: 0,
      PENDING_APPROVAL: 1,
      CHECKED_OUT: 2,
    };
    visitors.sort((a, b) => {
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime();
    });

    return visitors;
  },

  async getStats(): Promise<VisitorStats> {
    const visitors = loadFromStorage();
    return {
      totalToday: visitors.length,
      checkedIn: visitors.filter((v) => v.status === 'CHECKED_IN').length,
      checkedOut: visitors.filter((v) => v.status === 'CHECKED_OUT').length,
      pendingApproval: visitors.filter((v) => v.status === 'PENDING_APPROVAL').length,
    };
  },

  async checkIn(data: Omit<Visitor, 'id' | 'checkInTime' | 'checkOutTime' | 'status'>): Promise<Visitor> {
    const visitors = loadFromStorage();
    const newVisitor: Visitor = {
      ...data,
      id: generateId(),
      checkInTime: new Date().toISOString(),
      checkOutTime: null,
      status: 'CHECKED_IN',
    };
    visitors.unshift(newVisitor);
    saveToStorage(visitors);
    return newVisitor;
  },

  async checkOut(id: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');
    visitors[idx].checkOutTime = new Date().toISOString();
    visitors[idx].status = 'CHECKED_OUT';
    saveToStorage(visitors);
    return visitors[idx];
  },

  async approveEntry(id: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');
    visitors[idx].status = 'CHECKED_IN';
    saveToStorage(visitors);
    return visitors[idx];
  },

  async deleteVisitor(id: string): Promise<void> {
    const visitors = loadFromStorage().filter((v) => v.id !== id);
    saveToStorage(visitors);
  },

  resetDemoData(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_VISITORS));
  },
};
