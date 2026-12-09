export type VisitStatus =
  | 'EXPECTED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'REJECTED'
  | 'CANCELLED';

export type VisitorCategory =
  | 'GUEST'
  | 'FOOD_DELIVERY'
  | 'COURIER'
  | 'CAB_DRIVER'
  | 'HOUSEKEEPING'
  | 'MAINTENANCE_TECHNICIAN'
  | 'DOMESTIC_HELP'
  | 'DELIVERY'
  | 'SERVICE'
  | 'CAB'
  | 'OTHER';

export interface Visitor {
  id: string;
  fullName: string;
  contactNumber: string;
  category?: VisitorCategory;
  purposeOfVisit: string;
  buildingName: string;
  flatNumber: string;
  visitingResident: string;
  vehicleNumber?: string;
  accompanyingCount?: number;
  passNumber?: string;
  visitReference?: string;
  photoId?: string | null;
  visitDate?: string;
  expectedArrivalTime?: string;
  expectedDepartureTime?: string;
  expectedDuration?: string;
  gateName?: string;
  checkInTime: string;
  checkOutTime: string | null;
  expectedTime?: string;
  requestedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedAt?: string;
  rejectedReason?: string;
  preApprovedByResident?: boolean;
  status: VisitStatus;
  notes?: string;
}

export interface VisitorStats {
  totalToday: number;
  checkedIn: number;
  checkedOut: number;
  pendingApproval: number;
  approved?: number;
  expected?: number;
}
