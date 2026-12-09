import { MaintenanceBill, MaintenanceBillStatus, Payment, PaymentMethod } from '../types/maintenance';

const BILL_KEY = 'rw_maintenance_demo_data_v2';
const PAYMENT_KEY = 'rw_payment_demo_data';

const now = new Date();
const monthsAgo = (m: number) => {
  const d = new Date(now);
  d.setMonth(d.getMonth() - m);
  return d;
};

const formatMonth = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const formatMonthLabel = (d: Date) => d.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

const isoDate = (d: Date) => d.toISOString();

const makeDate = (y: number, mo: number, day: number) => new Date(y, mo - 1, day).toISOString();

function genBill(
  id: string, billNo: string, building: string, flat: string, resident: string,
  monthOffset: number, base: number, addl: number, lateFee: number,
  paid: number, status: MaintenanceBillStatus
): MaintenanceBill {
  const monthDate = monthsAgo(monthOffset);
  const dueDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 10);
  const totalAmount = base + addl + lateFee;
  return {
    id, billNumber: billNo, buildingName: building, flatNumber: flat, residentName: resident,
    billingMonth: formatMonth(monthDate),
    billingPeriod: formatMonthLabel(monthDate),
    dueDate: isoDate(dueDate),
    baseAmount: base, additionalCharges: addl, lateFee, totalAmount,
    paidAmount: paid, outstandingAmount: totalAmount - paid,
    status, payments: [],
    createdAt: isoDate(monthDate),
    updatedAt: new Date().toISOString(),
  };
}

const DEMO_BILLS: MaintenanceBill[] = [
  genBill('b-001','RW-2026-001','Wing A','A-101','Rajesh Patel',1,2500,200,0,2700,'PAID'),
  genBill('b-002','RW-2026-002','Wing A','A-102','Mahesh Desai',1,2500,0,0,0,'OVERDUE'),
  genBill('b-003','RW-2026-003','Wing A','A-201','Hema Iyer',1,2500,350,0,2850,'PAID'),
  genBill('b-004','RW-2026-004','Wing A','A-202','Priya Patel',1,2500,0,0,1500,'PARTIALLY_PAID'),
  genBill('b-005','RW-2026-005','Wing B','B-101','Sunita Sharma',1,2800,0,0,0,'ISSUED'),
  genBill('b-006','RW-2026-006','Wing B','B-102','Arvind Nair',1,2800,500,0,3300,'PAID'),
  genBill('b-007','RW-2026-007','Wing B','B-201','Nikhil Desai',1,2800,0,250,0,'OVERDUE'),
  genBill('b-008','RW-2026-008','Wing B','B-301','Leela Krishnamurthy',1,2800,0,0,0,'ISSUED'),
  genBill('b-009','RW-2026-009','Wing C','C-101','Kavita Sharma',1,3000,200,0,3200,'PAID'),
  genBill('b-010','RW-2026-010','Wing C','C-102','Mukesh Pandya',1,3000,0,0,0,'ISSUED'),
  genBill('b-011','RW-2026-011','Wing D','D-101','Ramesh Joshi',1,2600,0,0,2600,'PAID'),
  genBill('b-012','RW-2026-012','Wing D','D-401','Rajan Mehta',1,2600,150,0,0,'OVERDUE'),
  genBill('b-019','RW-2026-019','Wing A','A-402','Vikram Mehta',0,2500,250,0,0,'ISSUED'),
  genBill('b-020','RW-2026-020','Wing A','A-402','Vikram Mehta',1,2500,200,0,2700,'PAID'),
  genBill('b-021','RW-2026-021','Wing A','A-402','Vikram Mehta',2,2500,0,0,2500,'PAID'),
  // Previous month
  genBill('b-013','RW-2026-013','Wing A','A-101','Rajesh Patel',2,2500,200,0,2700,'PAID'),
  genBill('b-014','RW-2026-014','Wing A','A-102','Mahesh Desai',2,2500,0,0,2500,'PAID'),
  genBill('b-015','RW-2026-015','Wing B','B-101','Sunita Sharma',2,2800,0,0,2800,'PAID'),
  genBill('b-016','RW-2026-016','Wing B','B-201','Nikhil Desai',2,2800,0,0,2800,'PAID'),
  genBill('b-017','RW-2026-017','Wing C','C-101','Kavita Sharma',2,3000,0,0,3000,'PAID'),
  genBill('b-018','RW-2026-018','Wing D','D-101','Ramesh Joshi',2,2600,0,0,2600,'PAID'),
];

