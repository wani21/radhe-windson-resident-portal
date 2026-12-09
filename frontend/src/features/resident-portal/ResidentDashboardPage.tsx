import { useState, useEffect, useCallback } from 'react';
import {
  Home,
  Users,
  Car,
  Phone,
  ShieldCheck,
  UserPlus,
  AlertTriangle,
  IndianRupee,
  CalendarDays,
  Megaphone,
  Check,
  Ban,
  Camera,
  Package,
  ArrowRight,
  Clock,
  Vote,
} from 'lucide-react';
import { useDemoRoleStore } from '../../store/demoRoleStore';
import { visitorDemoService } from '../../services/visitorDemoService';
import { visitorCameraService } from '../../services/visitorCameraService';
import { deliveryService, DeliveryRecord } from '../../services/deliveryService';
import { complaintDemoService } from '../../services/complaintDemoService';
import { maintenanceDemoService } from '../../services/maintenanceDemoService';
import { noticeDemoService } from '../../services/noticeDemoService';
import { residentService } from '../../services/residentService';
import { Visitor } from '../../types/visitor';
import { Notice } from '../../types/notice';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

interface ResidentDashboardProps {
  onNavigate: (navId: string) => void;
}

const FALLBACK_HOUSEHOLD = [
  { name: 'Vikram Mehta', category: 'OWNER', relation: 'Primary Owner' },
  { name: 'Neha Mehta', category: 'FAMILY_MEMBER', relation: 'Spouse' },
  { name: 'Aditya Mehta', category: 'FAMILY_MEMBER', relation: 'Son' },
];

