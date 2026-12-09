import { notificationDemoService } from './notificationDemoService';

export type DomesticHelpCategory =
  | 'MAID'
  | 'COOK'
  | 'DRIVER'
  | 'CARETAKER'
  | 'TUTOR'
  | 'REGULAR_TECHNICIAN';

export type DomesticHelpStatus = 'ACTIVE' | 'SUSPENDED' | 'INACTIVE' | 'EXPIRED';

export interface DomesticHelpLog {
  id: string;
  helperId: string;
  helperName: string;
  flatNumber: string;
  gateName: string;
  entryTime: string;
  exitTime: string | null;
  verifiedBy: string;
}

export interface DomesticHelper {
  id: string;
  fullName: string;
  phone: string;
  category: DomesticHelpCategory;
  buildingName: string;
  flatNumber: string;
  residentName: string;
  passCode: string;
  photoId?: string | null;
  validFrom: string;
  validUntil: string;
  status: DomesticHelpStatus;
  currentlyInside: boolean;
  shiftTime: string;
  notes?: string;
  createdAt: string;
}

const HELPERS_KEY = 'rw_domestic_helpers_v1';
const LOGS_KEY = 'rw_domestic_logs_v1';

const today = new Date();
const addDays = (d: number) => new Date(today.getTime() + d * 86400000).toISOString().split('T')[0];
const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

const DEMO_HELPERS: DomesticHelper[] = [
  {
    id: 'dh-001',
    fullName: 'Savitaben Chauhan',
    phone: '+91 98251 90011',
    category: 'MAID',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    residentName: 'Vikram Mehta',
    passCode: 'DH-4021',
    photoId: 'photo-dh01',
    validFrom: addDays(-120),
    validUntil: addDays(240),
    status: 'ACTIVE',
    currentlyInside: true,
    shiftTime: '08:30 AM – 11:00 AM',
    notes: 'Daily housekeeping & kitchen cleaning',
    createdAt: minsAgo(6000),
  },
  {
    id: 'dh-002',
    fullName: 'Rameshbhai Parmar',
    phone: '+91 98251 90022',
    category: 'DRIVER',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    residentName: 'Vikram Mehta',
    passCode: 'DH-4022',
    photoId: 'photo-dh02',
    validFrom: addDays(-60),
    validUntil: addDays(300),
    status: 'ACTIVE',
    currentlyInside: false,
    shiftTime: '09:00 AM – 07:00 PM',
    notes: 'Assigned to vehicle GJ-01-VM-4020',
    createdAt: minsAgo(4000),
  },
  {
    id: 'dh-003',
    fullName: 'Laxmi Devi',
    phone: '+91 98252 44011',
    category: 'COOK',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    residentName: 'Nikhil Desai',
    passCode: 'DH-2011',
    photoId: 'photo-dh01',
    validFrom: addDays(-90),
    validUntil: addDays(180),
    status: 'ACTIVE',
    currentlyInside: false,
    shiftTime: '07:00 AM – 09:30 AM',
    createdAt: minsAgo(3500),
  },
  {
    id: 'dh-004',
    fullName: 'Kamlesh Bhai (Expired)',
    phone: '+91 98253 11882',
    category: 'CARETAKER',
    buildingName: 'Wing C',
    flatNumber: 'C-101',
    residentName: 'Kavita Sharma',
    passCode: 'DH-1019',
    photoId: 'photo-dh02',
    validFrom: addDays(-180),
    validUntil: addDays(-5),
    status: 'EXPIRED',
    currentlyInside: false,
    shiftTime: '06:00 PM – 08:00 AM',
    notes: 'Pass expired 5 days ago — renewal required',
    createdAt: minsAgo(10000),
  },
];

const DEMO_LOGS: DomesticHelpLog[] = [
  {
    id: 'dhl-1',
    helperId: 'dh-001',
    helperName: 'Savitaben Chauhan',
    flatNumber: 'A-402',
    gateName: 'Main Gate 1',
    entryTime: minsAgo(40),
    exitTime: null,
    verifiedBy: 'Rameshwar Singh (Gate 1)',
  },
  {
    id: 'dhl-2',
    helperId: 'dh-002',
    helperName: 'Rameshbhai Parmar',
    flatNumber: 'A-402',
    gateName: 'Main Gate 1',
    entryTime: minsAgo(1440),
    exitTime: minsAgo(900),
    verifiedBy: 'Rameshwar Singh (Gate 1)',
  },
];

