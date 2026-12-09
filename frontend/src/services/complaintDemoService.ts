import {
  Complaint, ComplaintStatus, ComplaintCategory, ComplaintPriority
} from '../types/complaint';
import { notificationDemoService } from './notificationDemoService';

const STORAGE_KEY = 'rw_complaint_demo_data_v2';

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

const DEMO_COMPLAINTS: Complaint[] = [
  {
    id: 'c-001',
    title: 'Water leakage in bathroom ceiling',
    description: 'Water is dripping from the ceiling of the master bathroom. It appears to be coming from the flat above. The issue has been going on for 3 days.',
    category: 'PLUMBING',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    buildingName: 'Wing A',
    flatNumber: 'A-302',
    reportedBy: 'Ramesh Joshi',
    assignedTo: 'Bharat Kumar (Plumber)',
    attachmentCount: 2,
    activity: [
      { id: 'ca-1', timestamp: daysAgo(5), action: 'Complaint raised', by: 'Ramesh Joshi' },
      { id: 'ca-2', timestamp: daysAgo(4), action: 'Assigned to plumber', by: 'Admin', note: 'Bharat Kumar assigned for inspection' },
      { id: 'ca-3', timestamp: daysAgo(2), action: 'Status changed to IN_PROGRESS', by: 'Bharat Kumar', note: 'Identified source: pipe joint from 4th floor broken' },
    ],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(2),
  },
  {
    id: 'c-002',
    title: 'Street light not working in parking area',
    description: 'The main street light near Wing B parking has been off for a week. It is very dark at night and poses safety concerns.',
    category: 'ELECTRICAL',
    priority: 'MEDIUM',
    status: 'ASSIGNED',
    buildingName: 'Wing B',
    flatNumber: 'Common Area',
    reportedBy: 'Sunita Mehta',
    assignedTo: 'Prakash Electricals',
    attachmentCount: 1,
    activity: [
      { id: 'ca-4', timestamp: daysAgo(8), action: 'Complaint raised', by: 'Sunita Mehta' },
      { id: 'ca-5', timestamp: daysAgo(7), action: 'Assigned to electrician', by: 'Admin' },
    ],
    createdAt: daysAgo(8),
    updatedAt: daysAgo(7),
  },
  {
    id: 'c-003',
    title: 'Lift malfunction — Wing C',
    description: 'Lift in Wing C is making loud grinding noises and sometimes stops between floors. Very concerning for elderly residents.',
    category: 'LIFT',
    priority: 'CRITICAL',
    status: 'OPEN',
    buildingName: 'Wing C',
    flatNumber: 'Common Area',
    reportedBy: 'Arvind Nair',
    attachmentCount: 0,
    activity: [
      { id: 'ca-6', timestamp: daysAgo(1), action: 'Complaint raised', by: 'Arvind Nair' },
    ],
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 'c-004',
    title: 'Noise disturbance from D-401',
    description: 'Loud music and parties happening almost every weekend from D-401, disturbing other residents after 11 PM.',
    category: 'NOISE',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    buildingName: 'Wing D',
    flatNumber: 'D-401',
    reportedBy: 'Kavita Sharma',
    assignedTo: 'Security Team',
    resolutionNotes: 'The resident was counseled. Agreed to maintain noise levels. No recurrence in past 2 weeks.',
    attachmentCount: 0,
    activity: [
      { id: 'ca-7', timestamp: daysAgo(20), action: 'Complaint raised', by: 'Kavita Sharma' },
      { id: 'ca-8', timestamp: daysAgo(19), action: 'Assigned to security', by: 'Admin' },
      { id: 'ca-9', timestamp: daysAgo(10), action: 'Resident counseled', by: 'Security Head' },
      { id: 'ca-10', timestamp: daysAgo(5), action: 'Resolved', by: 'Admin', note: 'Situation resolved amicably' },
    ],
    createdAt: daysAgo(20),
    updatedAt: daysAgo(5),
    resolvedAt: daysAgo(5),
  },
  {
    id: 'c-005',
    title: 'Garbage collection irregular in Wing A',
    description: 'Garbage collection from Wing A has been irregular this month. Bins are overflowing by Wednesday.',
    category: 'HOUSEKEEPING',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    buildingName: 'Wing A',
    flatNumber: 'Common Area',
    reportedBy: 'Priya Patel',
    assignedTo: 'Cleaning Supervisor Mahesh',
    attachmentCount: 3,
    activity: [
      { id: 'ca-11', timestamp: daysAgo(6), action: 'Complaint raised', by: 'Priya Patel' },
      { id: 'ca-12', timestamp: daysAgo(5), action: 'Escalated to supervisor', by: 'Admin' },
      { id: 'ca-13', timestamp: daysAgo(3), action: 'Schedule updated', by: 'Mahesh', note: 'Daily pickup now arranged for Wing A' },
    ],
    createdAt: daysAgo(6),
    updatedAt: daysAgo(3),
  },
  {
    id: 'c-006',
    title: 'Unauthorized vehicle in visitor parking',
    description: 'A vehicle bearing GJ-01-XY-9876 has been parked in visitor parking for 5 days continuously.',
    category: 'PARKING',
    priority: 'MEDIUM',
    status: 'CLOSED',
    buildingName: 'Wing B',
    flatNumber: 'Visitor Parking',
    reportedBy: 'Nikhil Desai',
    assignedTo: 'Security Gate',
    resolutionNotes: 'Vehicle owner identified as Flat B-203. Informed to use designated resident parking.',
    attachmentCount: 1,
    activity: [
      { id: 'ca-14', timestamp: daysAgo(12), action: 'Complaint raised', by: 'Nikhil Desai' },
      { id: 'ca-15', timestamp: daysAgo(11), action: 'Security notified', by: 'Admin' },
      { id: 'ca-16', timestamp: daysAgo(10), action: 'Vehicle owner identified', by: 'Security' },
      { id: 'ca-17', timestamp: daysAgo(9), action: 'Closed', by: 'Admin', note: 'Resident moved vehicle' },
    ],
    createdAt: daysAgo(12),
    updatedAt: daysAgo(9),
    resolvedAt: daysAgo(9),
  },
  {
    id: 'c-007',
    title: 'Water supply interruption — Wing D lower floors',
    description: 'Floors 1-3 of Wing D have no water supply in the mornings. The issue started about 10 days ago.',
    category: 'WATER_SUPPLY',
    priority: 'HIGH',
    status: 'ASSIGNED',
    buildingName: 'Wing D',
    flatNumber: 'Floors 1-3',
    reportedBy: 'Leela Krishnamurthy',
    assignedTo: 'AMC Plumbing Team',
    attachmentCount: 0,
    activity: [
      { id: 'ca-18', timestamp: daysAgo(10), action: 'Complaint raised', by: 'Leela Krishnamurthy' },
      { id: 'ca-19', timestamp: daysAgo(9), action: 'Assigned to AMC team', by: 'Admin', note: 'Inspection scheduled for tomorrow' },
    ],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(9),
  },
  {
    id: 'c-008',
    title: 'Security camera not working — Gate 2',
    description: 'The CCTV camera at Gate 2 (rear entrance) has been offline for 4 days. This is a security concern.',
    category: 'SECURITY',
    priority: 'HIGH',
    status: 'OPEN',
    buildingName: 'Common Area',
    flatNumber: 'Gate 2',
    reportedBy: 'Committee Member',
    attachmentCount: 0,
    activity: [
      { id: 'ca-20', timestamp: daysAgo(4), action: 'Complaint raised', by: 'Committee Member' },
    ],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
  },
  {
    id: 'c-009',
    title: 'Corridor lights flickering on 5th floor Wing C',
    description: 'All corridor lights on Floor 5 of Wing C are flickering intermittently. Residents are concerned about electrical safety.',
    category: 'ELECTRICAL',
    priority: 'MEDIUM',
    status: 'ON_HOLD',
    buildingName: 'Wing C',
    flatNumber: 'Floor 5 Corridor',
    reportedBy: 'Mukesh Pandya',
    assignedTo: 'Prakash Electricals',
    attachmentCount: 1,
    activity: [
      { id: 'ca-21', timestamp: daysAgo(14), action: 'Complaint raised', by: 'Mukesh Pandya' },
      { id: 'ca-22', timestamp: daysAgo(13), action: 'Assigned to electrician', by: 'Admin' },
      { id: 'ca-23', timestamp: daysAgo(10), action: 'Put on hold', by: 'Prakash Electricals', note: 'Waiting for replacement MCB, ordered from supplier' },
    ],
    createdAt: daysAgo(14),
    updatedAt: daysAgo(10),
  },
  {
    id: 'c-010',
    title: 'Garden maintenance required — North Zone',
    description: 'The garden in the north zone has overgrown hedges and dead plants that need immediate attention.',
    category: 'HOUSEKEEPING',
    priority: 'LOW',
    status: 'RESOLVED',
    buildingName: 'Common Area',
    flatNumber: 'North Garden',
    reportedBy: 'Hema Iyer',
    assignedTo: 'Gardening Team',
    resolutionNotes: 'Full garden cleanup and replanting completed. New seasonal flowers added.',
    attachmentCount: 2,
    activity: [
      { id: 'ca-24', timestamp: daysAgo(30), action: 'Complaint raised', by: 'Hema Iyer' },
      { id: 'ca-25', timestamp: daysAgo(28), action: 'Assigned to gardening team', by: 'Admin' },
      { id: 'ca-26', timestamp: daysAgo(20), action: 'Work in progress', by: 'Garden Supervisor' },
      { id: 'ca-27', timestamp: daysAgo(15), action: 'Resolved', by: 'Admin', note: 'Fully cleaned and replanted' },
    ],
    createdAt: daysAgo(30),
    updatedAt: daysAgo(15),
    resolvedAt: daysAgo(15),
  },
  {
    id: 'c-011',
    title: 'Balcony drain pipe partially clogged',
    description: 'Rainwater accumulates near the utility balcony drain in Flat A-402 after heavy showers. Needs snaking.',
    category: 'PLUMBING',
    priority: 'MEDIUM',
    status: 'IN_PROGRESS',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    reportedBy: 'Vikram Mehta',
    assignedTo: 'Bharat Kumar (Plumber)',
    attachmentCount: 0,
    activity: [
      { id: 'ca-28', timestamp: daysAgo(3), action: 'Complaint raised', by: 'Vikram Mehta' },
      { id: 'ca-29', timestamp: daysAgo(2), action: 'Assigned to Bharat Kumar (Plumber)', by: 'Society Manager' },
      { id: 'ca-30', timestamp: daysAgo(1), action: 'Inspection completed', by: 'Bharat Kumar', note: 'Scheduled pressure flush tomorrow at 11 AM' },
    ],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
  },
  {
    id: 'c-012',
    title: 'Intercom handset speaker crackling noise',
    description: 'Lobby intercom handset inside A-402 had static noise when security called.',
    category: 'ELECTRICAL',
    priority: 'LOW',
    status: 'RESOLVED',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    reportedBy: 'Vikram Mehta',
    assignedTo: 'Prakash Electricals',
    resolutionNotes: 'Replaced RJ-11 patch cord and cleaned terminal port. Voice clarity restored.',
    attachmentCount: 0,
    activity: [
      { id: 'ca-31', timestamp: daysAgo(12), action: 'Complaint raised', by: 'Vikram Mehta' },
      { id: 'ca-32', timestamp: daysAgo(11), action: 'Assigned to Prakash Electricals', by: 'Admin' },
      { id: 'ca-33', timestamp: daysAgo(9), action: 'Resolved', by: 'Prakash Electricals', note: 'Tested from Main Gate 1 successfully' },
    ],
    createdAt: daysAgo(12),
    updatedAt: daysAgo(9),
    resolvedAt: daysAgo(9),
  },
];

