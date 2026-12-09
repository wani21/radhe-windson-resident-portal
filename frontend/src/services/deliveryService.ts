import { notificationDemoService } from './notificationDemoService';

export type DeliveryCategory =
  | 'COURIER'
  | 'FOOD_DELIVERY'
  | 'GROCERY'
  | 'MEDICINE'
  | 'LAUNDRY'
  | 'OTHER';

export type DeliveryStatus =
  | 'PENDING_DECISION'
  | 'DELIVERED_DIRECT'
  | 'LEFT_AT_RECEPTION'
  | 'RESIDENT_UNAVAILABLE'
  | 'REJECTED';

export interface DeliveryRecord {
  id: string;
  courierCompany: string; // e.g. Amazon, Swiggy, Blue Dart, BigBasket
  deliveryPersonName: string;
  phone: string;
  category: DeliveryCategory;
  buildingName: string;
  flatNumber: string;
  residentName: string;
  packageDescription: string;
  photoId?: string | null;
  status: DeliveryStatus;
  residentInstruction?: 'ALLOW_DIRECT' | 'LEAVE_AT_RECEPTION' | 'DECLINE';
  arrivedAt: string;
  completedAt?: string | null;
  gateName: string;
  notes?: string;
}

export interface DeliveryPolicy {
  allowReceptionDropWithoutApproval: boolean;
  requirePhotoForCouriers: boolean;
  restrictLateNightDirectEntry: boolean;
}

const DELIVERY_KEY = 'rw_delivery_demo_data';
const POLICY_KEY = 'rw_delivery_policy_data';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60000).toISOString();

const DEMO_DELIVERIES: DeliveryRecord[] = [
  {
    id: 'del-001',
    courierCompany: 'Amazon Prime',
    deliveryPersonName: 'Rakesh Tiwari',
    phone: '+91 98254 11220',
    category: 'COURIER',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    residentName: 'Vikram Mehta',
    packageDescription: '2 Prepaid Parcels',
    photoId: 'photo-v001',
    status: 'PENDING_DECISION',
    arrivedAt: minsAgo(25),
    completedAt: null,
    gateName: 'Main Gate 1',
    notes: 'Awaiting resident preference: direct delivery or leave at reception',
  },
  {
    id: 'del-002',
    courierCompany: 'Zomato',
    deliveryPersonName: 'Sagar Solanki',
    phone: '+91 99130 55442',
    category: 'FOOD_DELIVERY',
    buildingName: 'Wing B',
    flatNumber: 'B-201',
    residentName: 'Nikhil Desai',
    packageDescription: 'Hot Food Order #4421',
    status: 'DELIVERED_DIRECT',
    residentInstruction: 'ALLOW_DIRECT',
    arrivedAt: minsAgo(90),
    completedAt: minsAgo(75),
    gateName: 'Main Gate 1',
  },
  {
    id: 'del-003',
    courierCompany: 'Blue Dart',
    deliveryPersonName: 'Kishore Jadeja',
    phone: '+91 97270 33119',
    category: 'COURIER',
    buildingName: 'Wing A',
    flatNumber: 'A-402',
    residentName: 'Vikram Mehta',
    packageDescription: 'Bank Envelope (Signed)',
    status: 'LEFT_AT_RECEPTION',
    residentInstruction: 'LEAVE_AT_RECEPTION',
    arrivedAt: minsAgo(240),
    completedAt: minsAgo(230),
    gateName: 'Main Gate 1',
    notes: 'Stored in Security Locker #B4 for pickup',
  },
  {
    id: 'del-004',
    courierCompany: 'Blinkit',
    deliveryPersonName: 'Manoj Parmar',
    phone: '+91 98791 77880',
    category: 'GROCERY',
    buildingName: 'Wing C',
    flatNumber: 'C-101',
    residentName: 'Kavita Sharma',
    packageDescription: '2 Grocery Bags',
    status: 'RESIDENT_UNAVAILABLE',
    arrivedAt: minsAgo(400),
    completedAt: minsAgo(390),
    gateName: 'Main Gate 2',
    notes: 'No answer on intercom after 2 attempts',
  },
];

const DEFAULT_POLICY: DeliveryPolicy = {
  allowReceptionDropWithoutApproval: false,
  requirePhotoForCouriers: true,
  restrictLateNightDirectEntry: true,
};

