import { notificationDemoService } from './notificationDemoService';

export interface ShiftHandover {
  id: string;
  outgoingGuard: string;
  incomingGuard: string;
  shiftLabel: string;
  pendingVisitorIssues: string;
  unresolvedIncidents: string;
  equipmentIssues: string;
  handoverNotes: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  createdAt: string;
}

export interface PatrolCheckpoint {
  id: string;
  zoneName: string;
  floorOrLocation: string;
  lastCheckedAt: string | null;
  checkedBy?: string;
  status: 'COMPLETED' | 'PENDING' | 'ISSUE_FOUND';
  observations: string;
}

export interface GateIncident {
  id: string;
  type:
    | 'UNAUTHORIZED_ACCESS'
    | 'SUSPICIOUS_ACTIVITY'
    | 'PARKING_DISPUTE'
    | 'PROPERTY_DAMAGE'
    | 'VISITOR_MISCONDUCT'
    | 'EMERGENCY';
  title: string;
  description: string;
  location: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  reportedBy: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED';
  reportedAt: string;
}

export interface CommitteeProposal {
  id: string;
  title: string;
  category: 'INFRASTRUCTURE' | 'FINANCE' | 'POLICY' | 'VENDOR';
  proposedBy: string;
  estimatedCost?: number;
  summary: string;
  status: 'PENDING_VOTE' | 'APPROVED' | 'REJECTED';
  meetingDate: string;
  votesFor: number;
  votesAgainst: number;
}

export interface CommitteeMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  agenda: string[];
  minutesSummary?: string;
  status: 'UPCOMING' | 'COMPLETED';
}

const HANDOVER_KEY = 'rw_shift_handover_v1';
const PATROL_KEY = 'rw_security_patrol_v1';
const INCIDENT_KEY = 'rw_gate_incidents_v1';
const COMMITTEE_KEY = 'rw_committee_governance_v1';

const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString().split('T')[0];

const DEMO_HANDOVERS: ShiftHandover[] = [
  {
    id: 'sh-001',
    outgoingGuard: 'Dharmendra Yadav (Night Shift)',
    incomingGuard: 'Rameshwar Singh (Morning Shift)',
    shiftLabel: 'Night → Morning (06:00 AM)',
    pendingVisitorIssues: 'Unregistered vehicle GJ-01-XX-0099 in visitor bay; follow up with Wing D.',
    unresolvedIncidents: 'Gate 2 CCTV camera #2 offline — ticket logged.',
    equipmentIssues: 'Handheld walkie-talkie #3 battery replaced.',
    handoverNotes: 'Water tanker expected at 10:30 AM at Rear Service Gate.',
    acknowledged: false,
    createdAt: minsAgo(180),
  },
];

const DEMO_PATROLS: PatrolCheckpoint[] = [
  { id: 'pt-1', zoneName: 'Main Gate 1 & Boom Barrier', floorOrLocation: 'Front Entrance', lastCheckedAt: minsAgo(35), checkedBy: 'Rameshwar Singh', status: 'COMPLETED', observations: 'Boom barrier and intercom tested OK.' },
  { id: 'pt-2', zoneName: 'Basement Parking Zones A–D', floorOrLocation: 'Basement B1', lastCheckedAt: minsAgo(60), checkedBy: 'Rameshwar Singh', status: 'ISSUE_FOUND', observations: '1 unregistered sedan parked in visitor bay.' },
  { id: 'pt-3', zoneName: 'Terrace & Overhead Water Tanks', floorOrLocation: 'Wing A–D Rooftops', lastCheckedAt: null, status: 'PENDING', observations: 'Scheduled 02:00 PM check' },
  { id: 'pt-4', zoneName: 'Lift Lobbies & Intercoms', floorOrLocation: 'Ground Floors', lastCheckedAt: minsAgo(90), checkedBy: 'Mahesh Kumar', status: 'COMPLETED', observations: 'Wing C lift noise noted for technician.' },
  { id: 'pt-5', zoneName: 'Common Clubhouse & Pool Deck', floorOrLocation: 'Central Block', lastCheckedAt: null, status: 'PENDING', observations: 'Afternoon round pending' },
  { id: 'pt-6', zoneName: 'Fire Hydrant & Extinguisher Panels', floorOrLocation: 'All Wings Shafts', lastCheckedAt: minsAgo(120), checkedBy: 'Mahesh Kumar', status: 'COMPLETED', observations: 'Pressure gauges in green zone.' },
];

