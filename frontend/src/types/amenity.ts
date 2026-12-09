export type AmenityStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
export type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface Amenity {
  id: string;
  name: string;
  description: string;
  capacity: number;
  location: string;
  timings: string;
  bookingSlotHours: number;
  depositAmount: number;
  status: AmenityStatus;
  imageUrl?: string;
  rules: string[];
}

export interface AmenityBooking {
  id: string;
  amenityId: string;
  amenityName: string;
  residentName: string;
  flatNumber: string;
  buildingName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  attendees: number;
  status: BookingStatus;
  depositPaid: boolean;
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

