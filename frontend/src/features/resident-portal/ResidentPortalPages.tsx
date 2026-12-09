import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AlertTriangle,
  Plus,
  RotateCcw,
  MessageSquare,
  Upload,
  X,
  IndianRupee,
  Printer,
  CheckCircle2,
  CreditCard,
  CalendarDays,
  Trash2,
  Megaphone,
  FolderOpen,
  Download,
  User,
  ShieldCheck,
  Save,
} from 'lucide-react';
import { useDemoRoleStore } from '../../store/demoRoleStore';
import { complaintDemoService } from '../../services/complaintDemoService';
import { maintenanceDemoService } from '../../services/maintenanceDemoService';
import { amenityDemoService } from '../../services/amenityDemoService';
import { noticeDemoService } from '../../services/noticeDemoService';
import { documentDemoService } from '../../services/documentDemoService';
import { Complaint, ComplaintCategory, ComplaintPriority } from '../../types/complaint';
import { MaintenanceBill, PaymentMethod } from '../../types/maintenance';
import { Amenity, AmenityBooking } from '../../types/amenity';
import { Notice } from '../../types/notice';
import { SocietyDocument } from '../../types/document';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

/* ═══════════════════════════════════════════════════════
   1. RESIDENT COMPLAINTS ("My Complaints")
   ═══════════════════════════════════════════════════════ */
