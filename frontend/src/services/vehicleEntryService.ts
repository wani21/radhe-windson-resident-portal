import { notificationDemoService } from './notificationDemoService';

export type VehicleType = 'CAR' | 'TWO_WHEELER' | 'DELIVERY_VAN' | 'COMMERCIAL' | 'SUV';
export type VehicleOwnerType = 'RESIDENT' | 'VISITOR' | 'DELIVERY' | 'UNREGISTERED';

export interface VehicleEntry {
  id: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  modelName: string;
  ownerType: VehicleOwnerType;
  driverName: string;
  buildingName: string;
  flatNumber: string;
  parkingSlot: string;
  entryTime: string;
  exitTime: string | null;
  status: 'INSIDE' | 'EXITED';
  flaggedUnregistered?: boolean;
  notes?: string;
}

const VEHICLE_KEY = 'rw_vehicle_entry_v1';
const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

const DEMO_VEHICLES: VehicleEntry[] = [
  {
    id: 'veh-001',
    vehicleNumber: 'GJ-01-VM-4020',
    vehicleType: 'SUV',
    modelName: 'Hyundai Creta (White)',
    ownerType: 'RESIDENT',
    driverName: 'Vikram Mehta',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    parkingSlot: 'P-A402',
    entryTime: minsAgo(320),
    exitTime: null,
    status: 'INSIDE',
  },
  {
    id: 'veh-002',
    vehicleNumber: 'GJ-18-BQ-9988',
    vehicleType: 'CAR',
    modelName: 'Maruti Baleno (Blue)',
    ownerType: 'VISITOR',
    driverName: 'Priya Sharma',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    parkingSlot: 'Visitor G-04',
    entryTime: minsAgo(45),
    exitTime: null,
    status: 'INSIDE',
  },
  {
    id: 'veh-003',
    vehicleNumber: 'GJ-01-AB-1234',
    vehicleType: 'TWO_WHEELER',
    modelName: 'Honda Activa',
    ownerType: 'DELIVERY',
    driverName: 'Amit Kumar (Amazon)',
    buildingName: 'Wing A',
    flatNumber: 'A-101',
    parkingSlot: 'Delivery Zone D-2',
    entryTime: minsAgo(120),
    exitTime: null,
    status: 'INSIDE',
  },
  {
    id: 'veh-004',
    vehicleNumber: 'GJ-01-XX-0099',
    vehicleType: 'CAR',
    modelName: 'Black Sedan',
    ownerType: 'UNREGISTERED',
    driverName: 'Unknown Driver',
    buildingName: 'Wing D',
    flatNumber: 'Visitor Zone',
    parkingSlot: 'Unassigned',
    entryTime: minsAgo(180),
    exitTime: null,
    status: 'INSIDE',
    flaggedUnregistered: true,
    notes: 'Alert: Vehicle parked beyond 2-hr visitor limit without flat confirmation',
  },
  {
    id: 'veh-005',
    vehicleNumber: 'GJ-01-RP-1010',
    vehicleType: 'CAR',
    modelName: 'Honda City (Silver)',
    ownerType: 'RESIDENT',
    driverName: 'Rajesh Patel',
    buildingName: 'Wing A',
    flatNumber: 'A-101',
    parkingSlot: 'P-A101',
    entryTime: minsAgo(500),
    exitTime: minsAgo(100),
    status: 'EXITED',
  },
];

function load(): VehicleEntry[] {
  try {
    const raw = localStorage.getItem(VEHICLE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(VEHICLE_KEY, JSON.stringify(DEMO_VEHICLES));
  return [...DEMO_VEHICLES];
}

function save(data: VehicleEntry[]): void {
  localStorage.setItem(VEHICLE_KEY, JSON.stringify(data));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('rw:data-updated'));
}

export const vehicleEntryService = {
  isDemoMode: true,

  async getAll(filters?: { ownerType?: VehicleOwnerType; status?: 'INSIDE' | 'EXITED'; flatNumber?: string; search?: string }): Promise<VehicleEntry[]> {
    let list = load();
    if (filters?.ownerType) list = list.filter((v) => v.ownerType === filters.ownerType);
    if (filters?.status) list = list.filter((v) => v.status === filters.status);
    if (filters?.flatNumber) list = list.filter((v) => v.flatNumber.toUpperCase() === filters.flatNumber!.toUpperCase());
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (v) =>
          v.vehicleNumber.toLowerCase().includes(q) ||
          v.driverName.toLowerCase().includes(q) ||
          v.flatNumber.toLowerCase().includes(q) ||
          v.parkingSlot.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime());
  },

  async logEntry(input: Omit<VehicleEntry, 'id' | 'entryTime' | 'exitTime' | 'status'>): Promise<VehicleEntry> {
    const list = load();
    const record: VehicleEntry = {
      ...input,
      id: `veh-${Date.now().toString(36)}`,
      vehicleNumber: input.vehicleNumber.toUpperCase().trim(),
      entryTime: new Date().toISOString(),
      exitTime: null,
      status: 'INSIDE',
      flaggedUnregistered: input.ownerType === 'UNREGISTERED',
    };
    list.unshift(record);
    save(list);

    if (record.flaggedUnregistered) {
      await notificationDemoService.pushNotification({
        type: 'SECURITY',
        title: 'Unregistered Vehicle Alert',
        message: `Unregistered vehicle ${record.vehicleNumber} logged at gate without flat permit.`,
        navTarget: 'vehicles',
        targetRoles: ['SECURITY', 'SOCIETY_ADMIN'],
      });
    }
    return record;
  },

  async logExit(id: string): Promise<VehicleEntry> {
    const list = load();
    const idx = list.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Vehicle entry not found');
    list[idx].status = 'EXITED';
    list[idx].exitTime = new Date().toISOString();
    save(list);
    return list[idx];
  },

  reset(): void {
    localStorage.setItem(VEHICLE_KEY, JSON.stringify(DEMO_VEHICLES));
  },
};
