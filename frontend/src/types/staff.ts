export type StaffRole = 'SECURITY' | 'HOUSEKEEPING' | 'MAINTENANCE_STAFF' | 'SOCIETY_MANAGER' | 'GARDENING' | 'ELECTRICIAN' | 'PLUMBER';
export type EmploymentStatus = 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
export type ShiftType = 'MORNING' | 'AFTERNOON' | 'NIGHT' | 'FLEXIBLE';

export interface Staff {
  id: string;
  fullName: string;
  employeeId: string;
  role: StaffRole;
  phone: string;
  email?: string;
  assignedBuilding?: string;
  shift: ShiftType;
  shiftTime: string;
  employmentStatus: EmploymentStatus;
  joiningDate: string;
  monthlySalary: number;
  address?: string;
  emergencyContact?: string;
  createdAt: string;
  updatedAt: string;
}

