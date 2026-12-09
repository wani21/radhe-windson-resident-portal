import { EmploymentStatus, ShiftType, Staff, StaffRole } from '../types/staff';

const STORAGE_KEY = 'rw_staff_demo_data';

const DEMO_STAFF: Staff[] = [
  {
    id: 'stf-001',
    fullName: 'Rameshwar Singh',
    employeeId: 'RW-SEC-01',
    role: 'SECURITY',
    phone: '+91 98250 11442',
    email: 'rameshwar.sec@radhewindson.org',
    assignedBuilding: 'Main Gate 1',
    shift: 'MORNING',
    shiftTime: '06:00 AM – 02:00 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2023-04-10',
    monthlySalary: 18500,
    emergencyContact: '+91 97241 88320 (Brother)',
    address: 'Sector 24, Gandhinagar',
    createdAt: '2023-04-10T09:00:00.000Z',
    updatedAt: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 'stf-002',
    fullName: 'Dharmendra Yadav',
    employeeId: 'RW-SEC-02',
    role: 'SECURITY',
    phone: '+91 98980 44221',
    email: 'dharmendra.sec@radhewindson.org',
    assignedBuilding: 'Gate 2 (Rear Entrance)',
    shift: 'NIGHT',
    shiftTime: '10:00 PM – 06:00 AM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2023-06-01',
    monthlySalary: 19500,
    emergencyContact: '+91 98980 99912 (Spouse)',
    address: 'Kudasan, Gandhinagar',
    createdAt: '2023-06-01T09:00:00.000Z',
    updatedAt: '2026-02-10T10:00:00.000Z',
  },
  {
    id: 'stf-003',
    fullName: 'Maheshbhai Vaghela',
    employeeId: 'RW-HK-01',
    role: 'HOUSEKEEPING',
    phone: '+91 99042 33118',
    assignedBuilding: 'Wing A & Wing B',
    shift: 'MORNING',
    shiftTime: '07:00 AM – 03:00 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2022-11-15',
    monthlySalary: 16000,
    emergencyContact: '+91 99042 11002 (Wife)',
    address: 'Sector 7, Gandhinagar',
    createdAt: '2022-11-15T09:00:00.000Z',
    updatedAt: '2026-01-05T10:00:00.000Z',
  },
  {
    id: 'stf-004',
    fullName: 'Bharatbhai Solanki',
    employeeId: 'RW-MNT-01',
    role: 'PLUMBER',
    phone: '+91 97123 55099',
    assignedBuilding: 'Society Wide (All Wings)',
    shift: 'FLEXIBLE',
    shiftTime: '09:00 AM – 06:00 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2023-01-10',
    monthlySalary: 22000,
    emergencyContact: '+91 97123 88122 (Son)',
    address: 'Randesan, Gandhinagar',
    createdAt: '2023-01-10T09:00:00.000Z',
    updatedAt: '2026-02-20T10:00:00.000Z',
  },
  {
    id: 'stf-005',
    fullName: 'Prakash M. Panchal',
    employeeId: 'RW-MNT-02',
    role: 'ELECTRICIAN',
    phone: '+91 96011 22847',
    assignedBuilding: 'Society Wide (Substation & Transformers)',
    shift: 'MORNING',
    shiftTime: '08:30 AM – 05:30 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2022-09-01',
    monthlySalary: 23500,
    emergencyContact: '+91 96011 77123 (Brother)',
    address: 'Sargasan, Gandhinagar',
    createdAt: '2022-09-01T09:00:00.000Z',
    updatedAt: '2026-02-15T10:00:00.000Z',
  },
  {
    id: 'stf-006',
    fullName: 'Jayanti Patel',
    employeeId: 'RW-MGR-01',
    role: 'SOCIETY_MANAGER',
    phone: '+91 94260 88990',
    email: 'estate.manager@radhewindson.org',
    assignedBuilding: 'Administrative Estate Office',
    shift: 'MORNING',
    shiftTime: '09:30 AM – 06:30 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2021-08-01',
    monthlySalary: 38000,
    emergencyContact: '+91 94260 11223 (Spouse)',
    address: 'Sector 2, Gandhinagar',
    createdAt: '2021-08-01T09:00:00.000Z',
    updatedAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'stf-007',
    fullName: 'Shantaben Parmar',
    employeeId: 'RW-HK-02',
    role: 'HOUSEKEEPING',
    phone: '+91 98791 66201',
    assignedBuilding: 'Wing C & Wing D',
    shift: 'AFTERNOON',
    shiftTime: '11:00 AM – 07:00 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2023-08-20',
    monthlySalary: 15500,
    emergencyContact: '+91 98791 00213 (Husband)',
    address: 'Pethapur, Gandhinagar',
    createdAt: '2023-08-20T09:00:00.000Z',
    updatedAt: '2026-01-20T10:00:00.000Z',
  },
  {
    id: 'stf-008',
    fullName: 'Mohan Ram Mali',
    employeeId: 'RW-GD-01',
    role: 'GARDENING',
    phone: '+91 95580 77312',
    assignedBuilding: 'Central Landscape & North Lawn',
    shift: 'MORNING',
    shiftTime: '06:30 AM – 02:30 PM',
    employmentStatus: 'ACTIVE',
    joiningDate: '2022-03-15',
    monthlySalary: 16500,
    emergencyContact: '+91 95580 11990 (Son)',
    address: 'Bhat, Gandhinagar',
    createdAt: '2022-03-15T09:00:00.000Z',
    updatedAt: '2026-02-18T10:00:00.000Z',
  },
];

