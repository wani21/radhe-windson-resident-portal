export type VisitStatus = 'CHECKED_IN' | 'CHECKED_OUT' | 'PENDING_APPROVAL';

export interface Visitor {
  id: string;
  fullName: string;
  contactNumber: string;
  purposeOfVisit: string;
  buildingName: string;
  flatNumber: string;
  visitingResident: string;
  checkInTime: string;
  checkOutTime: string | null;
  status: VisitStatus;
  notes?: string;
}

export interface VisitorStats {
  totalToday: number;
  checkedIn: number;
  checkedOut: number;
  pendingApproval: number;
}