const DEMO_INCIDENTS: GateIncident[] = [
  {
    id: 'inc-001',
    type: 'PARKING_DISPUTE',
    title: 'Visitor car parked in reserved resident slot P-B201',
    description: 'Guest vehicle occupied Wing B resident slot without permit.',
    location: 'Basement B1, Wing B',
    severity: 'MEDIUM',
    reportedBy: 'Rameshwar Singh (Gate 1)',
    status: 'UNDER_REVIEW',
    reportedAt: minsAgo(150),
  },
  {
    id: 'inc-002',
    type: 'PROPERTY_DAMAGE',
    title: 'Gate 2 CCTV Conduit Disconnected',
    description: 'Rear gate camera #2 video feed dropped during heavy wind.',
    location: 'Main Gate 2',
    severity: 'HIGH',
    reportedBy: 'Dharmendra Yadav',
    status: 'OPEN',
    reportedAt: minsAgo(480),
  },
];

const DEMO_PROPOSALS: CommitteeProposal[] = [
  {
    id: 'prop-001',
    title: 'Install Solar Walkway Lighting in North Garden',
    category: 'INFRASTRUCTURE',
    proposedBy: 'Rajesh Patel (Treasurer)',
    estimatedCost: 145000,
    summary: 'Replace 18 aging halogen pathway lamps with dusk-to-dawn solar LED bollards.',
    status: 'PENDING_VOTE',
    meetingDate: daysFromNow(4),
    votesFor: 4,
    votesAgainst: 1,
  },
  {
    id: 'prop-002',
    title: 'EV Charging Policy & Per-Unit Metering Slab',
    category: 'POLICY',
    proposedBy: 'Sunita Sharma (Secretary)',
    estimatedCost: 85000,
    summary: 'Standardize basement EV socket billing at ₹8.50/kWh added to monthly maintenance invoice.',
    status: 'PENDING_VOTE',
    meetingDate: daysFromNow(4),
    votesFor: 5,
    votesAgainst: 0,
  },
];

const DEMO_MEETINGS: CommitteeMeeting[] = [
  {
    id: 'mtg-001',
    title: 'Monthly Managing Committee Review — Q4',
    date: daysFromNow(4),
    time: '07:30 PM',
    venue: 'Clubhouse Conference Room',
    agenda: [
      'Review overdue maintenance recovery > 60 days',
      'Approve Solar Walkway Lighting quotation',
      'Finalize EV charging tariff policy',
      'Review Gate 2 CCTV repair vendor quote',
    ],
    status: 'UPCOMING',
  },
  {
    id: 'mtg-002',
    title: 'Security & Monsoon Preparedness Review',
    date: daysFromNow(-14),
    time: '06:30 PM',
    venue: 'Clubhouse Conference Room',
    agenda: ['Water tank cleaning schedule', 'Guard shift rotation', 'Basement pump servicing'],
    minutesSummary: 'Approved semi-annual tank cleaning contract and spare sump pump procurement.',
    status: 'COMPLETED',
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

function saveJson<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('rw:data-updated'));
}

