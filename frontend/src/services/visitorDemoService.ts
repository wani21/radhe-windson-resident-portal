import { Visitor, VisitStatus, VisitorStats, VisitorCategory } from '../types/visitor';
import { notificationDemoService } from './notificationDemoService';

const STORAGE_KEY = 'rw_visitor_demo_data_v2';

const now = Date.now();
const minutesAgo = (m: number) => new Date(now - m * 60 * 1000).toISOString();
const minutesLater = (m: number) => new Date(now + m * 60 * 1000).toISOString();
const todayStr = new Date().toISOString().split('T')[0];

const DEMO_VISITORS: Visitor[] = [
  {
    id: 'v-001',
    fullName: 'Amit Kumar',
    contactNumber: '+91 98765 43210',
    category: 'COURIER',
    purposeOfVisit: 'Delivery — Amazon Prime Parcel',
    buildingName: 'Wing A',
    flatNumber: 'A-101',
    visitingResident: 'Rajesh Patel',
    vehicleNumber: 'GJ-01-AB-1234',
    accompanyingCount: 0,
    passNumber: 'PASS-2026-001',
    visitReference: 'VIS-2026-1001',
    photoId: 'photo-v001',
    gateName: 'Main Gate 1',
    expectedDuration: '30 Mins',
    checkInTime: minutesAgo(120),
    checkOutTime: null,
    status: 'CHECKED_IN',
    notes: 'Photo captured & verified at Gate 1',
  },
  {
    id: 'v-002',
    fullName: 'Priya Sharma',
    contactNumber: '+91 99887 76655',
    category: 'GUEST',
    purposeOfVisit: 'Guest — Family Dinner',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    visitingResident: 'Nikhil Desai',
    vehicleNumber: 'GJ-18-BQ-9988',
    accompanyingCount: 2,
    passNumber: 'PASS-2026-002',
    visitReference: 'VIS-2026-1002',
    photoId: 'photo-v002',
    gateName: 'Main Gate 1',
    expectedDuration: '4 Hours',
    checkInTime: minutesAgo(45),
    checkOutTime: null,
    status: 'CHECKED_IN',
    notes: 'Parked in guest parking slot G-04',
  },
  {
    id: 'v-003',
    fullName: 'Dr. Neha Verma',
    contactNumber: '+91 91234 56780',
    category: 'SERVICE',
    purposeOfVisit: 'Medical Routine Checkup (Home Visit)',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    visitingResident: 'Vikram Mehta',
    vehicleNumber: 'GJ-01-DD-4455',
    accompanyingCount: 0,
    passNumber: 'PASS-2026-003',
    visitReference: 'VIS-2026-1003',
    photoId: 'photo-v003',
    gateName: 'Main Gate 1',
    expectedDuration: '1 Hour',
    requestedAt: minutesAgo(12),
    checkInTime: minutesAgo(12),
    checkOutTime: null,
    status: 'PENDING_APPROVAL',
    notes: 'Photo captured at Main Gate 1 — awaiting resident approval',
  },
  {
    id: 'v-004',
    fullName: 'Ramesh Swiggy Partner',
    contactNumber: '+91 90000 11111',
    category: 'FOOD_DELIVERY',
    purposeOfVisit: 'Food Delivery — Swiggy',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    visitingResident: 'Vikram Mehta',
    vehicleNumber: 'GJ-01-MK-7722',
    accompanyingCount: 0,
    passNumber: 'PASS-2026-004',
    visitReference: 'VIS-2026-1004',
    gateName: 'Main Gate 2',
    expectedDuration: '15 Mins',
    checkInTime: minutesAgo(240),
    checkOutTime: minutesAgo(220),
    status: 'CHECKED_OUT',
    notes: 'Left via Gate 2',
  },
  {
    id: 'v-005',
    fullName: 'Kiran Mausi & Family',
    contactNumber: '+91 98220 33441',
    category: 'GUEST',
    purposeOfVisit: 'Family Visit from Surat',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    visitingResident: 'Vikram Mehta',
    vehicleNumber: 'GJ-05-ZZ-1100',
    accompanyingCount: 2,
    passNumber: 'PASS-2026-005',
    visitReference: 'VIS-2026-1005',
    photoId: 'photo-v002',
    gateName: 'Main Gate 1',
    expectedDuration: '2 Hours',
    approvedAt: minutesAgo(95),
    approvedBy: 'Vikram Mehta (A-402)',
    checkInTime: minutesAgo(90),
    checkOutTime: null,
    status: 'CHECKED_IN',
    notes: 'Approved via Resident Portal',
  },
  {
    id: 'v-006',
    fullName: 'Suresh Urban Company',
    contactNumber: '+91 95555 12340',
    category: 'MAINTENANCE_TECHNICIAN',
    purposeOfVisit: 'Split AC Servicing',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    visitingResident: 'Nikhil Desai',
    vehicleNumber: 'GJ-18-TR-4560',
    accompanyingCount: 1,
    passNumber: 'PASS-2026-006',
    visitReference: 'VIS-2026-1006',
    gateName: 'Main Gate 1',
    expectedDuration: '2 Hours',
    checkInTime: minutesAgo(360),
    checkOutTime: minutesAgo(300),
    status: 'CHECKED_OUT',
    notes: 'Toolbox inspected at exit',
  },
  {
    id: 'v-007',
    fullName: 'Vikram Singh (Architect)',
    contactNumber: '+91 97120 44332',
    category: 'SERVICE',
    purposeOfVisit: 'Interior Consultation & Measurement',
    buildingName: 'Wing C',
    flatNumber: 'C-302',
    visitingResident: 'Arun Chopra',
    vehicleNumber: 'GJ-01-VX-8899',
    accompanyingCount: 0,
    passNumber: 'PASS-2026-007',
    visitReference: 'VIS-2026-1007',
    photoId: 'photo-v007',
    gateName: 'Main Gate 1',
    expectedDuration: '2 Hours',
    requestedAt: minutesAgo(8),
    checkInTime: minutesAgo(8),
    checkOutTime: null,
    status: 'PENDING_APPROVAL',
  },
  {
    id: 'v-008',
    fullName: 'Arjun Desai (College Friend)',
    contactNumber: '+91 98981 22334',
    category: 'GUEST',
    purposeOfVisit: 'Evening Tea & Catch-up',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    visitingResident: 'Vikram Mehta',
    vehicleNumber: 'GJ-01-AD-5521',
    accompanyingCount: 0,
    passNumber: 'PASS-2026-008',
    visitReference: 'VIS-2026-1008',
    visitDate: todayStr,
    expectedArrivalTime: '17:30',
    expectedDepartureTime: '20:00',
    expectedDuration: '2.5 Hours',
    preApprovedByResident: true,
    checkInTime: minutesLater(45),
    checkOutTime: null,
    expectedTime: minutesLater(45),
    status: 'EXPECTED',
    notes: 'Pre-approved by Vikram Mehta (A-402)',
  },
];

