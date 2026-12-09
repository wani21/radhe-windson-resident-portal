import { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Check,
  Ban,
  Phone,
  Camera,
  Clock,
  CheckCircle2,
  X,
  QrCode,
  Edit2,
  Trash2,
  Package,
  AlertCircle,
} from 'lucide-react';
import { useDemoRoleStore } from '../../store/demoRoleStore';
import { visitorDemoService } from '../../services/visitorDemoService';
import { visitorCameraService } from '../../services/visitorCameraService';
import { deliveryService, DeliveryRecord } from '../../services/deliveryService';
import { Visitor, VisitorCategory } from '../../types/visitor';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';
import { VisitorPassModal } from '../../components/visitors/VisitorPassModal';

export const ResidentVisitorsPage = () => {
  const { residentContext } = useDemoRoleStore();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [tab, setTab] = useState<'ACTIVE' | 'EXPECTED' | 'DELIVERIES' | 'HISTORY'>('ACTIVE');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedPass, setSelectedPass] = useState<Visitor | null>(null);
  const [contactSecurityTarget, setContactSecurityTarget] = useState<Visitor | null>(null);
  const [securityMessageText, setSecurityMessageText] = useState('Please hold visitor at gate, calling shortly.');

  // Pre-approve modal (create or edit upcoming expected)
  const [showPreApproveModal, setShowPreApproveModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
  const [expectedArrivalTime, setExpectedArrivalTime] = useState('17:00');
  const [expectedDepartureTime, setExpectedDepartureTime] = useState('20:00');
  const [purposeOfVisit, setPurposeOfVisit] = useState('');
  const [category, setCategory] = useState<VisitorCategory>('GUEST');
  const [accompanyingCount, setAccompanyingCount] = useState(0);
  const [vehicleNumber, setVehicleNumber] = useState('');

  const loadData = useCallback(async () => {
    const [vis, dels] = await Promise.all([
      visitorDemoService.getVisitors({ flatNumber: residentContext.flatNumber }),
      deliveryService.getAll({ flatNumber: residentContext.flatNumber }),
    ]);
    setVisitors(vis);
    setDeliveries(dels);
  }, [residentContext.flatNumber]);

  useEffect(() => {
    loadData();
    const h = () => loadData();
    window.addEventListener('rw:data-updated', h);
    return () => window.removeEventListener('rw:data-updated', h);
  }, [loadData]);

  const openPreApprove = (existing?: Visitor) => {
    if (existing) {
      setEditingId(existing.id);
      setFullName(existing.fullName);
      setContactNumber(existing.contactNumber);
      setVisitDate(existing.visitDate || new Date().toISOString().split('T')[0]);
      setExpectedArrivalTime(existing.expectedArrivalTime || '17:00');
      setExpectedDepartureTime(existing.expectedDepartureTime || '20:00');
      setPurposeOfVisit(existing.purposeOfVisit);
      setCategory(existing.category || 'GUEST');
      setAccompanyingCount(existing.accompanyingCount || 0);
      setVehicleNumber(existing.vehicleNumber || '');
    } else {
      setEditingId(null);
      setFullName('');
      setContactNumber('');
      setVisitDate(new Date().toISOString().split('T')[0]);
      setExpectedArrivalTime('18:00');
      setExpectedDepartureTime('21:00');
      setPurposeOfVisit('');
      setCategory('GUEST');
      setAccompanyingCount(0);
      setVehicleNumber('');
    }
    setShowPreApproveModal(true);
  };

  const handleSavePreApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !contactNumber.trim() || !purposeOfVisit.trim()) {
      setErrorMsg('Visitor name, phone, and purpose are required.');
      return;
    }
    try {
      if (editingId) {
        await visitorDemoService.editExpectedVisit(editingId, {
          fullName: fullName.trim(),
          contactNumber: contactNumber.trim(),
          visitDate,
          expectedArrivalTime,
          expectedDepartureTime,
          purposeOfVisit: purposeOfVisit.trim(),
          accompanyingCount: Number(accompanyingCount),
          vehicleNumber: vehicleNumber.trim().toUpperCase() || undefined,
        });
        setSuccessMsg('Updated upcoming expected visit.');
      } else {
        const created = await visitorDemoService.residentPreApprove({
          fullName: fullName.trim(),
          contactNumber: contactNumber.trim(),
          visitDate,
          expectedArrivalTime,
          expectedDepartureTime,
          purposeOfVisit: purposeOfVisit.trim(),
          category,
          buildingName: residentContext.buildingName,
          flatNumber: residentContext.flatNumber,
          visitingResident: residentContext.fullName,
          accompanyingCount: Number(accompanyingCount),
          vehicleNumber: vehicleNumber.trim().toUpperCase() || undefined,
        });
        setSuccessMsg(`Pre-approved visitor created! Reference: ${created.visitReference}. Security Desk can now see them in Expected Visitors.`);
        setTab('EXPECTED');
      }
      setShowPreApproveModal(false);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const pendingApprovals = visitors.filter((v) => v.status === 'PENDING_APPROVAL');
  const approvedAndInside = visitors.filter((v) => v.status === 'APPROVED' || v.status === 'CHECKED_IN');
  const expectedVisits = visitors.filter((v) => v.status === 'EXPECTED');
  const historyVisits = visitors.filter((v) => v.status === 'CHECKED_OUT' || v.status === 'REJECTED' || v.status === 'CANCELLED');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            My Visitors &amp; Gate Approvals ({residentContext.flatNumber})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pre-approve expected guests, inspect captured gate photographs, and approve/reject arrivals
          </p>
        </div>
        <button
          onClick={() => openPreApprove()}
          className="btn-primary text-xs py-2.5 px-4 flex items-center gap-2 font-bold"
        >
          <UserPlus className="w-4 h-4" />
          <span>Pre-Approve Visitor</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Resident Visitor & Approval Sync"
        storageInfo="Pre-approvals appear immediately on the Security Desk. Entry approvals/rejections sync instantaneously."
      />

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="font-bold">✕</button>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-bold">✕</button>
        </div>
      )}

      {/* Pending Approvals Highlight */}
      {pendingApprovals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-800">
            Action Required — Visitor Requesting Entry ({pendingApprovals.length})
          </h2>
          {pendingApprovals.map((v) => {
            const photoUrl = visitorCameraService.getPhotoDataUrl(v.photoId);
            return (
              <div
                key={v.id}
                className="p-5 rounded-3xl bg-amber-50 border-2 border-amber-400 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={v.fullName}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-amber-200 text-amber-900 flex flex-col items-center justify-center flex-shrink-0 text-[10px] font-bold">
                      <Camera className="w-6 h-6 mb-1" />
                      <span>No Photo</span>
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                        VISITOR REQUESTING ENTRY
                      </span>
                      <span className="text-xs font-mono text-amber-900">{v.gateName || 'Main Gate 1'}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{v.fullName}</h3>
                    <p className="text-xs text-slate-700">
                      Mobile: <strong className="font-mono">{v.contactNumber}</strong> • Purpose: <strong>{v.purposeOfVisit}</strong>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Arrived: {new Date(v.requestedAt || v.checkInTime).toLocaleTimeString()} • Flat: {v.flatNumber}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setContactSecurityTarget(v)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Contact Security</span>
                  </button>
                  <button
                    onClick={async () => {
                      await visitorDemoService.rejectEntry(v.id, `Rejected by ${residentContext.fullName}`);
                      setSuccessMsg(`Entry rejected for ${v.fullName}. Security notified.`);
                      loadData();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Reject Entry</span>
                  </button>
                  <button
                    onClick={async () => {
                      await visitorDemoService.residentApprove(v.id, `${residentContext.fullName} (${residentContext.flatNumber})`);
                      setSuccessMsg(`Approved ${v.fullName}. Security can now grant gate entry.`);
                      loadData();
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve Entry</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { key: 'ACTIVE' as const, label: `Approved & Inside (${approvedAndInside.length})` },
          { key: 'EXPECTED' as const, label: `Expected Pre-Approved (${expectedVisits.length})` },
          { key: 'DELIVERIES' as const, label: `Deliveries (${deliveries.length})` },
          { key: 'HISTORY' as const, label: `Visit History (${historyVisits.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t.key ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'ACTIVE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {approvedAndInside.length === 0 ? (
            <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
              No visitors currently inside or awaiting gate check-in for {residentContext.flatNumber}.
            </div>
          ) : (
            approvedAndInside.map((v) => {
              const photoUrl = visitorCameraService.getPhotoDataUrl(v.photoId);
              return (
                <div key={v.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      v.status === 'CHECKED_IN'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {v.status === 'CHECKED_IN' ? 'CURRENTLY INSIDE' : 'APPROVED — AT GATE'}
                    </span>
                    <button onClick={() => setSelectedPass(v)} className="text-xs font-semibold text-accent-700 flex items-center gap-1">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Pass</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    {photoUrl && <img src={photoUrl} alt={v.fullName} className="w-12 h-12 rounded-xl object-cover border" />}
                    <div>
                      <p className="text-sm font-bold text-slate-900">{v.fullName}</p>
                      <p className="text-xs text-slate-500">{v.purposeOfVisit}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {v.status === 'CHECKED_IN' ? `Entered: ${new Date(v.checkInTime).toLocaleTimeString()}` : 'Approved by you — security will complete check-in'}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'EXPECTED' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {expectedVisits.length === 0 ? (
            <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
              No upcoming pre-approved visits scheduled. Click &ldquo;Pre-Approve Visitor&rdquo; to invite a guest.
            </div>
          ) : (
            expectedVisits.map((v) => (
              <div key={v.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    PRE-APPROVED EXPECTED
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">{v.visitReference}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{v.fullName}</h3>
                  <p className="text-xs text-slate-500 font-mono">{v.contactNumber}</p>
                  <p className="text-xs text-slate-700 mt-1">{v.purposeOfVisit}</p>
                </div>
                <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{v.visitDate || 'Today'} • {v.expectedArrivalTime || 'Expected'}</span>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => openPreApprove(v)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={async () => {
                      await visitorDemoService.cancelExpectedVisit(v.id);
                      setSuccessMsg(`Cancelled scheduled visit for ${v.fullName}.`);
                      loadData();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Cancel Visit</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'DELIVERIES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deliveries.map((d) => (
            <div key={d.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-bold text-slate-900">{d.courierCompany}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                  {d.status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-600">{d.deliveryPersonName} • {d.packageDescription}</p>
              {d.status === 'PENDING_DECISION' && (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button onClick={async () => { await deliveryService.setResidentDecision(d.id, 'ALLOW_DIRECT'); loadData(); }} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Allow Direct</button>
                  <button onClick={async () => { await deliveryService.setResidentDecision(d.id, 'LEAVE_AT_RECEPTION'); loadData(); }} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold">Leave at Reception</button>
                  <button onClick={async () => { await deliveryService.setResidentDecision(d.id, 'DECLINE'); loadData(); }} className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold">Decline</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'HISTORY' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Visitor</th>
                <th className="py-3 px-4">Purpose</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Check-Out</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {historyVisits.map((v) => (
                <tr key={v.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{v.fullName}</td>
                  <td className="py-3 px-4 text-slate-600">{v.purposeOfVisit}</td>
                  <td className="py-3 px-4 font-mono">{new Date(v.checkInTime).toLocaleString()}</td>
                  <td className="py-3 px-4 font-mono">{v.checkOutTime ? new Date(v.checkOutTime).toLocaleTimeString() : '—'}</td>
                  <td className="py-3 px-4 font-bold">{v.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pre-Approve Modal */}
      {showPreApproveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingId ? 'Edit Expected Visit' : 'Pre-Approve Expected Visitor'}
              </h3>
              <button onClick={() => setShowPreApproveModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSavePreApproval} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Visitor Name *</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="form-input text-xs" placeholder="Guest full name" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Contact Number *</label>
                  <input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} className="form-input text-xs font-mono" placeholder="+91 98..." required />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Visit Date *</label>
                  <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className="form-input text-xs" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Expected Arrival</label>
                  <input type="time" value={expectedArrivalTime} onChange={(e) => setExpectedArrivalTime(e.target.value)} className="form-input text-xs" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Expected Departure</label>
                  <input type="time" value={expectedDepartureTime} onChange={(e) => setExpectedDepartureTime(e.target.value)} className="form-input text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as VisitorCategory)} className="form-input text-xs" disabled={Boolean(editingId)}>
                    <option value="GUEST">Guest</option>
                    <option value="COURIER">Courier</option>
                    <option value="MAINTENANCE_TECHNICIAN">Technician</option>
                    <option value="CAB_DRIVER">Cab Driver</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">No. of Visitors</label>
                  <input type="number" min="0" max="15" value={accompanyingCount} onChange={(e) => setAccompanyingCount(Number(e.target.value))} className="form-input text-xs" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Vehicle (Optional)</label>
                  <input value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())} className="form-input text-xs font-mono uppercase" placeholder="GJ-01-..." />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Purpose *</label>
                <input value={purposeOfVisit} onChange={(e) => setPurposeOfVisit(e.target.value)} className="form-input text-xs" placeholder="Family dinner / maintenance / pickup" required />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowPreApproveModal(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-5 font-bold">
                  {editingId ? 'Save Changes' : 'Generate Expected Visit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contact Security Dialog */}
      {contactSecurityTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-dialog border border-slate-200 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">Contact {contactSecurityTarget.gateName || 'Security Desk'}</h3>
            <p className="text-xs text-slate-500">
              Intercom Ext: <strong>1000</strong> • Visitor: <strong>{contactSecurityTarget.fullName}</strong>
            </p>
            <textarea
              rows={3}
              value={securityMessageText}
              onChange={(e) => setSecurityMessageText(e.target.value)}
              className="form-input text-xs"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setContactSecurityTarget(null)} className="btn-secondary text-xs py-2 px-3">Close</button>
              <button
                onClick={() => {
                  setSuccessMsg(`Message relayed to ${contactSecurityTarget.gateName || 'Main Gate 1'}: "${securityMessageText}"`);
                  setContactSecurityTarget(null);
                }}
                className="btn-primary text-xs py-2 px-4 font-bold"
              >
                Send Note to Gate
              </button>
            </div>
          </div>
        </div>
      )}

      <VisitorPassModal visitor={selectedPass} onClose={() => setSelectedPass(null)} />
    </div>
  );
};
