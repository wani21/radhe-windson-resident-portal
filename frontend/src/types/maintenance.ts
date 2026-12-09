export type MaintenanceBillStatus = 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE';
export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'UPI' | 'CHEQUE' | 'ONLINE';

export interface MaintenanceBill {
  id: string;
  billNumber: string;
  buildingName: string;
  flatNumber: string;
  residentName: string;
  billingMonth: string; // e.g. "2026-10"
  billingPeriod: string; // "October 2026"
  dueDate: string;
  baseAmount: number;
  additionalCharges: number;
  lateFee: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: MaintenanceBillStatus;
  payments: Payment[];
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  billId: string;
  amount: number;
  method: PaymentMethod;
  referenceNumber?: string;
  paidOn: string;
  note?: string;
  receiptNumber: string;
}