function loadFromStorage(): Visitor[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_VISITORS));
  return [...DEMO_VISITORS];
}

function saveToStorage(visitors: Visitor[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(visitors));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rw:data-updated'));
  }
}

function generateId(): string {
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function generatePassNumber(): string {
  return `PASS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function generateReference(): string {
  return `VIS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export const visitorDemoService = {
  isDemoMode: true,

  async getVisitors(filters?: {
    status?: VisitStatus;
    category?: VisitorCategory;
    flatNumber?: string;
    search?: string;
  }): Promise<Visitor[]> {
    let visitors = loadFromStorage();

    if (filters?.status) {
      visitors = visitors.filter((v) => v.status === filters.status);
    }

    if (filters?.category) {
      visitors = visitors.filter((v) => v.category === filters.category);
    }

    if (filters?.flatNumber) {
      const f = filters.flatNumber.toUpperCase();
      visitors = visitors.filter((v) => v.flatNumber.toUpperCase() === f);
    }

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      visitors = visitors.filter(
        (v) =>
          v.fullName.toLowerCase().includes(q) ||
          v.contactNumber.toLowerCase().includes(q) ||
          v.visitingResident.toLowerCase().includes(q) ||
          v.flatNumber.toLowerCase().includes(q) ||
          (v.visitReference && v.visitReference.toLowerCase().includes(q)) ||
          (v.passNumber && v.passNumber.toLowerCase().includes(q)) ||
          (v.vehicleNumber && v.vehicleNumber.toLowerCase().includes(q)) ||
          v.purposeOfVisit.toLowerCase().includes(q)
      );
    }

    const statusOrder: Record<VisitStatus, number> = {
      PENDING_APPROVAL: 0,
      APPROVED: 1,
      CHECKED_IN: 2,
      EXPECTED: 3,
      CHECKED_OUT: 4,
      REJECTED: 5,
      CANCELLED: 6,
    };

    visitors.sort((a, b) => {
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime();
    });

    return visitors;
  },

  async getStats(flatNumber?: string): Promise<VisitorStats> {
    let visitors = loadFromStorage();
    if (flatNumber) {
      visitors = visitors.filter((v) => v.flatNumber.toUpperCase() === flatNumber.toUpperCase());
    }
    return {
      totalToday: visitors.length,
      checkedIn: visitors.filter((v) => v.status === 'CHECKED_IN').length,
      checkedOut: visitors.filter((v) => v.status === 'CHECKED_OUT').length,
      pendingApproval: visitors.filter((v) => v.status === 'PENDING_APPROVAL').length,
      approved: visitors.filter((v) => v.status === 'APPROVED').length,
      expected: visitors.filter((v) => v.status === 'EXPECTED').length,
    };
  },

  // Step 1 of Demo Flow: Resident pre-approves an upcoming visitor
  async residentPreApprove(data: {
    fullName: string;
    contactNumber: string;
    visitDate: string;
    expectedArrivalTime: string;
    expectedDepartureTime?: string;
    purposeOfVisit: string;
    category: VisitorCategory;
    buildingName: string;
    flatNumber: string;
    visitingResident: string;
    accompanyingCount?: number;
    vehicleNumber?: string;
    notes?: string;
  }): Promise<Visitor> {
    const visitors = loadFromStorage();
    const visitReference = generateReference();
    const expectedIso = new Date(`${data.visitDate}T${data.expectedArrivalTime || '12:00'}:00`).toISOString();

    const newVisitor: Visitor = {
      id: generateId(),
      fullName: data.fullName.trim(),
      contactNumber: data.contactNumber.trim(),
      category: data.category,
      purposeOfVisit: data.purposeOfVisit.trim(),
      buildingName: data.buildingName,
      flatNumber: data.flatNumber.toUpperCase(),
      visitingResident: data.visitingResident,
      vehicleNumber: data.vehicleNumber?.trim().toUpperCase() || undefined,
      accompanyingCount: data.accompanyingCount || 0,
      passNumber: generatePassNumber(),
      visitReference,
      visitDate: data.visitDate,
      expectedArrivalTime: data.expectedArrivalTime,
      expectedDepartureTime: data.expectedDepartureTime,
      expectedDuration: data.expectedDepartureTime ? `${data.expectedArrivalTime}–${data.expectedDepartureTime}` : '3 Hours',
      preApprovedByResident: true,
      checkInTime: expectedIso,
      expectedTime: expectedIso,
      checkOutTime: null,
      status: 'EXPECTED',
      notes: data.notes || `Pre-approved by ${data.visitingResident}`,
    };

    visitors.unshift(newVisitor);
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'VISITOR',
      title: 'New Expected Visitor Pre-Approved',
      message: `${newVisitor.fullName} (${newVisitor.visitReference}) pre-approved by ${newVisitor.visitingResident} for ${newVisitor.buildingName} ${newVisitor.flatNumber}.`,
      navTarget: 'security',
      entityId: newVisitor.id,
      targetRoles: ['SECURITY', 'SOCIETY_ADMIN'],
    });

    return newVisitor;
  },

  async editExpectedVisit(
    id: string,
    updates: Partial<Pick<Visitor, 'fullName' | 'contactNumber' | 'purposeOfVisit' | 'visitDate' | 'expectedArrivalTime' | 'expectedDepartureTime' | 'accompanyingCount' | 'vehicleNumber' | 'notes'>>
  ): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visit record not found');
    if (visitors[idx].status !== 'EXPECTED') {
      throw new Error('Only upcoming expected visits can be edited.');
    }
    visitors[idx] = { ...visitors[idx], ...updates };
    saveToStorage(visitors);
    return visitors[idx];
  },

  async cancelExpectedVisit(id: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visit record not found');
    if (visitors[idx].status !== 'EXPECTED' && visitors[idx].status !== 'PENDING_APPROVAL') {
      throw new Error('Completed or checked-in visits cannot be cancelled.');
    }
    visitors[idx].status = 'CANCELLED';
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'VISITOR',
      title: 'Scheduled Visit Cancelled',
      message: `${visitors[idx].visitingResident} cancelled visit for ${visitors[idx].fullName} (${visitors[idx].flatNumber}).`,
      navTarget: 'security',
      entityId: visitors[idx].id,
      targetRoles: ['SECURITY'],
    });

    return visitors[idx];
  },

  // Step 2 of Demo Flow: Security registers visitor arrival & captures photo -> requests resident approval
  async registerArrivalForApproval(data: {
    existingVisitId?: string;
    fullName: string;
    contactNumber: string;
    category: VisitorCategory;
    purposeOfVisit: string;
    buildingName: string;
    flatNumber: string;
    visitingResident: string;
    accompanyingCount?: number;
    vehicleNumber?: string;
    photoId?: string | null;
    gateName?: string;
    notes?: string;
  }): Promise<Visitor> {
    const visitors = loadFromStorage();
    const nowIso = new Date().toISOString();

    if (data.existingVisitId) {
      const idx = visitors.findIndex((v) => v.id === data.existingVisitId);
      if (idx === -1) throw new Error('Expected visitor record not found');
      if (visitors[idx].status === 'CHECKED_IN' || visitors[idx].status === 'CHECKED_OUT') {
        throw new Error('Visitor has already checked in or completed this visit.');
      }
      visitors[idx] = {
        ...visitors[idx],
        fullName: data.fullName,
        contactNumber: data.contactNumber,
        category: data.category,
        purposeOfVisit: data.purposeOfVisit,
        vehicleNumber: data.vehicleNumber || visitors[idx].vehicleNumber,
        accompanyingCount: data.accompanyingCount ?? visitors[idx].accompanyingCount,
        photoId: data.photoId ?? visitors[idx].photoId,
        gateName: data.gateName || 'Main Gate 1',
        requestedAt: nowIso,
        checkInTime: nowIso,
        status: 'PENDING_APPROVAL',
        notes: data.notes || 'Visitor arrived at gate; photo captured & sent to resident for confirmation.',
      };
      saveToStorage(visitors);

      await notificationDemoService.pushNotification({
        type: 'VISITOR',
        title: 'Visitor requesting entry',
        message: `${visitors[idx].fullName} (Pre-Approved ${visitors[idx].visitReference}) has arrived at ${visitors[idx].gateName} for ${visitors[idx].flatNumber}. Tap to review photo & approve.`,
        navTarget: 'my-visitors',
        entityId: visitors[idx].id,
        targetRoles: ['RESIDENT', 'SOCIETY_ADMIN'],
        targetFlat: visitors[idx].flatNumber,
      });

      return visitors[idx];
    }

    const created: Visitor = {
      id: generateId(),
      fullName: data.fullName.trim(),
      contactNumber: data.contactNumber.trim(),
      category: data.category,
      purposeOfVisit: data.purposeOfVisit.trim(),
      buildingName: data.buildingName,
      flatNumber: data.flatNumber.trim().toUpperCase(),
      visitingResident: data.visitingResident.trim(),
      vehicleNumber: data.vehicleNumber?.trim().toUpperCase() || undefined,
      accompanyingCount: data.accompanyingCount || 0,
      passNumber: generatePassNumber(),
      visitReference: generateReference(),
      photoId: data.photoId || null,
      gateName: data.gateName || 'Main Gate 1',
      expectedDuration: '2 Hours',
      requestedAt: nowIso,
      checkInTime: nowIso,
      checkOutTime: null,
      status: 'PENDING_APPROVAL',
      notes: data.notes || 'Registered at gate; awaiting resident approval.',
    };

    visitors.unshift(created);
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'VISITOR',
      title: 'Visitor requesting entry',
      message: `${created.fullName} (${created.purposeOfVisit}) is at ${created.gateName} requesting entry to ${created.buildingName} ${created.flatNumber}.`,
      navTarget: 'my-visitors',
      entityId: created.id,
      targetRoles: ['RESIDENT', 'SOCIETY_ADMIN'],
      targetFlat: created.flatNumber,
    });

    return created;
  },

  // Step 3: Resident approves entry (status -> APPROVED so Security can issue pass & check in)
  async residentApprove(id: string, approvedBy: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');
    if (visitors[idx].status === 'REJECTED') {
      throw new Error('Cannot approve an already rejected visit.');
    }
    if (visitors[idx].status === 'CHECKED_IN' || visitors[idx].status === 'CHECKED_OUT') {
      throw new Error('Visitor is already checked in or checked out.');
    }

    visitors[idx].status = 'APPROVED';
    visitors[idx].approvedAt = new Date().toISOString();
    visitors[idx].approvedBy = approvedBy;
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'VISITOR',
      title: 'Visitor Entry Approved by Resident',
      message: `${approvedBy} approved entry for ${visitors[idx].fullName} (${visitors[idx].flatNumber}). Security may now grant entry.`,
      navTarget: 'security',
      entityId: visitors[idx].id,
      targetRoles: ['SECURITY', 'SOCIETY_ADMIN'],
    });

    return visitors[idx];
  },

  // Step 3 (Reject branch): Resident rejects entry
  async rejectEntry(id: string, reason?: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');
    if (visitors[idx].status === 'CHECKED_IN' || visitors[idx].status === 'CHECKED_OUT') {
      throw new Error('Cannot reject a visit that is already checked in or completed.');
    }

    visitors[idx].status = 'REJECTED';
    visitors[idx].rejectedAt = new Date().toISOString();
    visitors[idx].rejectedReason = reason || 'Entry declined by resident';
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'SECURITY',
      title: 'Visitor Entry Declined',
      message: `Entry rejected for ${visitors[idx].fullName} (${visitors[idx].flatNumber}). Do not grant gate access.`,
      navTarget: 'security',
      entityId: visitors[idx].id,
      targetRoles: ['SECURITY', 'SOCIETY_ADMIN'],
    });

    return visitors[idx];
  },

  // Step 4: Security grants entry / performs physical check-in (status -> CHECKED_IN)
  async grantEntryCheckIn(id: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');

    const current = visitors[idx].status;
    if (current === 'REJECTED') {
      throw new Error('Entry denied: This visitor was rejected by the resident.');
    }
    if (current === 'CHECKED_IN') {
      throw new Error('Duplicate check-in blocked: Visitor is already inside.');
    }
    if (current === 'CHECKED_OUT' || current === 'CANCELLED') {
      throw new Error(`Invalid status transition from ${current} to CHECKED_IN.`);
    }

    visitors[idx].status = 'CHECKED_IN';
    visitors[idx].checkInTime = new Date().toISOString();
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'VISITOR',
      title: 'Visitor Checked In',
      message: `${visitors[idx].fullName} has checked in at ${visitors[idx].gateName || 'Main Gate'} for ${visitors[idx].flatNumber}.`,
      navTarget: 'my-visitors',
      entityId: visitors[idx].id,
      targetRoles: ['RESIDENT'],
      targetFlat: visitors[idx].flatNumber,
    });

    return visitors[idx];
  },

  // Backward-compatible direct check-in (for Admins/Walk-in overrides or direct logs)
  async checkIn(
    data: Omit<Visitor, 'id' | 'checkInTime' | 'checkOutTime' | 'status' | 'passNumber'> & {
      status?: VisitStatus;
    }
  ): Promise<Visitor> {
    if (data.status === 'PENDING_APPROVAL') {
      return this.registerArrivalForApproval({
        fullName: data.fullName,
        contactNumber: data.contactNumber,
        category: data.category || 'GUEST',
        purposeOfVisit: data.purposeOfVisit,
        buildingName: data.buildingName,
        flatNumber: data.flatNumber,
        visitingResident: data.visitingResident,
        accompanyingCount: data.accompanyingCount,
        vehicleNumber: data.vehicleNumber,
        photoId: data.photoId,
        gateName: data.gateName,
        notes: data.notes,
      });
    }

    const visitors = loadFromStorage();
    const newVisitor: Visitor = {
      ...data,
      id: generateId(),
      passNumber: generatePassNumber(),
      visitReference: generateReference(),
      gateName: data.gateName || 'Main Gate 1',
      expectedDuration: data.expectedDuration || '2 Hours',
      checkInTime: new Date().toISOString(),
      checkOutTime: null,
      status: data.status || 'CHECKED_IN',
    };
    visitors.unshift(newVisitor);
    saveToStorage(visitors);

    if (newVisitor.status === 'CHECKED_IN') {
      await notificationDemoService.pushNotification({
        type: 'VISITOR',
        title: 'Visitor Checked In',
        message: `${newVisitor.fullName} checked in at ${newVisitor.gateName} for ${newVisitor.flatNumber}.`,
        navTarget: 'my-visitors',
        entityId: newVisitor.id,
        targetRoles: ['RESIDENT'],
        targetFlat: newVisitor.flatNumber,
      });
    }

    return newVisitor;
  },

  async approveEntry(id: string): Promise<Visitor> {
    // Kept for backwards compatibility: grants check-in if approved/pending by admin/guard override
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');
    if (visitors[idx].status === 'REJECTED') {
      throw new Error('Cannot grant entry to a rejected visitor.');
    }
    return this.grantEntryCheckIn(id);
  },

  // Step 6: Security checks out visitor
  async checkOut(id: string): Promise<Visitor> {
    const visitors = loadFromStorage();
    const idx = visitors.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Visitor not found');
    if (visitors[idx].status !== 'CHECKED_IN') {
      throw new Error('Only visitors currently inside can be checked out.');
    }

    visitors[idx].checkOutTime = new Date().toISOString();
    visitors[idx].status = 'CHECKED_OUT';
    saveToStorage(visitors);

    await notificationDemoService.pushNotification({
      type: 'VISITOR',
      title: 'Visitor Checked Out',
      message: `${visitors[idx].fullName} has exited the society premises.`,
      navTarget: 'my-visitors',
      entityId: visitors[idx].id,
      targetRoles: ['RESIDENT'],
      targetFlat: visitors[idx].flatNumber,
    });

    return visitors[idx];
  },

  async deleteVisitor(id: string): Promise<void> {
    const visitors = loadFromStorage().filter((v) => v.id !== id);
    saveToStorage(visitors);
  },

  resetDemoData(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_VISITORS));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('rw:data-updated'));
    }
  },
};