function loadHelpers(): DomesticHelper[] {
  try {
    const raw = localStorage.getItem(HELPERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(HELPERS_KEY, JSON.stringify(DEMO_HELPERS));
  return [...DEMO_HELPERS];
}

function loadLogs(): DomesticHelpLog[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(LOGS_KEY, JSON.stringify(DEMO_LOGS));
  return [...DEMO_LOGS];
}

function saveHelpers(data: DomesticHelper[]): void {
  localStorage.setItem(HELPERS_KEY, JSON.stringify(data));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('rw:data-updated'));
}

function saveLogs(data: DomesticHelpLog[]): void {
  localStorage.setItem(LOGS_KEY, JSON.stringify(data));
}

export const domesticHelpService = {
  isDemoMode: true,

  isExpired(helper: DomesticHelper): boolean {
    const todayIso = new Date().toISOString().split('T')[0];
    return helper.validUntil < todayIso || helper.status === 'EXPIRED';
  },

  async getAll(filters?: { flatNumber?: string; search?: string }): Promise<DomesticHelper[]> {
    let list = loadHelpers();
    // Auto-flag expired validity
    const todayIso = new Date().toISOString().split('T')[0];
    list = list.map((h) =>
      h.status === 'ACTIVE' && h.validUntil < todayIso ? { ...h, status: 'EXPIRED' } : h
    );
    if (filters?.flatNumber) {
      list = list.filter((h) => h.flatNumber.toUpperCase() === filters.flatNumber!.toUpperCase());
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (h) =>
          h.fullName.toLowerCase().includes(q) ||
          h.phone.includes(q) ||
          h.passCode.toLowerCase().includes(q) ||
          h.flatNumber.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getLogs(flatNumber?: string): Promise<DomesticHelpLog[]> {
    let logs = loadLogs();
    if (flatNumber) {
      logs = logs.filter((l) => l.flatNumber.toUpperCase() === flatNumber.toUpperCase());
    }
    return logs.sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime());
  },

  async register(input: {
    fullName: string;
    phone: string;
    category: DomesticHelpCategory;
    buildingName: string;
    flatNumber: string;
    residentName: string;
    photoId?: string | null;
    validFrom: string;
    validUntil: string;
    shiftTime: string;
    notes?: string;
  }): Promise<DomesticHelper> {
    const list = loadHelpers();
    const helper: DomesticHelper = {
      id: `dh-${Date.now().toString(36)}`,
      passCode: `DH-${Math.floor(1000 + Math.random() * 9000)}`,
      ...input,
      flatNumber: input.flatNumber.toUpperCase(),
      status: 'ACTIVE',
      currentlyInside: false,
      createdAt: new Date().toISOString(),
    };
    list.unshift(helper);
    saveHelpers(list);
    return helper;
  },

  async update(id: string, updates: Partial<DomesticHelper>): Promise<DomesticHelper> {
    const list = loadHelpers();
    const idx = list.findIndex((h) => h.id === id);
    if (idx === -1) throw new Error('Worker record not found');
    list[idx] = { ...list[idx], ...updates };
    saveHelpers(list);
    return list[idx];
  },

  async updateStatus(id: string, status: DomesticHelpStatus): Promise<DomesticHelper> {
    return this.update(id, { status });
  },

  async recordArrival(id: string, gateName = 'Main Gate 1', verifiedBy = 'Security Gate'): Promise<DomesticHelper> {
    const list = loadHelpers();
    const idx = list.findIndex((h) => h.id === id);
    if (idx === -1) throw new Error('Worker record not found');
    const helper = list[idx];

    if (this.isExpired(helper)) {
      throw new Error('Pass expired: Cannot mark entry until resident renews validity.');
    }
    if (helper.status !== 'ACTIVE') {
      throw new Error(`Access blocked: Worker registration is ${helper.status}.`);
    }
    if (helper.currentlyInside) {
      throw new Error('Worker is already marked inside.');
    }

    helper.currentlyInside = true;
    saveHelpers(list);

    const logs = loadLogs();
    logs.unshift({
      id: `dhl-${Date.now().toString(36)}`,
      helperId: helper.id,
      helperName: helper.fullName,
      flatNumber: helper.flatNumber,
      gateName,
      entryTime: new Date().toISOString(),
      exitTime: null,
      verifiedBy,
    });
    saveLogs(logs);

    await notificationDemoService.pushNotification({
      type: 'DOMESTIC_HELP',
      title: 'Domestic Staff Arrived',
      message: `${helper.fullName} (${helper.category}) entered via ${gateName} for ${helper.flatNumber}.`,
      navTarget: 'domestic-help',
      entityId: helper.id,
      targetRoles: ['RESIDENT'],
      targetFlat: helper.flatNumber,
    });

    return helper;
  },

  async recordDeparture(id: string): Promise<DomesticHelper> {
    const list = loadHelpers();
    const idx = list.findIndex((h) => h.id === id);
    if (idx === -1) throw new Error('Worker record not found');
    list[idx].currentlyInside = false;
    saveHelpers(list);

    const logs = loadLogs();
    const openLog = logs.find((l) => l.helperId === id && !l.exitTime);
    if (openLog) {
      openLog.exitTime = new Date().toISOString();
      saveLogs(logs);
    }

    return list[idx];
  },

  reset(): void {
    localStorage.setItem(HELPERS_KEY, JSON.stringify(DEMO_HELPERS));
    localStorage.setItem(LOGS_KEY, JSON.stringify(DEMO_LOGS));
  },
};