function load(): Staff[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_STAFF));
  return [...DEMO_STAFF];
}

function save(data: Staff[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function genId(): string {
  return `stf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const staffDemoService = {
  isDemoMode: true,

  async getAll(filters?: {
    role?: StaffRole;
    status?: EmploymentStatus;
    shift?: ShiftType;
    search?: string;
  }): Promise<Staff[]> {
    let data = load();
    if (filters?.role) data = data.filter((s) => s.role === filters.role);
    if (filters?.status) data = data.filter((s) => s.employmentStatus === filters.status);
    if (filters?.shift) data = data.filter((s) => s.shift === filters.shift);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.employeeId.toLowerCase().includes(q) ||
          s.phone.includes(q) ||
          (s.assignedBuilding && s.assignedBuilding.toLowerCase().includes(q))
      );
    }
    return data;
  },

  async getById(id: string): Promise<Staff | undefined> {
    return load().find((s) => s.id === id);
  },

  async create(data: Omit<Staff, 'id' | 'createdAt' | 'updatedAt'>): Promise<Staff> {
    const list = load();
    const newStaff: Staff = {
      ...data,
      id: genId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newStaff);
    save(list);
    return newStaff;
  },

  async update(id: string, data: Partial<Staff>): Promise<Staff> {
    const list = load();
    const idx = list.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Staff member not found');
    list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    save(list);
    return list[idx];
  },

  async updateStatus(id: string, status: EmploymentStatus): Promise<Staff> {
    return this.update(id, { employmentStatus: status });
  },

  async delete(id: string): Promise<void> {
    const list = load().filter((s) => s.id !== id);
    save(list);
  },

  async getStats() {
    const data = load();
    return {
      total: data.length,
      active: data.filter((s) => s.employmentStatus === 'ACTIVE').length,
      security: data.filter((s) => s.role === 'SECURITY').length,
      maintenance: data.filter((s) => s.role === 'MAINTENANCE_STAFF' || s.role === 'ELECTRICIAN' || s.role === 'PLUMBER').length,
      housekeeping: data.filter((s) => s.role === 'HOUSEKEEPING').length,
      onLeave: data.filter((s) => s.employmentStatus === 'ON_LEAVE').length,
    };
  },

  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_STAFF));
  },
};