function load(): Complaint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_COMPLAINTS));
  return [...DEMO_COMPLAINTS];
}

function save(data: Complaint[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rw:data-updated'));
  }
}

function genId(): string {
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const complaintDemoService = {
  isDemoMode: true,

  async getAll(filters?: {
    status?: ComplaintStatus;
    priority?: ComplaintPriority;
    category?: ComplaintCategory;
    building?: string;
    flatNumber?: string;
    search?: string;
  }): Promise<Complaint[]> {
    let data = load();
    if (filters?.status) data = data.filter(c => c.status === filters.status);
    if (filters?.priority) data = data.filter(c => c.priority === filters.priority);
    if (filters?.category) data = data.filter(c => c.category === filters.category);
    if (filters?.building) data = data.filter(c => c.buildingName === filters.building);
    if (filters?.flatNumber) data = data.filter(c => c.flatNumber.toUpperCase() === filters.flatNumber!.toUpperCase());
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.reportedBy.toLowerCase().includes(q) ||
        c.flatNumber.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    }
    return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getById(id: string): Promise<Complaint | undefined> {
    return load().find(c => c.id === id);
  },

  async getStats() {
    const data = load();
    return {
      total: data.length,
      open: data.filter(c => c.status === 'OPEN').length,
      inProgress: data.filter(c => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length,
      resolved: data.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length,
      critical: data.filter(c => c.priority === 'CRITICAL').length,
      onHold: data.filter(c => c.status === 'ON_HOLD').length,
    };
  },

  async create(data: Omit<Complaint, 'id' | 'activity' | 'createdAt' | 'updatedAt' | 'attachmentCount'> & { attachmentDataUrl?: string }): Promise<Complaint> {
    const list = load();
    const newItem: Complaint = {
      ...data,
      id: genId(),
      attachmentCount: data.attachmentDataUrl ? 1 : 0,
      attachmentDataUrl: data.attachmentDataUrl,
      activity: [{ id: genId(), timestamp: new Date().toISOString(), action: 'Complaint raised', by: data.reportedBy }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newItem);
    save(list);

    await notificationDemoService.pushNotification({
      type: 'COMPLAINT',
      title: `New Complaint: ${newItem.title}`,
      message: `${newItem.reportedBy} (${newItem.flatNumber}) logged a ${newItem.priority} ${newItem.category} issue.`,
      navTarget: 'complaints',
      entityId: newItem.id,
      targetRoles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SOCIETY_MANAGER', 'MAINTENANCE_STAFF'],
    });

    return newItem;
  },

  async updateStatus(id: string, status: ComplaintStatus, note?: string, by = 'Admin'): Promise<Complaint> {
    const list = load();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Complaint not found');
    list[idx].status = status;
    list[idx].updatedAt = new Date().toISOString();
    if (status === 'RESOLVED' || status === 'CLOSED') list[idx].resolvedAt = new Date().toISOString();
    list[idx].activity.push({
      id: genId(),
      timestamp: new Date().toISOString(),
      action: `Status changed to ${status}`,
      note,
      by,
    });
    save(list);

    await notificationDemoService.pushNotification({
      type: 'COMPLAINT',
      title: 'Complaint Status Updated',
      message: `"${list[idx].title}" is now ${status.replace('_', ' ')}${note ? ` — ${note}` : ''}.`,
      navTarget: 'my-complaints',
      entityId: list[idx].id,
      targetRoles: ['RESIDENT'],
      targetFlat: list[idx].flatNumber,
    });

    return list[idx];
  },

  async reopen(id: string, reason: string, by = 'Resident'): Promise<Complaint> {
    const list = load();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Complaint not found');
    if (list[idx].status !== 'RESOLVED' && list[idx].status !== 'CLOSED') {
      throw new Error('Only resolved or closed complaints can be reopened.');
    }
    list[idx].status = 'OPEN';
    list[idx].resolvedAt = undefined;
    list[idx].updatedAt = new Date().toISOString();
    list[idx].activity.push({
      id: genId(),
      timestamp: new Date().toISOString(),
      action: 'Complaint reopened by resident',
      note: reason,
      by,
    });
    save(list);

    await notificationDemoService.pushNotification({
      type: 'COMPLAINT',
      title: 'Complaint Reopened by Resident',
      message: `${by} reopened "${list[idx].title}" (${list[idx].flatNumber}): ${reason}`,
      navTarget: 'complaints',
      entityId: list[idx].id,
      targetRoles: ['SOCIETY_ADMIN', 'SOCIETY_MANAGER', 'MAINTENANCE_STAFF'],
    });

    return list[idx];
  },

  async assign(id: string, assignedTo: string, note?: string): Promise<Complaint> {
    const list = load();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Complaint not found');
    list[idx].assignedTo = assignedTo;
    list[idx].status = 'ASSIGNED';
    list[idx].updatedAt = new Date().toISOString();
    list[idx].activity.push({
      id: genId(),
      timestamp: new Date().toISOString(),
      action: `Assigned to ${assignedTo}`,
      note,
      by: 'Admin',
    });
    save(list);
    return list[idx];
  },

  async addNote(id: string, note: string, by = 'Admin'): Promise<Complaint> {
    const list = load();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Complaint not found');
    list[idx].updatedAt = new Date().toISOString();
    list[idx].activity.push({
      id: genId(),
      timestamp: new Date().toISOString(),
      action: 'Note added',
      note,
      by,
    });
    save(list);
    return list[idx];
  },

  async resolve(id: string, resolutionNotes: string): Promise<Complaint> {
    const list = load();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Complaint not found');
    list[idx].status = 'RESOLVED';
    list[idx].resolutionNotes = resolutionNotes;
    list[idx].resolvedAt = new Date().toISOString();
    list[idx].updatedAt = new Date().toISOString();
    list[idx].activity.push({
      id: genId(),
      timestamp: new Date().toISOString(),
      action: 'Marked as resolved',
      note: resolutionNotes,
      by: 'Admin',
    });
    save(list);
    return list[idx];
  },

  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_COMPLAINTS));
  },
};

