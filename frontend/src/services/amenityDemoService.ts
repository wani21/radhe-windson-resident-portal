import { Amenity, AmenityBooking, BookingStatus } from '../types/amenity';
import { notificationDemoService } from './notificationDemoService';

const AMENITY_KEY = 'rw_amenity_data_v2';
const BOOKING_KEY = 'rw_booking_demo_data_v2';

const DEMO_AMENITIES: Amenity[] = [
  {
    id: 'am-001',
    name: 'Clubhouse & Party Hall',
    description: 'Spacious air-conditioned hall suitable for parties, meetings, and cultural events. Equipped with projector, sound system, and seating for 100.',
    capacity: 100,
    location: 'Ground Floor, Central Block',
    timings: '8:00 AM – 11:00 PM',
    bookingSlotHours: 4,
    depositAmount: 5000,
    status: 'ACTIVE',
    rules: ['No outside catering without prior approval', 'Deposit refunded after inspection', 'Music must stop by 10:30 PM', 'Responsible for cleanup'],
  },
  {
    id: 'am-002',
    name: 'Swimming Pool',
    description: 'Olympic-size swimming pool with separate children\'s pool. Lifeguard on duty during all hours.',
    capacity: 30,
    location: 'Recreation Zone, East Side',
    timings: '6:00 AM – 8:00 PM',
    bookingSlotHours: 1,
    depositAmount: 0,
    status: 'ACTIVE',
    rules: ['Swimming attire mandatory', 'No food or beverages inside pool area', 'Children must be accompanied by an adult', 'No running around pool'],
  },
  {
    id: 'am-003',
    name: 'Gymnasium',
    description: 'Fully equipped gym with cardio machines, free weights, and yoga area. Professional trainer available on request.',
    capacity: 15,
    location: 'Ground Floor, Wing A Annexe',
    timings: '5:30 AM – 10:00 PM',
    bookingSlotHours: 1,
    depositAmount: 0,
    status: 'ACTIVE',
    rules: ['Gym attire and sports shoes mandatory', 'Wipe equipment after use', 'No outside trainers without permission'],
  },
  {
    id: 'am-004',
    name: 'Multipurpose Sports Court',
    description: 'Floodlit court for badminton, basketball, and volleyball. Equipment available on request at reception.',
    capacity: 20,
    location: 'Open Area, North Block',
    timings: '6:00 AM – 10:00 PM',
    bookingSlotHours: 1,
    depositAmount: 500,
    status: 'ACTIVE',
    rules: ['Sports shoes mandatory on court', 'Book at least 2 hours in advance', 'Each resident can book max 2 slots per week'],
  },
  {
    id: 'am-005',
    name: 'Guest Parking',
    description: 'Covered guest parking area with 20 slots. Available for visiting guests and overnight guests of residents.',
    capacity: 20,
    location: 'Basement Level, Entry Gate',
    timings: '24 hours',
    bookingSlotHours: 24,
    depositAmount: 0,
    status: 'ACTIVE',
    rules: ['Maximum stay: 48 hours', 'Vehicle details must be registered at gate', 'No commercial vehicles'],
  },
  {
    id: 'am-006',
    name: 'Community Terrace Garden',
    description: 'Rooftop garden with seating, pergola, and BBQ area. Perfect for small gatherings and sunset evenings.',
    capacity: 25,
    location: 'Terrace, Central Block',
    timings: '5:00 PM – 10:00 PM',
    bookingSlotHours: 2,
    depositAmount: 1000,
    status: 'MAINTENANCE',
    rules: ['No smoking', 'BBQ only in designated area', 'No glass items', 'Must leave by 10:00 PM'],
  },
];

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const daysLater = (d: number) => new Date(now.getTime() + d * 86400000).toISOString().split('T')[0];