// Add demo payments to paid bills
DEMO_BILLS.forEach(bill => {
  if (bill.status === 'PAID' || bill.status === 'PARTIALLY_PAID') {
    bill.payments.push({
      id: `pay-${bill.id}`,
      billId: bill.id,
      amount: bill.paidAmount,
      method: ['UPI', 'BANK_TRANSFER', 'CASH'][Math.floor(Math.random() * 3)] as PaymentMethod,
      referenceNumber: `TXN${Math.floor(Math.random() * 900000 + 100000)}`,
      paidOn: new Date(new Date(bill.dueDate).getTime() - Math.random() * 7 * 86400000).toISOString(),
      receiptNumber: `RCP-${bill.billNumber.replace('RW-','').replace('-','')}`,
    });
  }
});

function load(): MaintenanceBill[] {
  try {
    const raw = localStorage.getItem(BILL_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  localStorage.setItem(BILL_KEY, JSON.stringify(DEMO_BILLS));
  return [...DEMO_BILLS];
}

function save(data: MaintenanceBill[]): void {
  localStorage.setItem(BILL_KEY, JSON.stringify(data));
}

function genId(): string {
  return `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const maintenanceDemoService = {
  isDemoMode: true,

  async getAll(filters?: { status?: MaintenanceBillStatus; building?: string; month?: string }): Promise<MaintenanceBill[]> {
    let data = load();
    if (filters?.status) data = data.filter(b => b.status === filters.status);
    if (filters?.building) data = data.filter(b => b.buildingName === filters.building);
    if (filters?.month) data = data.filter(b => b.billingMonth === filters.month);
    return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getStats() {
    const data = load();
    const totalBilled = data.reduce((s, b) => s + b.totalAmount, 0);
    const collected = data.reduce((s, b) => s + b.paidAmount, 0);
    const outstanding = totalBilled - collected;
    return {
      totalBilled,
      collected,
      outstanding,
      overdueBills: data.filter(b => b.status === 'OVERDUE').length,
      paidBills: data.filter(b => b.status === 'PAID').length,
      issuedBills: data.filter(b => b.status === 'ISSUED').length,
      collectionRate: totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0,
      totalBills: data.length,
    };
  },

  async create(data: {
    buildingName: string; flatNumber: string; residentName: string;
    billingMonth: string; dueDate: string; baseAmount: number;
    additionalCharges?: number; lateFee?: number;
  }): Promise<MaintenanceBill> {
    const list = load();
    const addl = data.additionalCharges || 0;
    const lf = data.lateFee || 0;
    const total = data.baseAmount + addl + lf;
    const billNum = `RW-${new Date().getFullYear()}-${String(list.length + 1).padStart(3, '0')}`;
    const monthDate = new Date(data.billingMonth + '-01');
    const newBill: MaintenanceBill = {
      id: genId(), billNumber: billNum,
      buildingName: data.buildingName, flatNumber: data.flatNumber, residentName: data.residentName,
      billingMonth: data.billingMonth,
      billingPeriod: monthDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
      dueDate: data.dueDate,
      baseAmount: data.baseAmount, additionalCharges: addl, lateFee: lf,
      totalAmount: total, paidAmount: 0, outstandingAmount: total,
      status: 'ISSUED', payments: [],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    list.unshift(newBill);
    save(list);
    return newBill;
  },

  async recordPayment(
    billId: string,
    amount: number,
    method: PaymentMethod,
    referenceNumber?: string
  ): Promise<MaintenanceBill> {
    const list = load();
    const idx = list.findIndex(b => b.id === billId);
    if (idx === -1) throw new Error('Bill not found');
    const bill = list[idx];
    const payment: Payment = {
      id: genId(),
      billId,
      amount,
      method,
      referenceNumber,
      paidOn: new Date().toISOString(),
      receiptNumber: `RCP-${Date.now().toString(36).toUpperCase()}`,
    };
    bill.payments.push(payment);
    bill.paidAmount += amount;
    bill.outstandingAmount = Math.max(0, bill.totalAmount - bill.paidAmount);
    if (bill.outstandingAmount === 0) bill.status = 'PAID';
    else if (bill.paidAmount > 0) bill.status = 'PARTIALLY_PAID';
    bill.updatedAt = new Date().toISOString();
    save(list);
    return bill;
  },

  async getMonthlyCollectionChart() {
    const months = [5, 4, 3, 2, 1, 0].map(offset => {
      const d = monthsAgo(offset);
      return { key: formatMonth(d), label: d.toLocaleString('en-IN', { month: 'short' }) };
    });
    const bills = load();
    return months.map(({ key, label }) => {
      const monthBills = bills.filter(b => b.billingMonth === key);
      return {
        month: label,
        billed: monthBills.reduce((s, b) => s + b.totalAmount, 0),
        collected: monthBills.reduce((s, b) => s + b.paidAmount, 0),
      };
    });
  },

  reset() {
    localStorage.setItem(BILL_KEY, JSON.stringify(DEMO_BILLS));
  },
};