export const ResidentDashboardPage = ({ onNavigate }: ResidentDashboardProps) => {
  const { residentContext } = useDemoRoleStore();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [household, setHousehold] = useState(FALLBACK_HOUSEHOLD);
  const [openComplaintsCount, setOpenComplaintsCount] = useState(0);
  const [outstandingDues, setOutstandingDues] = useState(0);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [intercomNote, setIntercomNote] = useState<string | null>(null);

  const loadResidentHome = useCallback(async () => {
    const flat = residentContext.flatNumber;
    const [vis, dels, comps, bills, nots] = await Promise.all([
      visitorDemoService.getVisitors({ flatNumber: flat }),
      deliveryService.getAll({ flatNumber: flat }),
      complaintDemoService.getAll({ flatNumber: flat }),
      maintenanceDemoService.getAll(),
      noticeDemoService.getAll({ status: 'PUBLISHED' }),
    ]);

    setVisitors(vis);
    setDeliveries(dels);
    setOpenComplaintsCount(comps.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length);
    const myBills = bills.filter((b) => b.flatNumber.toUpperCase() === flat.toUpperCase());
    setOutstandingDues(myBills.reduce((sum, b) => sum + b.outstandingAmount, 0));
    setNotices(nots.slice(0, 3));

    // Fetch linked household members from real API if available (privacy safe)
    try {
      const res = await residentService.getResidents({ search: flat, residencyStatus: 'ACTIVE', limit: 10 });
      const matching = res.residents.filter((r) => {
        const f = typeof r.flatId === 'object' ? r.flatId.flatNumber : '';
        return f.toUpperCase() === flat.toUpperCase();
      });
      if (matching.length > 0) {
        setHousehold(
          matching.map((m) => ({
            name: m.fullName,
            category: m.residentCategory,
            relation: m.relationshipToPrimaryResident || (m.residentCategory === 'OWNER' ? 'Primary Owner' : 'Occupant'),
          }))
        );
      }
    } catch {
      // Keep fallback household if API unavailable
    }
  }, [residentContext.flatNumber]);

  useEffect(() => {
    loadResidentHome();
    const handler = () => loadResidentHome();
    window.addEventListener('rw:data-updated', handler);
    return () => window.removeEventListener('rw:data-updated', handler);
  }, [loadResidentHome]);

  const pendingApprovals = visitors.filter((v) => v.status === 'PENDING_APPROVAL');
  const insideNow = visitors.filter((v) => v.status === 'CHECKED_IN');
  const expectedNow = visitors.filter((v) => v.status === 'EXPECTED');
  const pendingDeliveries = deliveries.filter((d) => d.status === 'PENDING_DECISION');

  const handleApproveVisitor = async (v: Visitor) => {
    await visitorDemoService.residentApprove(v.id, `${residentContext.fullName} (${residentContext.flatNumber})`);
    setFeedbackMsg(`Approved entry for ${v.fullName}. Gate Security has been notified to issue pass.`);
    loadResidentHome();
  };

  const handleRejectVisitor = async (v: Visitor) => {
    await visitorDemoService.rejectEntry(v.id, `Declined by ${residentContext.fullName}`);
    setFeedbackMsg(`Rejected entry for ${v.fullName}. Security has been alerted not to grant access.`);
    loadResidentHome();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Home Hero */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-teal-900 text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center">
            <Home className="w-6 h-6 text-teal-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">
                Welcome Home, {residentContext.fullName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-400/30 font-mono">
                {residentContext.buildingName} • {residentContext.flatNumber}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Floor {residentContext.floor} • {residentContext.residentCategory} • Parking {residentContext.parkingSlot} • Intercom #{residentContext.intercomExt}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('my-visitors')}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Pre-Approve Guest</span>
          </button>
          <button
            onClick={() => onNavigate('my-complaints')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/15"
          >
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            <span>Raise Complaint</span>
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Resident Self-Service Portal"
        storageInfo={`Showing household, gate approvals, bills, and services scoped strictly to ${residentContext.flatNumber}.`}
      />

      {feedbackMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <span className="font-semibold">{feedbackMsg}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-emerald-700 font-bold">Dismiss</button>
        </div>
      )}

      {intercomNote && (
        <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-center justify-between">
          <span>{intercomNote}</span>
          <button onClick={() => setIntercomNote(null)} className="font-bold">Close</button>
        </div>
      )}

      {/* ─── URGENT: VISITOR REQUESTING ENTRY BANNER ─── */}
      {pendingApprovals.length > 0 && (
        <div className="space-y-3">
          {pendingApprovals.map((v) => {
            const photoUrl = visitorCameraService.getPhotoDataUrl(v.photoId);
            return (
              <div
                key={v.id}
                className="p-5 rounded-3xl bg-amber-50 border-2 border-amber-400 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fade-in"
              >
                <div className="flex items-center gap-4">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={v.fullName}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-amber-200/70 text-amber-900 flex items-center justify-center flex-shrink-0">
                      <Camera className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider animate-pulse">
                        Visitor Requesting Entry
                      </span>
                      <span className="text-[11px] font-mono text-amber-900 font-semibold">
                        {v.gateName || 'Main Gate 1'} • {new Date(v.requestedAt || v.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{v.fullName}</h3>
                    <p className="text-xs text-slate-700">
                      <span className="font-mono">{v.contactNumber}</span> • Purpose: <strong>{v.purposeOfVisit}</strong> • Flat {v.flatNumber}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                  <button
                    onClick={() => setIntercomNote(`Simulated Intercom Message sent to ${v.gateName || 'Main Gate 1'}: "Please verify ID for ${v.fullName} before clearing."`)}
                    className="px-3 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Contact Security</span>
                  </button>
                  <button
                    onClick={() => handleRejectVisitor(v)}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Reject Entry</span>
                  </button>
                  <button
                    onClick={() => handleApproveVisitor(v)}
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

      {/* Pending Delivery Decisions */}
      {pendingDeliveries.length > 0 && (
        <div className="space-y-2">
          {pendingDeliveries.map((d) => (
            <div key={d.id} className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Package className="w-6 h-6 text-indigo-600 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-slate-900">
                    {d.courierCompany} Delivery Arrived for {d.flatNumber}
                  </p>
                  <p className="text-slate-600">
                    {d.deliveryPersonName} • {d.packageDescription}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={async () => {
                    await deliveryService.setResidentDecision(d.id, 'ALLOW_DIRECT');
                    setFeedbackMsg(`Allowed ${d.courierCompany} direct delivery to ${d.flatNumber}.`);
                    loadResidentHome();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Allow Direct
                </button>
                <button
                  onClick={async () => {
                    await deliveryService.setResidentDecision(d.id, 'LEAVE_AT_RECEPTION');
                    setFeedbackMsg(`Instructed Security to keep ${d.courierCompany} parcel at Reception.`);
                    loadResidentHome();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
                >
                  Leave at Gate
                </button>
                <button
                  onClick={async () => {
                    await deliveryService.setResidentDecision(d.id, 'DECLINE');
                    setFeedbackMsg(`Declined delivery from ${d.courierCompany}.`);
                    loadResidentHome();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-bold"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('my-visitors')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 text-left shadow-sm transition-all"
        >
          <ShieldCheck className="w-5 h-5 text-emerald-600 mb-2" />
          <p className="text-2xl font-bold text-slate-900">{insideNow.length}</p>
          <p className="text-xs font-semibold text-slate-700">Guests Inside Now</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{expectedNow.length} expected upcoming</p>
        </button>

        <button
          onClick={() => onNavigate('my-bills')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-amber-300 text-left shadow-sm transition-all"
        >
          <IndianRupee className="w-5 h-5 text-amber-600 mb-2" />
          <p className="text-2xl font-bold text-slate-900">₹{outstandingDues.toLocaleString('en-IN')}</p>
          <p className="text-xs font-semibold text-slate-700">Outstanding Maintenance</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Click to view &amp; simulate payment</p>
        </button>

        <button
          onClick={() => onNavigate('my-complaints')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 text-left shadow-sm transition-all"
        >
          <AlertTriangle className="w-5 h-5 text-rose-600 mb-2" />
          <p className="text-2xl font-bold text-slate-900">{openComplaintsCount}</p>
          <p className="text-xs font-semibold text-slate-700">Active Flat Tickets</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Track progress or reopen</p>
        </button>

        <button
          onClick={() => onNavigate('community')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-purple-300 text-left shadow-sm transition-all"
        >
          <Vote className="w-5 h-5 text-purple-600 mb-2" />
          <p className="text-2xl font-bold text-slate-900">2 Open</p>
          <p className="text-xs font-semibold text-slate-700">Society Polls &amp; Events</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Vote &amp; RSVP with neighbors</p>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Household & Flat Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-600" />
              <span>My Household ({residentContext.flatNumber})</span>
            </h2>
            <button onClick={() => onNavigate('my-profile')} className="text-xs font-semibold text-accent-700">
              Profile →
            </button>
          </div>
          <div className="space-y-2.5">
            {household.map((m, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{m.name}</p>
                  <p className="text-[11px] text-slate-500">{m.relation}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                  {m.category}
                </span>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex items-center gap-2.5">
            <Car className="w-4 h-4 text-slate-500" />
            <div>
              <span className="text-slate-500">Allocated Parking:</span>{' '}
              <strong className="text-slate-900">{residentContext.parkingSlot}</strong>
            </div>
          </div>
        </div>

        {/* Society Notices */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600" />
              <span>Latest Society Notices</span>
            </h2>
            <button onClick={() => onNavigate('my-society')} className="text-xs font-semibold text-accent-700 flex items-center gap-1">
              <span>All Notices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {notices.map((n) => (
              <div key={n.id} onClick={() => onNavigate('my-society')} className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer border border-slate-100 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">{n.category}</span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(n.publishedAt || n.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-1">{n.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Services & Emergency Contacts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Phone className="w-4 h-4 text-emerald-600" />
            <span>Quick Services &amp; Key Contacts</span>
          </h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button onClick={() => onNavigate('domestic-help')} className="p-3 rounded-xl border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 text-left font-semibold text-slate-800">
              Domestic Help Passes
            </button>
            <button onClick={() => onNavigate('my-bookings')} className="p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-left font-semibold text-slate-800 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
              <span>Book Amenity</span>
            </button>
          </div>
          <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-500">Main Gate 1 Intercom</span>
              <span className="font-mono font-bold text-slate-900">Ext. 1000 / +91 79 4900 1201</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estate Manager Office</span>
              <span className="font-mono font-bold text-slate-900">+91 79 4900 1200</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">24x7 Electrician / Lift Help</span>
              <span className="font-mono font-bold text-slate-900">+91 98250 11900</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Emergency (Police / Fire / Amb)</span>
              <span className="font-mono font-bold text-rose-600">112 / 101 / 108</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
