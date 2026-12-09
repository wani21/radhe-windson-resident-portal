export type ComplaintStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'ON_HOLD' | 'RESOLVED' | 'CLOSED';
export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ComplaintCategory =
  | 'PLUMBING'
  | 'ELECTRICAL'
  | 'HOUSEKEEPING'
  | 'SECURITY'
  | 'LIFT'
  | 'PARKING'
  | 'NOISE'
  | 'INTERNET'
  | 'WATER_SUPPLY'
  | 'OTHER';

export interface ComplaintActivity {
  id: string;
  timestamp: string;
  action: string;
  note?: string;
  by: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  buildingName: string;
  flatNumber: string;
  reportedBy: string;
  assignedTo?: string;
  resolutionNotes?: string;
  attachmentCount: number;
  attachmentDataUrl?: string;
  activity: ComplaintActivity[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

