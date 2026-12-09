import { useState, useEffect, useCallback } from 'react';
import {
  IndianRupee, Plus, Search, Filter, CheckCircle2, AlertCircle, Loader2,
  Download, Printer, CreditCard, ArrowRight, X, Receipt, CheckCheck,
  Calendar, Layers, Clock, AlertTriangle, FileText,
} from 'lucide-react';
import { maintenanceDemoService } from '../../services/maintenanceDemoService';
import {
  MaintenanceBill, MaintenanceBillStatus, PaymentMethod, Payment
} from '../../types/maintenance';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const MaintenancePage = () => {
  const [bills, setBills] = useState<MaintenanceBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [buildingFilter, setBuildingFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [payingBill, setPayingBill] = useState<MaintenanceBill | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<MaintenanceBill | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Stats
  const [stats, setStats] = useState({
    totalBilled: 0,
    collected: 0,
    outstanding: 0,
    overdueBills: 0,
    paidBills: 0,
    issuedBills: 0,
    collectionRate: 0,
    totalBills: 0,
  });

  // Generate Bill Form states
  const [buildingName, setBuildingName] = useState('Wing A');
  const [flatNumber, setFlatNumber] = useState('');
  const [residentName, setResidentName] = useState('');
  const [billingMonth, setBillingMonth] = useState('2026-11');
  const [dueDate, setDueDate] = useState('2026-11-15');
  const [baseAmount, setBaseAmount] = useState<number>(2500);
  const [additionalCharges, setAdditionalCharges] = useState<number>(0);
  const [lateFee, setLateFee] = useState<number>(0);

  // Payment Form states
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payRef, setPayRef] = useState('');

  const fetchBillsAndStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, st] = await Promise.all([
        maintenanceDemoService.getAll({
          status: statusFilter !== 'ALL' ? (statusFilter as MaintenanceBillStatus) : undefined,
          building: buildingFilter !== 'ALL' ? buildingFilter : undefined,
        }),
        maintenanceDemoService.getStats(),
      ]);

      let filtered = list;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        filtered = list.filter(
          (b) =>
            b.billNumber.toLowerCase().includes(q) ||
            b.flatNumber.toLowerCase().includes(q) ||
            b.residentName.toLowerCase().includes(q) ||
            b.buildingName.toLowerCase().includes(q)
        );
      }
      setBills(filtered);
      setStats(st);
    } catch (err: any) {
      setError(err?.message || 'Failed to load maintenance billing records.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, buildingFilter, searchQuery]);

  useEffect(() => {
    fetchBillsAndStats();
  }, [fetchBillsAndStats]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleGenerateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flatNumber.trim() || !residentName.trim() || baseAmount <= 0) {
      setModalError('Please specify flat number, resident name, and valid base amount.');
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      const newBill = await maintenanceDemoService.create({
        buildingName,
        flatNumber: flatNumber.trim().toUpperCase(),
        residentName: residentName.trim(),
        billingMonth,
        dueDate,
        baseAmount: Number(baseAmount),
        additionalCharges: Number(additionalCharges),
        lateFee: Number(lateFee),
      });
      setShowGenerateModal(false);
      setFlatNumber('');
      setResidentName('');
      setAdditionalCharges(0);
      setSuccessMessage(`Maintenance invoice ${newBill.billNumber} generated successfully.`);
      await fetchBillsAndStats();
    } catch (err: any) {
      setModalError(err.message || 'Failed to generate bill.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openPaymentModal = (bill: MaintenanceBill) => {
    setPayingBill(bill);
    setPayAmount(bill.outstandingAmount);
    setPayMethod('UPI');
    setPayRef(`UPI-${Math.floor(100000 + Math.random() * 900000)}`);
    setModalError(null);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;
    if (payAmount <= 0 || payAmount > payingBill.outstandingAmount) {
      setModalError(`Payment amount must be between ₹1 and ₹${payingBill.outstandingAmount.toLocaleString('en-IN')}.`);
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      const updated = await maintenanceDemoService.recordPayment(
        payingBill.id,
        payAmount,
        payMethod,
        payRef.trim() || undefined
      );
      setPayingBill(null);
      setSelectedReceipt(updated);
      setSuccessMessage(`Payment of ₹${payAmount.toLocaleString('en-IN')} recorded. Receipt generated.`);
      await fetchBillsAndStats();
    } catch (err: any) {
      setModalError(err.message || 'Failed to record payment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Bill Number,Wing,Flat,Resident,Billing Period,Due Date,Billed Amount,Paid Amount,Outstanding Amount,Status\n' +
      bills
        .map(
          (b) =>
            `"${b.billNumber}","${b.buildingName}","${b.flatNumber}","${b.residentName}","${b.billingPeriod}","${b.dueDate}","${b.totalAmount}","${b.paidAmount}","${b.outstandingAmount}","${b.status}"`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Maintenance_Dues_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (s: MaintenanceBillStatus) => {
    switch (s) {
      case 'PAID':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PARTIALLY_PAID':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'OVERDUE':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'ISSUED':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'DRAFT':
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Maintenance Billing & Collections</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Society maintenance invoices, payment receipts, late surcharge reconciliation, and exportable ledger
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => {
              setModalError(null);
              setShowGenerateModal(true);
            }}
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Invoice</span>
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Financial Maintenance Subsystem"
        storageInfo="Stores society maintenance invoices, simulated receipts, and payment transactions in browser localStorage."
        onReset={() => {
          maintenanceDemoService.reset();
          fetchBillsAndStats();
          setSuccessMessage('Maintenance records restored to default demo data.');
        }}
      />

      {/* Feedback Alerts */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ─── Financial Performance Strip ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-400">Total Billed</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ₹{stats.totalBilled.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">{stats.totalBills} issued invoices</p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-emerald-700">Total Collected</p>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded">
              {stats.collectionRate}% Rate
            </span>
          </div>
          <p className="text-2xl font-bold text-emerald-800 mt-1">
            ₹{stats.collected.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-emerald-600 mt-0.5">{stats.paidBills} fully cleared</p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-sm">
          <p className="text-xs font-semibold text-amber-700">Total Outstanding</p>
          <p className="text-2xl font-bold text-amber-800 mt-1">
            ₹{stats.outstanding.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-amber-600 mt-0.5">Pending collection</p>
        </div>

        <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200 shadow-sm">
          <p className="text-xs font-semibold text-red-700">Overdue Invoices</p>
          <p className="text-2xl font-bold text-red-800 mt-1">{stats.overdueBills}</p>
          <p className="text-[10px] text-red-600 mt-0.5">Subject to late fee</p>
        </div>
      </div>

      {/* ─── Search & Filters Bar ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search invoice number, flat, resident..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Wings</option>
            <option value="Wing A">Wing A</option>
            <option value="Wing B">Wing B</option>
            <option value="Wing C">Wing C</option>
            <option value="Wing D">Wing D</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ISSUED">Issued (Pending)</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Paid in Full</option>
            <option value="OVERDUE">Overdue</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {bills.length} bills displayed
          </span>
        </div>
      </div>

      {/* ─── Invoices Table ─── */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Scanning maintenance ledger...</p>
        </div>
      ) : bills.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <IndianRupee className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No maintenance bills found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No bills match your current filters. Generate an invoice or adjust filters.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Invoice ID</th>
                  <th className="py-3 px-5">Unit / Resident</th>
                  <th className="py-3 px-5">Billing Period</th>
                  <th className="py-3 px-5">Due Date</th>
                  <th className="py-3 px-5">Billed (₹)</th>
                  <th className="py-3 px-5">Paid (₹)</th>
                  <th className="py-3 px-5">Outstanding (₹)</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {bills.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                      {b.billNumber}
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 font-mono">
                        {b.buildingName} • {b.flatNumber}
                      </div>
                      <div className="text-[11px] text-slate-500">{b.residentName}</div>
                    </td>

                    <td className="py-3.5 px-5 text-slate-700 font-medium">
                      {b.billingPeriod}
                    </td>

                    <td className="py-3.5 px-5 text-slate-600 font-mono text-[11px]">
                      {new Date(b.dueDate).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                      ₹{b.totalAmount.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3.5 px-5 font-mono text-emerald-700 font-semibold">
                      ₹{b.paidAmount.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                      ₹{b.outstandingAmount.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(b.status)}`}>
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {b.outstandingAmount > 0 && (
                          <button
                            onClick={() => openPaymentModal(b)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-accent-600 hover:bg-accent-700 rounded-lg shadow-sm transition-colors flex items-center gap-1"
                          >
                            <CreditCard className="w-3 h-3" />
                            <span>Pay</span>
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedReceipt(b)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                          title="View Invoice & Receipts"
                        >
                          <Receipt className="w-3.5 h-3.5 text-accent-700" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── Modal: Generate Invoice ─── */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Generate Maintenance Invoice</h3>
              </div>
              <button onClick={() => setShowGenerateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleGenerateBill} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Building Wing *</label>
                  <select
                    value={buildingName}
                    onChange={(e) => setBuildingName(e.target.value)}
                    className="form-input text-xs"
                  >
                    <option value="Wing A">Wing A</option>
                    <option value="Wing B">Wing B</option>
                    <option value="Wing C">Wing C</option>
                    <option value="Wing D">Wing D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Unit ID *</label>
                  <input
                    type="text"
                    placeholder="e.g. A-101"
                    value={flatNumber}
                    onChange={(e) => setFlatNumber(e.target.value.toUpperCase())}
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Resident Full Name *</label>
                <input
                  type="text"
                  placeholder="Primary bill recipient"
                  value={residentName}
                  onChange={(e) => setResidentName(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Billing Month *</label>
                  <input
                    type="month"
                    value={billingMonth}
                    onChange={(e) => setBillingMonth(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Due Date *</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Base Charge (₹)</label>
                  <input
                    type="number"
                    min="100"
                    value={baseAmount}
                    onChange={(e) => setBaseAmount(Number(e.target.value))}
                    className="form-input text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Additional (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={additionalCharges}
                    onChange={(e) => setAdditionalCharges(Number(e.target.value))}
                    className="form-input text-xs font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Late Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={lateFee}
                    onChange={(e) => setLateFee(Number(e.target.value))}
                    className="form-input text-xs font-mono bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-accent-50 text-accent-900 border border-accent-200 text-xs">
                <span className="font-semibold">Total Payable Amount:</span>
                <span className="text-base font-bold font-mono">
                  ₹{(Number(baseAmount) + Number(additionalCharges) + Number(lateFee)).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary text-xs py-2 px-5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Issue Invoice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Record Payment (Simulated Demo Payment Workflow) ─── */}
      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Record Payment — {payingBill.billNumber}
                </h3>
              </div>
              <button onClick={() => setPayingBill(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Simulate resident payment collection for <span className="font-bold text-slate-900">{payingBill.flatNumber}</span>.
              This records a local receipt voucher.
            </p>

            {modalError && (
              <div className="p-3 mb-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Amount (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={payingBill.outstandingAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="form-input text-xs font-mono text-base font-bold text-slate-900"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Total outstanding on invoice: ₹{payingBill.outstandingAmount.toLocaleString('en-IN')}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method *</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="form-input text-xs"
                >
                  <option value="UPI">UPI (Google Pay, PhonePe, Paytm)</option>
                  <option value="BANK_TRANSFER">Direct NEFT / RTGS Transfer</option>
                  <option value="CHEQUE">Bank Cheque</option>
                  <option value="CASH">Cash Office Collection</option>
                  <option value="ONLINE">Society Payment Gateway</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Transaction Ref / Cheque No.</label>
                <input
                  type="text"
                  placeholder="e.g. UPI-998822 or CHQ-10492"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="form-input text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingBill(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary text-xs py-2 px-5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Record & Print Receipt</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Official Receipt Voucher Display ─── */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900">RADHE WINDSON RESIDENTIAL ERP INVOICE</span>
              <button onClick={() => setSelectedReceipt(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-5 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Maintenance Invoice</h3>
                  <p className="font-mono text-slate-500 text-[11px]">{selectedReceipt.billNumber}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(selectedReceipt.status)}`}>
                  {selectedReceipt.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-slate-400 block text-[10px]">Unit ID:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {selectedReceipt.buildingName} • {selectedReceipt.flatNumber}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Resident:</span>
                  <span className="font-bold text-slate-800">{selectedReceipt.residentName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Period:</span>
                  <span className="font-medium text-slate-800">{selectedReceipt.billingPeriod}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Due Date:</span>
                  <span className="font-mono text-slate-800">{new Date(selectedReceipt.dueDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200/60">
                <div className="flex justify-between">
                  <span className="text-slate-500">Base Maintenance:</span>
                  <span className="font-mono font-semibold">₹{selectedReceipt.baseAmount.toLocaleString('en-IN')}</span>
                </div>
                {selectedReceipt.additionalCharges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sinking / Amenity Charges:</span>
                    <span className="font-mono font-semibold">₹{selectedReceipt.additionalCharges.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {selectedReceipt.lateFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Late Surcharge:</span>
                    <span className="font-mono font-semibold text-red-600">₹{selectedReceipt.lateFee.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-slate-900">
                  <span>Total Billed:</span>
                  <span className="font-mono">₹{selectedReceipt.totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Amount Paid:</span>
                  <span className="font-mono">₹{selectedReceipt.paidAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold">
                  <span>Remaining Balance:</span>
                  <span className="font-mono">₹{selectedReceipt.outstandingAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Payments History */}
              {selectedReceipt.payments.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60">
                  <p className="font-bold text-[11px] text-slate-800 mb-1">Payment Receipts Recorded:</p>
                  {selectedReceipt.payments.map((p) => (
                    <div key={p.id} className="text-[10px] text-slate-500 flex justify-between py-0.5">
                      <span>{p.receiptNumber} ({p.method})</span>
                      <span className="font-mono font-bold text-emerald-700">₹{p.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="btn-secondary text-xs py-2 w-full flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print Official Voucher</span>
              </button>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="btn-primary text-xs py-2 w-full"
              >
                Close
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-2.5">
              Simulated society accounting voucher • Demo Mode
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