export const ResidentComplaintsPage = () => {
  const { residentContext } = useDemoRoleStore();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [followUpNote, setFollowUpNote] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('PLUMBING');
  const [priority, setPriority] = useState<ComplaintPriority>('MEDIUM');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const data = await complaintDemoService.getAll({ flatNumber: residentContext.flatNumber });
    setComplaints(data);
    if (selected) {
      const updated = data.find((c) => c.id === selected.id);
      if (updated) setSelected(updated);
    }
  }, [residentContext.flatNumber, selected]);

  useEffect(() => {
    load();
    const h = () => load();
    window.addEventListener('rw:data-updated', h);
    return () => window.removeEventListener('rw:data-updated', h);
  }, [load]);

  const handleImageAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.readAsDataURL(f);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await complaintDemoService.create({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: 'OPEN',
      buildingName: residentContext.buildingName,
      flatNumber: residentContext.flatNumber,
      reportedBy: residentContext.fullName,
      attachmentDataUrl: imageUrl,
    });
    setShowCreate(false);
    setTitle('');
    setDescription('');
    setImageUrl(undefined);
    setMsg('Complaint raised and routed to Estate Management.');
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Complaints ({residentContext.flatNumber})</h1>
          <p className="text-xs text-slate-500">Raise issues, attach images, add follow-ups, or reopen resolved tickets</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary text-xs py-2.5 px-4 flex items-center gap-1.5 font-bold">
          <Plus className="w-4 h-4" />
          <span>Raise Complaint</span>
        </button>
      </div>

      <DemoModeBanner moduleName="Resident Helpdesk Sync" storageInfo="Updates from Admin or Maintenance Staff appear here immediately." />

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg(null)} className="font-bold">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {complaints.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
              No complaints filed for {residentContext.flatNumber}.
            </div>
          ) : (
            complaints.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelected(c)}
                className={`p-4 rounded-2xl border bg-white cursor-pointer transition-all ${
                  selected?.id === c.id ? 'border-accent-500 ring-1 ring-accent-500 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">{c.category}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.status === 'RESOLVED' || c.status === 'CLOSED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : c.status === 'IN_PROGRESS'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{c.title}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{c.description}</p>
                {c.assignedTo && (
                  <p className="text-[11px] text-emerald-700 font-semibold mt-2">Assigned Staff: {c.assignedTo}</p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm h-fit space-y-4">
          {!selected ? (
            <div className="text-center py-10 text-xs text-slate-400">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              Select a complaint to view timeline &amp; follow up.
            </div>
          ) : (
            <>
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-900 text-white">{selected.status}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-2">{selected.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{selected.description}</p>
                {selected.attachmentDataUrl && (
                  <img src={selected.attachmentDataUrl} alt="Complaint attachment" className="mt-2 rounded-xl max-h-40 object-cover border" />
                )}
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2">
                <h4 className="text-xs font-bold text-slate-800">Activity Timeline</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto text-[11px]">
                  {selected.activity.map((act) => (
                    <div key={act.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="flex justify-between font-semibold text-slate-800">
                        <span>{act.action}</span>
                        <span className="text-slate-400">{new Date(act.timestamp).toLocaleDateString()}</span>
                      </div>
                      {act.note && <p className="text-slate-600 mt-0.5">{act.note}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex gap-1.5">
                  <input
                    value={followUpNote}
                    onChange={(e) => setFollowUpNote(e.target.value)}
                    placeholder="Add follow-up note..."
                    className="form-input text-xs flex-1"
                  />
                  <button
                    onClick={async () => {
                      if (!followUpNote.trim()) return;
                      await complaintDemoService.addNote(selected.id, followUpNote.trim(), residentContext.fullName);
                      setFollowUpNote('');
                      load();
                    }}
                    className="btn-secondary text-xs px-3 flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Post</span>
                  </button>
                </div>

                {(selected.status === 'RESOLVED' || selected.status === 'CLOSED') && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <input
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      placeholder="Reason to reopen issue..."
                      className="form-input text-xs bg-white"
                    />
                    <button
                      onClick={async () => {
                        await complaintDemoService.reopen(selected.id, reopenReason || 'Issue persists', residentContext.fullName);
                        setReopenReason('');
                        setMsg('Complaint reopened.');
                        load();
                      }}
                      className="w-full py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reopen Complaint</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Raise Maintenance Complaint</h3>
              <button onClick={() => setShowCreate(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Subject *</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="form-input text-xs" required placeholder="Brief summary of problem" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as ComplaintCategory)} className="form-input text-xs">
                    <option value="PLUMBING">Plumbing</option>
                    <option value="ELECTRICAL">Electrical</option>
                    <option value="LIFT">Lift</option>
                    <option value="HOUSEKEEPING">Housekeeping</option>
                    <option value="PARKING">Parking</option>
                    <option value="WATER_SUPPLY">Water Supply</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value as ComplaintPriority)} className="form-input text-xs">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Description *</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="form-input text-xs" required />
              </div>
              <div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImageAttach} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary w-full py-2 flex items-center justify-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{imageUrl ? 'Photo Attached ✓' : 'Attach Image (Optional)'}</span>
                </button>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-5 font-bold">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   2. RESIDENT MAINTENANCE ("My Bills")
   ═══════════════════════════════════════════════════════ */
export const ResidentMaintenancePage = () => {
  const { residentContext } = useDemoRoleStore();
  const [bills, setBills] = useState<MaintenanceBill[]>([]);
  const [payingBill, setPayingBill] = useState<MaintenanceBill | null>(null);
  const [receiptBill, setReceiptBill] = useState<MaintenanceBill | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const all = await maintenanceDemoService.getAll();
    setBills(all.filter((b) => b.flatNumber.toUpperCase() === residentContext.flatNumber.toUpperCase()));
  }, [residentContext.flatNumber]);

  useEffect(() => {
    load();
  }, [load]);

  const totalDue = bills.reduce((s, b) => s + b.outstandingAmount, 0);
  const totalPaid = bills.reduce((s, b) => s + b.paidAmount, 0);

  const handleSimulatePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;
    await maintenanceDemoService.recordPayment(
      payingBill.id,
      payingBill.outstandingAmount,
      method,
      `SIM-${Date.now().toString(36).toUpperCase()}`
    );
    setMsg(`Demo Payment recorded for ${payingBill.billNumber}. Receipt generated.`);
    setPayingBill(null);
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900">My Maintenance Bills ({residentContext.flatNumber})</h1>
        <p className="text-xs text-slate-500">Current monthly invoices, due dates, payment history &amp; printable receipts</p>
      </div>

      <DemoModeBanner
        moduleName="Maintenance Billing (Demo Payment Simulation)"
        storageInfo="Payments processed here are simulated locally for demonstration — no real payment gateway is connected."
      />

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg(null)} className="font-bold">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Total Outstanding Dues</span>
          <p className="text-2xl font-bold text-rose-600 mt-1">₹{totalDue.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Total Paid (History)</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">₹{totalPaid.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Bills on Account</span>
          <p className="text-2xl font-bold text-navy-900 mt-1">{bills.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Bill #</th>
              <th className="py-3 px-4">Period</th>
              <th className="py-3 px-4">Due Date</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Outstanding</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bills.map((b) => (
              <tr key={b.id}>
                <td className="py-3.5 px-4 font-mono font-bold text-navy-900">{b.billNumber}</td>
                <td className="py-3.5 px-4 font-semibold">{b.billingPeriod}</td>
                <td className="py-3.5 px-4 text-slate-500">{new Date(b.dueDate).toLocaleDateString()}</td>
                <td className="py-3.5 px-4 font-bold">₹{b.totalAmount.toLocaleString('en-IN')}</td>
                <td className="py-3.5 px-4 font-bold text-rose-600">₹{b.outstandingAmount.toLocaleString('en-IN')}</td>
                <td className="py-3.5 px-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    b.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>{b.status}</span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-2">
                  {b.outstandingAmount > 0 && (
                    <button onClick={() => setPayingBill(b)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">
                      Simulate Pay
                    </button>
                  )}
                  {b.payments.length > 0 && (
                    <button onClick={() => setReceiptBill(b)} className="px-3 py-1 rounded-lg border border-slate-200 font-semibold text-slate-700">
                      Receipt
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-dialog border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Demo Payment Simulation</span>
              </h3>
              <button onClick={() => setPayingBill(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
              DEMO SIMULATION ONLY — No real money or external payment gateway is charged.
            </div>
            <form onSubmit={handleSimulatePay} className="space-y-3 text-xs">
              <div className="flex justify-between font-bold text-sm">
                <span>Amount Due ({payingBill.billNumber})</span>
                <span>₹{payingBill.outstandingAmount.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <label className="block font-semibold mb-1">Simulated Payment Mode</label>
                <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="form-input text-xs">
                  <option value="UPI">UPI (Demo)</option>
                  <option value="ONLINE">NetBanking / Card (Demo)</option>
                  <option value="BANK_TRANSFER">NEFT / IMPS</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPayingBill(null)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-5 font-bold">Confirm Simulated Pay</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {receiptBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="font-bold text-slate-900">MAINTENANCE RECEIPT (DEMO)</span>
              <button onClick={() => setReceiptBill(null)}><X className="w-4 h-4" /></button>
            </div>
            <p className="font-bold text-base text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5" />
              Paid ₹{receiptBill.paidAmount.toLocaleString('en-IN')}
            </p>
            <p>Flat: <strong>{receiptBill.buildingName} • {receiptBill.flatNumber}</strong></p>
            <p>Bill: <strong>{receiptBill.billNumber}</strong> ({receiptBill.billingPeriod})</p>
            <p>Receipt #: <strong className="font-mono">{receiptBill.payments[receiptBill.payments.length - 1]?.receiptNumber}</strong></p>
            <button onClick={() => window.print()} className="btn-primary w-full py-2 flex items-center justify-center gap-1.5">
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   3. RESIDENT BOOKINGS ("My Bookings")
   ═══════════════════════════════════════════════════════ */
export const ResidentBookingsPage = () => {
  const { residentContext } = useDemoRoleStore();
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [bookings, setBookings] = useState<AmenityBooking[]>([]);
  const [bookingTarget, setBookingTarget] = useState<Amenity | null>(null);
  const [date, setDate] = useState(new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('06:00 PM');
  const [endTime, setEndTime] = useState('07:00 PM');
  const [purpose, setPurpose] = useState('');
  const [attendees, setAttendees] = useState(4);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [am, bk] = await Promise.all([amenityDemoService.getAmenities(), amenityDemoService.getBookings()]);
    setAmenities(am);
    setBookings(bk.filter((b) => b.flatNumber.toUpperCase() === residentContext.flatNumber.toUpperCase()));
  }, [residentContext.flatNumber]);

  useEffect(() => {
    load();
  }, [load]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;
    setErr(null);
    try {
      await amenityDemoService.createBooking({
        amenityId: bookingTarget.id,
        amenityName: bookingTarget.name,
        residentName: residentContext.fullName,
        flatNumber: residentContext.flatNumber,
        buildingName: residentContext.buildingName,
        date,
        startTime,
        endTime,
        purpose: purpose || 'Personal reservation',
        attendees: Number(attendees),
        depositPaid: bookingTarget.depositAmount === 0,
      });
      setMsg(`Booking submitted for ${bookingTarget.name} on ${date}.`);
      setBookingTarget(null);
      setPurpose('');
      load();
    } catch (error: any) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900">Amenities &amp; My Bookings ({residentContext.flatNumber})</h1>
        <p className="text-xs text-slate-500">Reserve Clubhouse, Sports Court, Gym &amp; Pool slots or cancel upcoming bookings</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{msg}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {amenities.filter((a) => a.status === 'ACTIVE').map((a) => (
          <div key={a.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{a.name}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{a.location} • {a.timings}</p>
              <p className="text-xs text-slate-600 mt-2 line-clamp-2">{a.description}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-700">
                {a.depositAmount > 0 ? `Deposit: ₹${a.depositAmount}` : 'Free for Residents'}
              </span>
              <button onClick={() => { setErr(null); setBookingTarget(a); }} className="btn-primary text-xs py-1.5 px-3 font-bold">
                Book Slot
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-blue-600" />
          <span>My Booking History</span>
        </h2>
        {bookings.length === 0 ? (
          <p className="text-xs text-slate-400">No amenity bookings found for {residentContext.flatNumber}.</p>
        ) : (
          <div className="space-y-2">
            {bookings.map((b) => (
              <div key={b.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{b.amenityName}</span>
                  <span className="text-slate-500 ml-2">{b.date} • {b.startTime}–{b.endTime}</span>
                  <p className="text-[11px] text-slate-500">{b.purpose}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    b.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : b.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                  }`}>{b.status}</span>
                  {(b.status === 'PENDING' || b.status === 'APPROVED') && (
                    <button
                      onClick={async () => {
                        await amenityDemoService.updateStatus(b.id, 'CANCELLED', 'Cancelled by resident');
                        setMsg('Booking cancelled.');
                        load();
                      }}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Cancel booking"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {bookingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Book {bookingTarget.name}</h3>
              <button onClick={() => setBookingTarget(null)}><X className="w-4 h-4" /></button>
            </div>
            {err && <div className="p-2.5 rounded-xl bg-red-50 text-red-700">{err}</div>}
            <form onSubmit={handleBook} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="form-input text-xs" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Start Time</label>
                  <input value={startTime} onChange={(e) => setStartTime(e.target.value)} className="form-input text-xs" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">End Time</label>
                  <input value={endTime} onChange={(e) => setEndTime(e.target.value)} className="form-input text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Purpose</label>
                  <input value={purpose} onChange={(e) => setPurpose(e.target.value)} className="form-input text-xs" placeholder="Family gathering" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Attendees</label>
                  <input type="number" min="1" value={attendees} onChange={(e) => setAttendees(Number(e.target.value))} className="form-input text-xs" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setBookingTarget(null)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-5 font-bold">Submit Reservation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   4. RESIDENT SOCIETY & PROFILE ("My Society" + "My Profile")
   ═══════════════════════════════════════════════════════ */
export const ResidentSocietyPage = ({ initialTab = 'NOTICES' }: { initialTab?: 'NOTICES' | 'DOCUMENTS' | 'SOPS' | 'PROFILE' }) => {
  const { residentContext, updateResidentContext } = useDemoRoleStore();
  const [tab, setTab] = useState<'NOTICES' | 'DOCUMENTS' | 'SOPS' | 'PROFILE'>(initialTab);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [docs, setDocs] = useState<SocietyDocument[]>([]);
  const [phoneInput, setPhoneInput] = useState(residentContext.phone);
  const [parkingInput, setParkingInput] = useState(residentContext.parkingSlot);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    Promise.all([noticeDemoService.getAll({ status: 'PUBLISHED' }), documentDemoService.getAll({ status: 'ACTIVE' })]).then(
      ([n, d]) => {
        setNotices(n);
        setDocs(d);
      }
    );
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900">My Society Resources &amp; Profile</h1>
        <p className="text-xs text-slate-500">Official circulars, society documents, emergency SOPs &amp; household profile</p>
      </div>

      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { key: 'NOTICES' as const, label: 'Notices & Circulars', icon: Megaphone },
          { key: 'DOCUMENTS' as const, label: 'Society Documents', icon: FolderOpen },
          { key: 'SOPS' as const, label: 'SOPs & Emergency Contacts', icon: ShieldCheck },
          { key: 'PROFILE' as const, label: 'My Profile & Flat', icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                tab === t.key ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'NOTICES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notices.map((n) => (
            <div key={n.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex justify-between items-center text-[10px]">
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold border border-amber-200">{n.category}</span>
                <span className="text-slate-400">{new Date(n.publishedAt || n.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
              <p className="text-xs text-slate-600 whitespace-pre-line">{n.content}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'DOCUMENTS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((d) => (
            <div key={d.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">{d.category}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">{d.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{d.fileName} • {d.fileSize}</p>
              </div>
              <button
                onClick={async () => {
                  await documentDemoService.recordDownload(d.id);
                  const blob = new Blob([`${d.title}\n\n${d.description}\n\nFile: ${d.fileName} (Demo Preview)`], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = d.fileName.replace(/\.pdf$/i, '.txt');
                  a.click();
                  URL.revokeObjectURL(url);
                  setSavedMsg(`Downloaded demo preview for ${d.title}`);
                }}
                className="btn-secondary text-xs py-2 px-3 flex items-center gap-1 flex-shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'SOPS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Resident Society SOPs</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-slate-600">
              <li><strong>Visitor Entry:</strong> Pre-approve guests via My Visitors; walk-in guests require photo verification and resident app approval.</li>
              <li><strong>Renovation &amp; Civil Work:</strong> Permitted Mon–Sat 9:30 AM – 6:00 PM only after NOC deposit approval.</li>
              <li><strong>Move-In / Move-Out:</strong> Inform Estate Office 48 hours in advance for service lift padding &amp; gate slot.</li>
              <li><strong>Garbage Segregation:</strong> Keep wet and dry waste separate before 8:30 AM daily door collection.</li>
            </ul>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Emergency &amp; Society Desk Contacts</h3>
            <div className="space-y-2 text-slate-700">
              <p><strong>Main Gate 1 Security:</strong> Intercom 1000 • +91 79 4900 1201</p>
              <p><strong>Estate Manager Office:</strong> +91 79 4900 1200 (10 AM – 6 PM)</p>
              <p><strong>24x7 Lift / Electrical Emergency:</strong> +91 98250 11900</p>
              <p><strong>Fire / Police / Ambulance:</strong> <span className="text-rose-600 font-bold">101 / 112 / 108</span></p>
            </div>
          </div>
        </div>
      )}

      {tab === 'PROFILE' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-xl space-y-4 text-xs">
          <h3 className="text-sm font-bold text-slate-900">Linked Account &amp; Household Details</h3>
          {savedMsg && <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">{savedMsg}</div>}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl">
            <div><span className="text-slate-400 block">Name</span><strong>{residentContext.fullName}</strong></div>
            <div><span className="text-slate-400 block">Email</span><strong className="font-mono">{residentContext.email}</strong></div>
            <div><span className="text-slate-400 block">Flat &amp; Wing</span><strong>{residentContext.buildingName} • {residentContext.flatNumber}</strong></div>
            <div><span className="text-slate-400 block">Residency Type</span><strong>{residentContext.residentCategory}</strong></div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block font-semibold mb-1">Contact Mobile (Permitted Update)</label>
              <input value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} className="form-input text-xs font-mono" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Registered Parking Slot</label>
              <input value={parkingInput} onChange={(e) => setParkingInput(e.target.value)} className="form-input text-xs" />
            </div>
            <button
              onClick={() => {
                updateResidentContext({ phone: phoneInput, parkingSlot: parkingInput });
                setSavedMsg('Profile preferences updated in active demo session.');
              }}
              className="btn-primary py-2 px-4 font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Permitted Fields</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