function load(): DeliveryRecord[] {
  try {
    const raw = localStorage.getItem(DELIVERY_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(DELIVERY_KEY, JSON.stringify(DEMO_DELIVERIES));
  return [...DEMO_DELIVERIES];
}

function save(data: DeliveryRecord[]): void {
  localStorage.setItem(DELIVERY_KEY, JSON.stringify(data));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rw:data-updated'));
  }
}

export const deliveryService = {
  isDemoMode: true,

  async getAll(filters?: { flatNumber?: string; status?: DeliveryStatus }): Promise<DeliveryRecord[]> {
    let list = load();
    if (filters?.flatNumber) {
      list = list.filter((d) => d.flatNumber.toUpperCase() === filters.flatNumber!.toUpperCase());
    }
    if (filters?.status) {
      list = list.filter((d) => d.status === filters.status);
    }
    return list.sort((a, b) => new Date(b.arrivedAt).getTime() - new Date(a.arrivedAt).getTime());
  },

  getPolicy(): DeliveryPolicy {
    try {
      const raw = localStorage.getItem(POLICY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { ...DEFAULT_POLICY };
  },

  updatePolicy(policy: DeliveryPolicy): DeliveryPolicy {
    localStorage.setItem(POLICY_KEY, JSON.stringify(policy));
    return policy;
  },

  async logDelivery(input: {
    courierCompany: string;
    deliveryPersonName: string;
    phone: string;
    category: DeliveryCategory;
    buildingName: string;
    flatNumber: string;
    residentName: string;
    packageDescription: string;
    photoId?: string | null;
    gateName?: string;
    notes?: string;
  }): Promise<DeliveryRecord> {
    const list = load();
    const record: DeliveryRecord = {
      id: `del-${Date.now().toString(36)}`,
      courierCompany: input.courierCompany.trim(),
      deliveryPersonName: input.deliveryPersonName.trim(),
      phone: input.phone.trim(),
      category: input.category,
      buildingName: input.buildingName,
      flatNumber: input.flatNumber.trim().toUpperCase(),
      residentName: input.residentName.trim(),
      packageDescription: input.packageDescription.trim(),
      photoId: input.photoId || null,
      status: 'PENDING_DECISION',
      arrivedAt: new Date().toISOString(),
      completedAt: null,
      gateName: input.gateName || 'Main Gate 1',
      notes: input.notes,
    };
    list.unshift(record);
    save(list);

    await notificationDemoService.pushNotification({
      type: 'DELIVERY',
      title: `${record.courierCompany} Delivery Arrived`,
      message: `${record.deliveryPersonName} (${record.packageDescription}) arrived for ${record.flatNumber}. Choose Direct Entry or Leave at Reception.`,
      navTarget: 'my-visitors',
      entityId: record.id,
      targetRoles: ['RESIDENT', 'SECURITY'],
      targetFlat: record.flatNumber,
    });

    return record;
  },

  async setResidentDecision(
    id: string,
    instruction: 'ALLOW_DIRECT' | 'LEAVE_AT_RECEPTION' | 'DECLINE'
  ): Promise<DeliveryRecord> {
    const list = load();
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Delivery not found');

    list[idx].residentInstruction = instruction;
    if (instruction === 'DECLINE') {
      list[idx].status = 'REJECTED';
      list[idx].completedAt = new Date().toISOString();
    } else if (instruction === 'LEAVE_AT_RECEPTION') {
      list[idx].status = 'LEFT_AT_RECEPTION';
      list[idx].completedAt = new Date().toISOString();
    } else {
      list[idx].status = 'DELIVERED_DIRECT';
      list[idx].completedAt = new Date().toISOString();
    }
    save(list);

    await notificationDemoService.pushNotification({
      type: 'DELIVERY',
      title: 'Delivery Instruction Updated',
      message: `Resident of ${list[idx].flatNumber} chose: ${instruction.replace(/_/g, ' ')} for ${list[idx].courierCompany}.`,
      navTarget: 'security',
      entityId: list[idx].id,
      targetRoles: ['SECURITY'],
    });

    return list[idx];
  },

  async updateOutcome(id: string, status: DeliveryStatus, notes?: string): Promise<DeliveryRecord> {
    const list = load();
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Delivery not found');
    list[idx].status = status;
    list[idx].completedAt = status !== 'PENDING_DECISION' ? new Date().toISOString() : null;
    if (notes) list[idx].notes = notes;
    save(list);
    return list[idx];
  },

  reset(): void {
    localStorage.setItem(DELIVERY_KEY, JSON.stringify(DEMO_DELIVERIES));
  },
};