const DEMO_BOOKINGS: AmenityBooking[] = [
  {
    id: 'bk-001', amenityId: 'am-001', amenityName: 'Clubhouse & Party Hall',
    residentName: 'Rajesh Patel', flatNumber: 'A-101', buildingName: 'Wing A',
    date: daysLater(5), startTime: '06:00 PM', endTime: '10:00 PM',
    purpose: 'Birthday celebration for daughter', attendees: 60,
    status: 'APPROVED', depositPaid: true,
    createdAt: daysAgo(3), updatedAt: daysAgo(2),
  },
  {
    id: 'bk-002', amenityId: 'am-004', amenityName: 'Multipurpose Sports Court',
    residentName: 'Arvind Nair', flatNumber: 'C-201', buildingName: 'Wing C',
    date: daysLater(1), startTime: '07:00 AM', endTime: '08:00 AM',
    purpose: 'Badminton — Morning game', attendees: 4,
    status: 'PENDING', depositPaid: false,
    createdAt: daysAgo(1), updatedAt: daysAgo(1),
  },
  {
    id: 'bk-003', amenityId: 'am-001', amenityName: 'Clubhouse & Party Hall',
    residentName: 'Sunita Sharma', flatNumber: 'B-201', buildingName: 'Wing B',
    date: daysLater(10), startTime: '10:00 AM', endTime: '02:00 PM',
    purpose: 'Society committee meeting', attendees: 20,
    status: 'APPROVED', depositPaid: true,
    createdAt: daysAgo(5), updatedAt: daysAgo(4),
  },
  {
    id: 'bk-004', amenityId: 'am-002', amenityName: 'Swimming Pool',
    residentName: 'Priya Desai', flatNumber: 'D-301', buildingName: 'Wing D',
    date: daysLater(2), startTime: '06:00 AM', endTime: '07:00 AM',
    purpose: 'Morning swim session', attendees: 2,
    status: 'APPROVED', depositPaid: false,
    createdAt: daysAgo(2), updatedAt: daysAgo(1),
  },
  {
    id: 'bk-005', amenityId: 'am-004', amenityName: 'Multipurpose Sports Court',
    residentName: 'Nikhil Mehta', flatNumber: 'B-102', buildingName: 'Wing B',
    date: daysLater(3), startTime: '07:00 PM', endTime: '08:00 PM',
    purpose: 'Basketball practice', attendees: 8,
    status: 'PENDING', depositPaid: false,
    createdAt: daysAgo(1), updatedAt: daysAgo(1),
  },
  {
    id: 'bk-006', amenityId: 'am-001', amenityName: 'Clubhouse & Party Hall',
    residentName: 'Hema Iyer', flatNumber: 'A-401', buildingName: 'Wing A',
    date: daysLater(-10), startTime: '06:00 PM', endTime: '10:00 PM',
    purpose: 'Wedding anniversary dinner', attendees: 40,
    status: 'COMPLETED', depositPaid: true,
    createdAt: daysAgo(15), updatedAt: daysAgo(10),
  },
  {
    id: 'bk-007', amenityId: 'am-004', amenityName: 'Multipurpose Sports Court',
    residentName: 'Vikram Mehta', flatNumber: 'A-402', buildingName: 'Wing A',
    date: daysLater(4), startTime: '06:00 PM', endTime: '07:00 PM',
    purpose: 'Evening Badminton Doubles', attendees: 4,
    status: 'APPROVED', depositPaid: true,
    createdAt: daysAgo(2), updatedAt: daysAgo(1),
  },
];

function loadAmenities(): Amenity[] {
  try {
    const raw = localStorage.getItem(AMENITY_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  localStorage.setItem(AMENITY_KEY, JSON.stringify(DEMO_AMENITIES));
  return [...DEMO_AMENITIES];
}

function loadBookings(): AmenityBooking[] {
  try {
    const raw = localStorage.getItem(BOOKING_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  localStorage.setItem(BOOKING_KEY, JSON.stringify(DEMO_BOOKINGS));
  return [...DEMO_BOOKINGS];
}

function saveBookings(data: AmenityBooking[]): void {
  localStorage.setItem(BOOKING_KEY, JSON.stringify(data));
}

function genId(): string {
  return `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const amenityDemoService = {
  isDemoMode: true,

  async getAmenities(): Promise<Amenity[]> {
    return loadAmenities();
  },

  async getBookings(filters?: { status?: BookingStatus; amenityId?: string }): Promise<AmenityBooking[]> {
    let data = loadBookings();
    if (filters?.status) data = data.filter(b => b.status === filters.status);
    if (filters?.amenityId) data = data.filter(b => b.amenityId === filters.amenityId);
    return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  async createBooking(data: Omit<AmenityBooking, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<AmenityBooking> {
    const list = loadBookings();
    // Check conflicts
    const conflict = list.find(b =>
      b.amenityId === data.amenityId &&
      b.date === data.date &&
      b.status !== 'CANCELLED' && b.status !== 'REJECTED' &&
      ((data.startTime >= b.startTime && data.startTime < b.endTime) ||
       (data.endTime > b.startTime && data.endTime <= b.endTime))
    );
    if (conflict) throw new Error('Time slot not available. Please choose a different time.');
    const newBooking: AmenityBooking = {
      ...data, id: genId(), status: 'PENDING',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    list.unshift(newBooking);
    saveBookings(list);
    return newBooking;
  },

  async updateStatus(id: string, status: BookingStatus, reason?: string): Promise<AmenityBooking> {
    const list = loadBookings();
    const idx = list.findIndex(b => b.id === id);
    if (idx === -1) throw new Error('Booking not found');
    list[idx].status = status;
    list[idx].updatedAt = new Date().toISOString();
    if (reason) list[idx].rejectionReason = reason;
    saveBookings(list);

    await notificationDemoService.pushNotification({
      type: 'AMENITY',
      title: `Facility Booking ${status}`,
      message: `${list[idx].amenityName} booking for ${list[idx].date} is now ${status}.`,
      navTarget: 'my-bookings',
      entityId: list[idx].id,
      targetRoles: ['RESIDENT'],
      targetFlat: list[idx].flatNumber,
    });

    return list[idx];
  },

  async getStats() {
    const bookings = loadBookings();
    const amenities = loadAmenities();
    return {
      totalAmenities: amenities.length,
      activeAmenities: amenities.filter(a => a.status === 'ACTIVE').length,
      pendingBookings: bookings.filter(b => b.status === 'PENDING').length,
      approvedBookings: bookings.filter(b => b.status === 'APPROVED').length,
      totalBookings: bookings.length,
    };
  },

  reset() {
    localStorage.setItem(AMENITY_KEY, JSON.stringify(DEMO_AMENITIES));
    localStorage.setItem(BOOKING_KEY, JSON.stringify(DEMO_BOOKINGS));
  },
};