export const securityOpsService = {
  isDemoMode: true,

  // Shift Handover
  async getHandovers(): Promise<ShiftHandover[]> {
    return loadJson<ShiftHandover[]>(HANDOVER_KEY, DEMO_HANDOVERS);
  },

  async createHandover(data: Omit<ShiftHandover, 'id' | 'acknowledged' | 'createdAt'>): Promise<ShiftHandover> {
    const list = loadJson<ShiftHandover[]>(HANDOVER_KEY, DEMO_HANDOVERS);
    const created: ShiftHandover = {
      ...data,
      id: `sh-${Date.now().toString(36)}`,
      acknowledged: false,
      createdAt: new Date().toISOString(),
    };
    list.unshift(created);
    saveJson(HANDOVER_KEY, list);
    return created;
  },

  async acknowledgeHandover(id: string, guardName: string): Promise<ShiftHandover> {
    const list = loadJson<ShiftHandover[]>(HANDOVER_KEY, DEMO_HANDOVERS);
    const idx = list.findIndex((h) => h.id === id);
    if (idx === -1) throw new Error('Handover not found');
    list[idx].acknowledged = true;
    list[idx].acknowledgedBy = guardName;
    list[idx].acknowledgedAt = new Date().toISOString();
    saveJson(HANDOVER_KEY, list);
    return list[idx];
  },

  // Patrol Checkpoints
  async getPatrolCheckpoints(): Promise<PatrolCheckpoint[]> {
    return loadJson<PatrolCheckpoint[]>(PATROL_KEY, DEMO_PATROLS);
  },

  async updatePatrolCheckpoint(
    id: string,
    status: PatrolCheckpoint['status'],
    observations: string,
    checkedBy: string
  ): Promise<PatrolCheckpoint> {
    const list = loadJson<PatrolCheckpoint[]>(PATROL_KEY, DEMO_PATROLS);
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Checkpoint not found');
    list[idx] = {
      ...list[idx],
      status,
      observations,
      checkedBy,
      lastCheckedAt: new Date().toISOString(),
    };
    saveJson(PATROL_KEY, list);
    return list[idx];
  },

  // Gate Incidents
  async getIncidents(): Promise<GateIncident[]> {
    return loadJson<GateIncident[]>(INCIDENT_KEY, DEMO_INCIDENTS);
  },

  async reportIncident(data: Omit<GateIncident, 'id' | 'status' | 'reportedAt'>): Promise<GateIncident> {
    const list = loadJson<GateIncident[]>(INCIDENT_KEY, DEMO_INCIDENTS);
    const created: GateIncident = {
      ...data,
      id: `inc-${Date.now().toString(36)}`,
      status: 'OPEN',
      reportedAt: new Date().toISOString(),
    };
    list.unshift(created);
    saveJson(INCIDENT_KEY, list);

    await notificationDemoService.pushNotification({
      type: data.severity === 'CRITICAL' ? 'EMERGENCY' : 'SECURITY',
      title: `Gate Incident: ${data.title}`,
      message: `${data.location} — Reported by ${data.reportedBy}`,
      navTarget: 'security',
      targetRoles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER', 'SECURITY', 'SOCIETY_MANAGER'],
    });
    return created;
  },

  async resolveIncident(id: string): Promise<GateIncident> {
    const list = loadJson<GateIncident[]>(INCIDENT_KEY, DEMO_INCIDENTS);
    const idx = list.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Incident not found');
    list[idx].status = 'RESOLVED';
    saveJson(INCIDENT_KEY, list);
    return list[idx];
  },

  // Committee Governance
  async getProposals(): Promise<CommitteeProposal[]> {
    return loadJson<CommitteeProposal[]>(COMMITTEE_KEY, DEMO_PROPOSALS);
  },

  async voteProposal(id: string, decision: 'APPROVE' | 'REJECT'): Promise<CommitteeProposal> {
    const list = loadJson<CommitteeProposal[]>(COMMITTEE_KEY, DEMO_PROPOSALS);
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Proposal not found');
    if (decision === 'APPROVE') {
      list[idx].votesFor += 1;
      list[idx].status = 'APPROVED';
    } else {
      list[idx].votesAgainst += 1;
      list[idx].status = 'REJECTED';
    }
    saveJson(COMMITTEE_KEY, list);
    return list[idx];
  },

  async getMeetings(): Promise<CommitteeMeeting[]> {
    return DEMO_MEETINGS;
  },
};
